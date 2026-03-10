import pool from '../../../loaders/db.loader.js';
import { ok, badRequest, internal, created, notFound } from '../../../utils/apiResponse.js';
import { AttendanceSessionBuilder } from './services/attendance.session.builder.js';
import logger from '../../../config/logger.config.js';

export class AttendanceTrackerController {
    // POST /hr/self/attendance/signal
    static async handleSignal(req, res, next) {
        const client = await pool.connect();
        try {
            const companyId = req.auth.companyID;
            const employeeId = req.auth.user; // Assuming user ID is employee ID in this context or mapped
            const { event, method, lat, lng, accuracy_m, device_created_at } = req.body;

            if (!event || !method || !device_created_at) {
                return badRequest(res, 'Missing required fields: event, method, device_created_at');
            }

            await client.query('BEGIN');

            // 1. Record the Raw Signal
            await client.query(`
                INSERT INTO attendance_signals (
                    company_id, employee_id, event_type, method, lat, lng, accuracy_m, device_created_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            `, [companyId, employeeId, event, method, lat, lng, accuracy_m, device_created_at]);

            // 2. Trigger Session Builder (Replay today's timeline)
            const sessionDate = new Date(device_created_at).toISOString().split('T')[0];
            const sessionData = await AttendanceSessionBuilder.build(companyId, employeeId, sessionDate);

            await client.query('COMMIT');

            return ok(res, { message: 'Signal processed', sessionData });
        } catch (e) {
            await client.query('ROLLBACK');
            logger.error('[AttendanceTrackerController] handleSignal error:', e);
            next(e);
        } finally {
            client.release();
        }
    }

    // GET /hr/self/attendance/today
    static async getTodaySession(req, res, next) {
        try {
            const companyId = req.auth.companyID;
            const employeeId = req.auth.user;
            const today = new Date().toISOString().split('T')[0];

            const result = await pool.query(`
                SELECT s.*, 
                (SELECT json_agg(b.*) FROM attendance_breaks b WHERE b.session_id = s.id) as breaks
                FROM attendance_sessions s
                WHERE s.company_id = $1 AND s.employee_id = $2 AND s.session_date = $3
            `, [companyId, employeeId, today]);

            if (result.rowCount === 0) {
                return ok(res, { status: 'none', message: 'No session started today' });
            }

            return ok(res, result.rows[0]);
        } catch (e) {
            next(e);
        }
    }

    // GET /hr/attendance/live (Manager view)
    static async getLiveStatus(req, res, next) {
        try {
            const companyId = req.auth.companyID;
            const today = new Date().toISOString().split('T')[0];

            const result = await pool.query(`
                SELECT e.name, e.employee_id, s.status, s.clock_in_at, s.clock_out_at,
                EXISTS(SELECT 1 FROM attendance_breaks b WHERE b.session_id = s.id AND b.return_at IS NULL) as is_on_break
                FROM employees e
                LEFT JOIN attendance_sessions s ON e.company_id = s.company_id 
                    AND e.employee_id = s.employee_id 
                    AND s.session_date = $1
                WHERE e.company_id = $2 AND e.status = 'active'
            `, [today, companyId]);

            return ok(res, result.rows);
        } catch (e) {
            next(e);
        }
    }
}

export class AttendanceSettingsController {
    // GET /hr/attendance/settings
    static async getSettings(req, res, next) {
        try {
            const companyId = req.auth.companyID;
            const result = await pool.query('SELECT * FROM attendance_settings WHERE company_id = $1', [companyId]);

            if (result.rowCount === 0) {
                return ok(res, { message: 'No settings configured' });
            }
            return ok(res, result.rows[0]);
        } catch (e) {
            next(e);
        }
    }

    // PUT /hr/attendance/settings
    static async updateSettings(req, res, next) {
        try {
            const companyId = req.auth.companyID;
            const s = req.body;

            const result = await pool.query(`
                INSERT INTO attendance_settings (
                    company_id, office_lat, office_lng, geofence_radius_m, 
                    work_start_time, work_end_time, grace_period_mins, dwell_time_mins, updated_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
                ON CONFLICT (company_id) DO UPDATE SET
                    office_lat = EXCLUDED.office_lat,
                    office_lng = EXCLUDED.office_lng,
                    geofence_radius_m = EXCLUDED.geofence_radius_m,
                    work_start_time = EXCLUDED.work_start_time,
                    work_end_time = EXCLUDED.work_end_time,
                    grace_period_mins = EXCLUDED.grace_period_mins,
                    dwell_time_mins = EXCLUDED.dwell_time_mins,
                    updated_at = NOW()
                RETURNING *
            `, [
                companyId, s.office_lat, s.office_lng, s.geofence_radius_m || 150,
                s.work_start_time || '08:00', s.work_end_time || '17:00',
                s.grace_period_mins || 15, s.dwell_time_mins || 10
            ]);

            return ok(res, result.rows[0]);
        } catch (e) {
            next(e);
        }
    }
}
