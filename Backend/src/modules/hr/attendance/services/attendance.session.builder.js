import pool from '../../../../loaders/db.loader.js';
import logger from '../../../../config/logger.config.js';

export class AttendanceSessionBuilder {
    static async build(companyId, employeeId, sessionDate) {
        logger.info(`[AttendanceSessionBuilder] Building session for ${employeeId} on ${sessionDate}`);

        try {
            // 1. Load Settings
            const settingsRes = await pool.query('SELECT * FROM attendance_settings WHERE company_id = $1', [companyId]);
            const settings = settingsRes.rows[0];
            if (!settings) {
                logger.warn(`[AttendanceSessionBuilder] No settings found for company ${companyId}. Skipping.`);
                return null;
            }

            // 2. Load all signals for the day, ordered by device_created_at
            const signalsRes = await pool.query(`
                SELECT * FROM attendance_signals 
                WHERE company_id = $1 AND employee_id = $2 
                AND device_created_at::date = $3::date
                ORDER BY device_created_at ASC
            `, [companyId, employeeId, sessionDate]);
            const signals = signalsRes.rows;

            if (signals.length === 0) return null;

            // 3. Initialize Session State
            let clockInAt = null;
            let clockOutAt = null;
            let pendingEnterAt = null;
            let breaks = [];
            let currentBreak = null;

            const dwellTimeMs = settings.dwell_time_mins * 60 * 1000;
            const minInsideForBreakMs = settings.min_inside_for_break_mins * 60 * 1000;

            // 4. Replay Signals
            for (let i = 0; i < signals.length; i++) {
                const signal = signals[i];
                const signalTime = new Date(signal.device_created_at).getTime();

                if (signal.event_type === 'enter') {
                    pendingEnterAt = signalTime;
                } else if (signal.event_type === 'exit') {
                    if (pendingEnterAt) {
                        const timeSinceEnter = signalTime - pendingEnterAt;

                        // Check Dwell Time
                        if (timeSinceEnter >= dwellTimeMs) {
                            // Valid stay confirmed
                            if (!clockInAt) {
                                clockInAt = new Date(pendingEnterAt);
                            } else if (currentBreak) {
                                // Re-entry after break
                                currentBreak.return_at = new Date(pendingEnterAt);
                                currentBreak.duration_mins = Math.round((currentBreak.return_at - currentBreak.exit_at) / (60 * 1000));
                                breaks.push(currentBreak);
                                currentBreak = null;
                            }
                        }
                        pendingEnterAt = null;
                    }

                    // If we were clocked in, this might be a break or a clock out
                    if (clockInAt && !currentBreak) {
                        const timeSincePresence = signalTime - (breaks.length > 0 ? breaks[breaks.length - 1].return_at?.getTime() : clockInAt.getTime());

                        // Context check for exit
                        const workEndTimeStr = settings.work_end_time; // e.g. '17:00:00'
                        const [hours, mins] = workEndTimeStr.split(':');
                        const workEndDate = new Date(signal.device_created_at);
                        workEndDate.setHours(parseInt(hours), parseInt(mins), 0, 0);

                        const timeToWorkEnd = workEndDate.getTime() - signalTime;

                        if (timeSincePresence >= minInsideForBreakMs && timeToWorkEnd > 60 * 60 * 1000) {
                            // Break Out
                            currentBreak = {
                                exit_at: new Date(signalTime),
                                return_at: null,
                                classified_as: 'lunch'
                            };
                        } else if (timeToWorkEnd <= 2 * 60 * 60 * 1000) {
                            // Clock Out (within last 2h of shift)
                            clockOutAt = new Date(signalTime);
                        }
                    }
                }
            }

            // 5. Finalize Calculations
            let totalBreakMins = breaks.reduce((sum, b) => sum + (b.duration_mins || 0), 0);
            let totalHoursWorked = 0;
            let status = 'active';

            if (clockInAt && clockOutAt) {
                const totalMins = (clockOutAt - clockInAt) / (60 * 1000);
                totalHoursWorked = Number(((totalMins - totalBreakMins) / 60).toFixed(2));
                status = 'complete';
            } else if (clockInAt) {
                status = 'active';
            }

            // Late Flag check
            let lateFlag = false;
            if (clockInAt) {
                const [h, m] = settings.work_start_time.split(':');
                const startThreshold = new Date(clockInAt);
                startThreshold.setHours(parseInt(h), parseInt(m) + settings.grace_period_mins, 0, 0);
                lateFlag = clockInAt > startThreshold;
            }

            // 6. Save/Update Session
            const sessionRes = await pool.query(`
                INSERT INTO attendance_sessions (
                    company_id, employee_id, session_date, clock_in_at, clock_out_at, 
                    total_hours_worked, total_break_mins, status, late_flag, updated_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
                ON CONFLICT (company_id, employee_id, session_date) DO UPDATE SET
                    clock_in_at = EXCLUDED.clock_in_at,
                    clock_out_at = EXCLUDED.clock_out_at,
                    total_hours_worked = EXCLUDED.total_hours_worked,
                    total_break_mins = EXCLUDED.total_break_mins,
                    status = EXCLUDED.status,
                    late_flag = EXCLUDED.late_flag,
                    updated_at = NOW()
                RETURNING id
            `, [
                companyId, employeeId, sessionDate, clockInAt, clockOutAt,
                totalHoursWorked, totalBreakMins, status, lateFlag
            ]);

            const sessionId = sessionRes.rows[0].id;

            // 7. Save Breaks
            await pool.query('DELETE FROM attendance_breaks WHERE session_id = $1', [sessionId]);
            for (const b of breaks) {
                await pool.query(`
                    INSERT INTO attendance_breaks (
                        session_id, company_id, employee_id, exit_at, return_at, duration_mins, classified_as
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7)
                `, [sessionId, companyId, employeeId, b.exit_at, b.return_at, b.duration_mins, b.classified_as]);
            }

            return { sessionId, status, clockInAt, clockOutAt };

        } catch (err) {
            logger.error(`[AttendanceSessionBuilder] Error for ${employeeId}:`, err);
            throw err;
        }
    }
}
