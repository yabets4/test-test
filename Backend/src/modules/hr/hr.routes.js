import { Router } from 'express';
import EmployeeController from './employee/employee.routes.js';
import selfRoutes from './self/self.route.js';
import leaveRequestRoutes from './Leave Request/leaveRequest.routes.js';
import assignedToolRoutes from './assigned Tool/assignedTool.route.js';
import Attendance from "./attendance/attendance.routes.js"
import ShiftController from './shift/shift.controller.js';
import auth from '../../middleware/auth.middleware.js';
import { authenticateJWT } from '../../middleware/jwt.middleware.js';
import permission from '../../middleware/permission.middleware.js';
import auditRoutes from './AuditLog/auditLog.route.js';
import onboardingRoutes from './onboarding/onboarding.routes.js';
import offboardingRoutes from './offboarding/offboarding.routes.js';
import performanceRoutes from './performance/performance.routes.js';
import departmentRoutes from './departments/department.routes.js';
import PayrollRoutes from './payroll/payroll.routes.js';
import LoanRoutes from './loans/employee_loans.routes.js';
import reportsRoutes from './reports/reports.route.js';
import { CheckCompanyStatus, CheckModuleAccess } from '../../middleware/checkTierLimit.middleware.js';
import { requestCounter } from '../../middleware/requestCounter.middleware.js';

const r = Router();
r.use(CheckCompanyStatus, requestCounter);

// Permissions for Shifts
const canReadShifts = permission(['hr.shifts.read.all', 'hr.read.all']);
const canCreateShifts = permission(['hr.shifts.create', 'hr.create']);
const canUpdateShifts = permission(['hr.shifts.update', 'hr.update']);
const canDeleteShifts = permission(['hr.shifts.delete', 'hr.delete']);


import aiRoutes from './ai/pyco.hr.routes.js';

r.use('/employee', CheckModuleAccess('hr', 'employee'), EmployeeController);
r.use('/attendance', CheckModuleAccess('hr', 'attendance'), Attendance)
r.use('/ai', CheckModuleAccess('hr', 'ai'), aiRoutes);
// current user profile (self)
r.use('/self', CheckModuleAccess('hr', 'self_service'), selfRoutes);

// Audit logs
r.use('/audit', CheckModuleAccess('hr', 'audit'), auditRoutes);

// Onboarding / Offboarding
r.use('/onboarding', CheckModuleAccess('hr', 'onboarding'), onboardingRoutes);
r.use('/offboarding', CheckModuleAccess('hr', 'offboarding'), offboardingRoutes);

// Performance management
r.use('/performance', CheckModuleAccess('hr', 'performance'), performanceRoutes);

// --- attendance ---


// --- shift ---
r.get('/shift', CheckModuleAccess('hr', 'shift'), canReadShifts, ShiftController.listPatterns);
r.post('/shift', CheckModuleAccess('hr', 'shift'), canCreateShifts, ShiftController.createPattern);
r.put('/shift/:id', CheckModuleAccess('hr', 'shift'), canUpdateShifts, ShiftController.updatePattern);
r.get('/shift/assign/:employeeId', CheckModuleAccess('hr', 'shift'), canReadShifts, ShiftController.listAssignments);
r.post('/shift/assign', CheckModuleAccess('hr', 'shift'), canCreateShifts, ShiftController.assignShift);

// --- leave-request ---
r.use('/leave-request', CheckModuleAccess('hr', 'leave'), leaveRequestRoutes);

// Departments and jobs
r.use('/departments', CheckModuleAccess('hr', 'departments'), departmentRoutes);

// Payroll (HR -> finance integration)
r.use('/payroll', CheckModuleAccess('hr', 'payroll'), PayrollRoutes);

// Loans (HR -> finance integration)
r.use('/loans', CheckModuleAccess('hr', 'loans'), LoanRoutes);

// Reports
r.use('/reports', CheckModuleAccess('hr', 'reports'), reportsRoutes);

// --- assigned-tools ---
r.use('/assigned-tools', CheckModuleAccess('hr', 'assigned_tools'), assignedToolRoutes);


export default r;
