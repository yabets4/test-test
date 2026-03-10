import pool from '../loaders/db.loader.js';
import logger from '../config/logger.config.js';

/**
 * Monthly Leave Accrual Job
 * Runs on the 1st of every month at 01:00 AM (EAT / UTC+3)
 */
export const runMonthlyAccrual = async () => {
    logger.info('Starting monthly leave accrual job...');
    const client = await pool.connect();

    try {
        const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM

        // 1. Get all active policies that require monthly accrual
        const { rows: policies } = await client.query(
            `SELECT * FROM leave_policies WHERE accrual_method = 'monthly_accrual' AND is_active = TRUE`
        );

        for (const policy of policies) {
            // 2. Get all active employees who might need this accrual, including their employee_type
            const { rows: employees } = await client.query(`
                SELECT e.employee_id, ed.employee_type 
                FROM employees e
                LEFT JOIN employee_employment_details ed ON e.employee_id = ed.employee_id AND e.company_id = ed.company_id
                WHERE e.company_id = $1 AND e.status = 'active'
            `, [policy.company_id]);

            for (const emp of employees) {
                const empType = emp.employee_type || 'full_time';

                // Usually contractors don't accrue leave, and part-time accrual is highly bespoke
                // For this enterprise system, we only auto-accrue standard leave for full-time corporate folks.
                if (empType === 'contractor' || empType === 'part_time') {
                    // AUDIT TRAIL LOGGING for skipped accrual
                    await client.query('BEGIN');
                    const { rows: existingSkip } = await client.query(
                        `SELECT id FROM leave_accrual_logs 
                         WHERE company_id = $1 AND employee_id = $2 AND leave_policy_id = $3 AND accrual_month = $4`,
                        [policy.company_id, emp.employee_id, policy.id, currentMonth]
                    );

                    if (existingSkip.length === 0) {
                        await client.query(
                            `INSERT INTO leave_accrual_logs (company_id, employee_id, leave_policy_id, accrual_month, days_credited)
                             VALUES ($1, $2, $3, $4, 0)`,
                            [policy.company_id, emp.employee_id, policy.id, currentMonth]
                        );
                        // Explicit adjustment log pointing out skipped automated accrual
                        await client.query(
                            `INSERT INTO leave_adjustment_logs (company_id, employee_id, leave_policy_id, adjustment_type, days_delta, reason)
                             VALUES ($1, $2, $3, 'manual', 0, $4)`,
                            [policy.company_id, emp.employee_id, policy.id, `Skipped continuous accrual for ${empType} employee. Adjust manually if needed.`]
                        );
                    }
                    await client.query('COMMIT');
                    continue; // Skip automated actual accrual for non-full-time
                }

                await client.query('BEGIN');

                // 3. Check for existing accrual log (idempotency)
                const { rows: existing } = await client.query(
                    `SELECT id FROM leave_accrual_logs 
                     WHERE company_id = $1 AND employee_id = $2 AND leave_policy_id = $3 AND accrual_month = $4`,
                    [policy.company_id, emp.employee_id, policy.id, currentMonth]
                );

                if (existing.length === 0) {
                    // 4. Update balance
                    await client.query(
                        `INSERT INTO employee_leave_balances (company_id, employee_id, leave_policy_id, accrued_days)
                         VALUES ($1, $2, $3, $4)
                         ON CONFLICT (company_id, employee_id, leave_policy_id) 
                         DO UPDATE SET accrued_days = LEAST(employee_leave_balances.accrued_days + $4, $5), updated_at = NOW()`,
                        [policy.company_id, emp.employee_id, policy.id, policy.days_per_month, policy.days_per_year]
                    );

                    // 5. Log it
                    await client.query(
                        `INSERT INTO leave_accrual_logs (company_id, employee_id, leave_policy_id, accrual_month, days_credited)
                         VALUES ($1, $2, $3, $4, $5)`,
                        [policy.company_id, emp.employee_id, policy.id, currentMonth, policy.days_per_month]
                    );

                    logger.debug(`Accrued ${policy.days_per_month} days for emp ${emp.employee_id} - ${policy.leave_type_name}`);
                }

                await client.query('COMMIT');
            }
        }

        logger.info('Monthly leave accrual job completed successfully.');
    } catch (err) {
        await client.query('ROLLBACK');
        logger.error('Error in monthly leave accrual job:', err);
    } finally {
        client.release();
    }
};

/**
 * Attendance Cross-Check Job
 * Processes yesterday's attendance to classify absences based on leave approvals.
 */
export const runAttendanceCrossCheck = async (targetDate = new Date()) => {
    const checkDate = new Date(targetDate);
    checkDate.setDate(checkDate.getDate() - 1);
    const dateStr = checkDate.toISOString().split('T')[0];

    logger.info(`Running attendance cross-check for ${dateStr}...`);
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 1. Get all employees marked 'absent' for the date
        const { rows: absentees } = await client.query(
            `SELECT id, company_id, employee_id FROM attendance_sessions 
             WHERE session_date = $1 AND status = 'absent'`,
            [dateStr]
        );

        for (const session of absentees) {
            // 2. Check for approved leave requests overlapping this date
            const { rows: leaves } = await client.query(
                `SELECT id, number_of_days FROM leave_requests 
                 WHERE company_id = $1 AND employee_id = $2 
                 AND status = 'Approved' 
                 AND $3 BETWEEN start_date AND end_date`,
                [session.company_id, session.employee_id, dateStr]
            );

            if (leaves.length > 0) {
                // Determine if it was a full day or half day
                const status = (leaves[0].number_of_days >= 1) ? 'on_leave' : 'half_day';

                await client.query(
                    `UPDATE attendance_sessions SET status = $1, auto_close_reason = $2 WHERE id = $3`,
                    [status, 'Classified via approved leave request', session.id]
                );
            } else {
                // Mark as AWOL (Absent Without Leave)
                await client.query(
                    `UPDATE attendance_sessions SET status = 'awol' WHERE id = $1`,
                    [session.id]
                );
            }
        }

        await client.query('COMMIT');
        logger.info('Attendance cross-check completed.');
    } catch (err) {
        await client.query('ROLLBACK');
        logger.error('Error in attendance cross-check:', err);
    } finally {
        client.release();
    }
};
