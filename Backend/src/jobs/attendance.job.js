import cron from 'node-cron';
import pool from '../loaders/db.loader.js';
import logger from '../config/logger.config.js';
import { runMonthlyAccrual, runAttendanceCrossCheck } from './leave.job.js';

// Monthly Accrual: 1st of every month at 01:00 AM
cron.schedule('0 1 1 * *', async () => {
    await runMonthlyAccrual();
});

/**
 * Attendance Finalizer Job
 * Runs every night at 23:55
 * 1. Auto-closes active sessions where employees forgot to clock out.
 * 2. Marks active employees as 'absent' if no signals were received.
 * 3. Syncs finalized data to the legacy attendance table.
 */
cron.schedule('55 23 * * *', async () => {
    logger.info('[AttendanceJob] Starting Nightly Session Finalizer...');
    const client = await pool.connect();

    try {
        await client.query('BEGIN');
        const today = new Date().toISOString().split('T')[0];

        // 1. Get all active companies and their settings
        const companiesRes = await client.query('SELECT * FROM attendance_settings');

        for (const settings of companiesRes.rows) {
            const companyId = settings.company_id;

            // 2. Identify employees who should have been in today
            const activeEmployeesRes = await client.query(`
                SELECT e.employee_id, ed.employee_type,
                       (SELECT COUNT(*) FROM employee_part_time_schedule WHERE employment_detail_id = ed.id AND day_of_week = TRIM(TO_CHAR((DATE $2), 'Day'))) as scheduled_today
                FROM employees e
                LEFT JOIN employee_employment_details ed ON e.employee_id = ed.employee_id AND e.company_id = ed.company_id
                WHERE e.company_id = $1 AND e.status = 'active'
            `, [companyId, today]);

            for (const emp of activeEmployeesRes.rows) {
                const empId = emp.employee_id;
                const empType = emp.employee_type || 'full_time';
                const scheduledToday = parseInt(emp.scheduled_today || 0, 10);

                // Determine if employee is expected to work today
                let expectedToWork = false;
                const dateObj = new Date(today);
                const dayOfWeek = dateObj.getDay(); // 0 is Sunday, 6 is Saturday

                if (empType === 'full_time') {
                    // Standard corporate model: Mon-Fri expected to work.
                    // This prevents erroneous weekend AWOL deductions in payroll.
                    expectedToWork = (dayOfWeek !== 0 && dayOfWeek !== 6);
                } else if (empType === 'part_time') {
                    // Part-timers are only expected if explicitly scheduled in their part-time schedule
                    expectedToWork = scheduledToday > 0;
                } else if (empType === 'contractor') {
                    // Contractors manage their own hours and bill outputs, we don't automatically mark them absent
                    expectedToWork = false;
                }

                // Check if they have a session for today
                const sessionRes = await client.query(`
                    SELECT * FROM attendance_sessions 
                    WHERE company_id = $1 AND employee_id = $2 AND session_date = $3
                `, [companyId, empId, today]);

                if (sessionRes.rowCount === 0) {
                    // ABSENT: No signals at all, but only if they were expected to work
                    if (expectedToWork) {
                        await client.query(`
                            INSERT INTO attendance_sessions (
                                company_id, employee_id, session_date, status, updated_at
                            ) VALUES ($1, $2, $3, 'absent', NOW())
                        `, [companyId, empId, today]);
                    } else {
                        // AUDIT TRAIL LOGGING
                        await client.query(`
                            INSERT INTO attendance_sessions (
                                company_id, employee_id, session_date, status, auto_closed, auto_close_reason, updated_at
                            ) VALUES ($1, $2, $3, 'off_schedule', TRUE, $4, NOW())
                        `, [companyId, empId, today, `Skipped auto-absence: Employee type is ${empType} and not scheduled to work`]);
                    }
                } else {
                    const session = sessionRes.rows[0];
                    if (session.status === 'active') {
                        // AUTO-CLOSE: Clocked in but never clocked out
                        const [hours, mins] = settings.work_end_time.split(':');
                        const clockOutAt = new Date();
                        clockOutAt.setHours(parseInt(hours), parseInt(mins), 0, 0);

                        const clockInAt = new Date(session.clock_in_at);
                        const totalMins = (clockOutAt - clockInAt) / (60 * 1000);
                        const totalBreakMins = session.total_break_mins || 0;
                        const totalHours = Number(((totalMins - totalBreakMins) / 60).toFixed(2));

                        await client.query(`
                            UPDATE attendance_sessions SET
                                clock_out_at = $1,
                                total_hours_worked = $2,
                                status = 'complete',
                                auto_closed = TRUE,
                                auto_close_reason = 'no_exit_signal',
                                early_exit_flag = TRUE,
                                updated_at = NOW()
                            WHERE id = $3
                        `, [clockOutAt, totalHours, session.id]);

                        logger.info(`[AttendanceJob] Auto-closed session for ${empId}`);
                    }
                }
            }

            // 3. Sync finalized sessions to legacy attendance table for payroll compatibility
            await client.query(`
                INSERT INTO attendance (
                    company_id, employee_id, event_date, clock_in, clock_out, total_hours, status
                )
                SELECT 
                    company_id, employee_id, session_date, 
                    clock_in_at::time, clock_out_at::time, 
                    total_hours_worked, 
                    CASE WHEN status = 'absent' THEN 'Absent' ELSE 'Present' END
                FROM attendance_sessions
                WHERE company_id = $1 AND session_date = $2
                ON CONFLICT DO NOTHING
            `, [companyId, today]);
        }

        // 4. Cross-Check Absences against Approved Leaves
        await runAttendanceCrossCheck();

        await client.query('COMMIT');
        logger.info('[AttendanceJob] Nightly Finalizer completed successfully.');

    } catch (err) {
        await client.query('ROLLBACK');
        logger.error('[AttendanceJob] Error finalizing sessions:', err);
    } finally {
        client.release();
    }
});
