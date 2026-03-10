import { Router } from 'express';
import ProjectRoute from './project/project.route.js';
import ToolAssignmentRoute from './tool_assignments/tool_assignments.route.js';
import ExpenseRoute from './expense/expense.route.js';

import { CheckCompanyStatus, CheckModuleAccess } from '../../middleware/checkTierLimit.middleware.js';
import { requestCounter } from '../../middleware/requestCounter.middleware.js';

const router = Router();
router.use(CheckCompanyStatus, requestCounter);

router.use('/projects', CheckModuleAccess('projects', 'project'), ProjectRoute);
router.use('/projects/:projectId/expenses', CheckModuleAccess('projects', 'project'), ExpenseRoute);
router.use('/tool-assignments', CheckModuleAccess('projects', 'tool_assignments'), ToolAssignmentRoute);

export default router;
