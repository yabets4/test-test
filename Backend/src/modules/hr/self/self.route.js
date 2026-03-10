import { Router } from 'express';
import SelfController from './self.controller.js';
import { AttendanceTrackerController } from '../attendance/attendance.tracker.controller.js';

const r = Router();

// Controller assumes `req.auth` is populated by hr.routes middleware (authenticateJWT)
r.get('/', SelfController.getProfile);
r.put('/', SelfController.updateProfile);

// --- Employee Self-Service Attendance ---
r.post('/attendance/signal', AttendanceTrackerController.handleSignal);
r.get('/attendance/today', AttendanceTrackerController.getTodaySession);
// r.get('/attendance/history', AttendanceTrackerController.getHistory); // Planned for later

export default r;
