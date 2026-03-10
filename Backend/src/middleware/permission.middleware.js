import { forbidden } from '../utils/apiResponse.js';
import pool from '../loaders/db.loader.js';

export default function permission(requiredPermission) {
  return async (req, res, next) => {
    const s = Date.now();
    // 1. Get user roles from JWT
    const userRoles = req.auth?.roles || req.user?.roles || [];
    const companyId = req.auth?.companyID || req.user?.company_id;

    // 2. Bypass for owner/super_admin
    if (userRoles.includes('owner') || userRoles.includes('super_admin') || userRoles.includes('sub_admin')) {
      console.log(`[middleware] permission check (bypass roles) took ${Date.now() - s}ms`);
      return next();
    }

    if (!requiredPermission) {
      console.log(`[middleware] permission check (no perm required) took ${Date.now() - s}ms`);
      return next();
    }

    try {
      // 3. Fetch permissions for these roles
      // For system admins (null companyId), we use admin_roles table
      const tableName = companyId ? 'roles' : 'admin_roles';
      const query = companyId
        ? `SELECT permissions FROM roles WHERE company_id=$1 AND name = ANY($2::text[])`
        : `SELECT permissions FROM admin_roles WHERE name = ANY($1::text[])`;
      const params = companyId ? [companyId, userRoles] : [userRoles];

      const { rows } = await pool.query(query, params);

      // rows = [{ permissions: ["perm1", "perm2"] }, { permissions: ["perm3"] }]
      const allPermissions = new Set();
      rows.forEach(row => {
        let perms = [];
        if (Array.isArray(row.permissions)) {
          perms = row.permissions;
        } else if (typeof row.permissions === 'string') {
          try { perms = JSON.parse(row.permissions); } catch (e) { }
        }
        perms.forEach(p => allPermissions.add(p));
      });

      // 4. Check if requiredPermission is present
      const required = Array.isArray(requiredPermission) ? requiredPermission : [requiredPermission];
      const hasPermission = required.some(reqPerm => allPermissions.has(reqPerm));

      if (hasPermission) {
        console.log(`[middleware] permission check took ${Date.now() - s}ms`);
        return next();
      }

      console.log(`[middleware] permission check (failed) took ${Date.now() - s}ms`);
      return forbidden(res, `Insufficient permissions: ${required.join(', ')}`);

    } catch (err) {
      console.error('Permission check failed:', err);
      return forbidden(res, 'Permission check failed');
    }
  };
}
