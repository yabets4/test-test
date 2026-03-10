import { Router } from 'express';
import AdminUserController from './adminUser.controller.js';
import permission from '../../../middleware/permission.middleware.js';

const r = Router();

// ---------------- Roles ----------------
r.get('/admin/roles', permission('super_admin'), AdminUserController.listRoles);
r.post('/admin/roles', permission('super_admin'), AdminUserController.createRole);
r.put('/admin/roles/:id', permission('super_admin'), AdminUserController.updateRole);
r.delete('/admin/roles/:id', permission('super_admin'), AdminUserController.deleteRole);

// ---------------- Users ----------------
// All admin user management requires super_admin role
r.get('/admin/', permission('super_admin'), AdminUserController.listUsers);
r.post('/admin/', permission('super_admin'), AdminUserController.createUser);
r.get('/admin/:id', permission('super_admin'), AdminUserController.getUser);
r.put('/admin/:id', permission('super_admin'), AdminUserController.updateUser);
r.delete('/admin/:id', permission('super_admin'), AdminUserController.deleteUser);

// ---------------- RBAC ----------------
r.get('/admin/:id/roles', permission('super_admin'), AdminUserController.getUserRoles);
r.post('/admin/:id/roles', permission('super_admin'), AdminUserController.assignRoles);
r.delete('/admin/:id/roles', permission('super_admin'), AdminUserController.removeRole);

export default r;
