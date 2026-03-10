
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import Joi from 'joi';
import pool from '../loaders/db.loader.js';
import { appConfig } from '../config/index.js';
import { ok, badRequest, unauthorized } from '../utils/apiResponse.js';
import monitoringService from '../modules/systemAdmin/monitoring/monitoring.service.js';
import { issueTokens, rotateRefreshToken, revokeAllTokens } from '../modules/auth/auth.service.js';
import { sendPasswordResetEmail } from '../services/email.service.js';
import validate from '../middleware/validate.middleware.js';

// ─── Joi Validation Schemas ───────────────────────────────────────────────────
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(1).required(),
  gps: Joi.object({ lat: Joi.number(), lon: Joi.number() }).required(),
});

const adminLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(1).required(),
  gps: Joi.object({ lat: Joi.number(), lon: Joi.number() }).required(),
});

const employeeLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(1).required(),
});

const customerLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  username: Joi.string(),
  user_email: Joi.string().email(),
  password: Joi.string().min(1).required(),
  pass: Joi.string(),
  company_id: Joi.string().required(),
  companyId: Joi.string(),
  company: Joi.string(),
}).or('email', 'username', 'user_email').or('company_id', 'companyId', 'company');

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
  company_id: Joi.string(),   // optional: scope to a specific tenant
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  new_password: Joi.string().min(8).required(),
});

const refreshSchema = Joi.object({
  refresh_token: Joi.string().required(),
});
// ─────────────────────────────────────────────────────────────────────────────

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour
const hashToken = (raw) => crypto.createHash('sha256').update(raw).digest('hex');

const r = Router();

// ========== 3.1 — Refresh Token Endpoint ==========
r.post('/auth/refresh', validate(refreshSchema), async (req, res) => {
  try {
    const { refresh_token } = req.body;
    const result = await rotateRefreshToken(refresh_token);
    return ok(res, result);
  } catch (err) {
    return unauthorized(res, err.message);
  }
});

// ========== 3.2 — Forgot Password ==========
r.post('/auth/forgot-password', validate(forgotPasswordSchema), async (req, res) => {
  const { email, company_id } = req.body;
  try {
    // Look up user (tenant user or admin)
    const result = await pool.query(
      `SELECT up.user_id, up.company_id, up.email
       FROM user_profiles up
       WHERE up.email = $1
         ${company_id ? 'AND up.company_id = $2' : ''}
       LIMIT 1`,
      company_id ? [email, company_id] : [email]
    );

    // Always return 200 — never reveal whether email exists (prevent enumeration)
    if (!result.rows.length) {
      return ok(res, { message: 'If that email exists, a reset link has been sent.' });
    }

    const user = result.rows[0];
    const rawToken = crypto.randomBytes(48).toString('hex');
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

    // Invalidate any previous reset tokens for this user
    await pool.query(
      `DELETE FROM password_reset_tokens WHERE user_id = $1 AND company_id IS NOT DISTINCT FROM $2`,
      [user.user_id, user.company_id || null]
    );

    // Store new token hash
    await pool.query(
      `INSERT INTO password_reset_tokens (user_id, company_id, email, token_hash, expires_at)
       VALUES ($1, $2, $3, $4, $5)`,
      [user.user_id, user.company_id || null, email, tokenHash, expiresAt]
    );

    // Send email (fire-and-forget — don't let email failure block response)
    sendPasswordResetEmail(email, rawToken, user.company_id).catch(
      (err) => console.error('[ForgotPassword] Email send failed:', err.message)
    );

    return ok(res, { message: 'If that email exists, a reset link has been sent.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    return badRequest(res, 'Failed to process request');
  }
});

// ========== 3.2 — Reset Password ==========
r.post('/auth/reset-password', validate(resetPasswordSchema), async (req, res) => {
  const { token, new_password } = req.body;
  try {
    const tokenHash = hashToken(token);

    // Find valid, unused, unexpired token
    const { rows } = await pool.query(
      `SELECT * FROM password_reset_tokens
       WHERE token_hash = $1
         AND used_at IS NULL
         AND expires_at > NOW()
       LIMIT 1`,
      [tokenHash]
    );

    if (!rows.length) {
      return unauthorized(res, 'Reset token is invalid or has expired');
    }

    const record = rows[0];
    const passwordHash = await bcrypt.hash(new_password, 12);

    // Update password
    await pool.query(
      `UPDATE user_profiles
       SET password = $1, updated_at = NOW()
       WHERE user_id = $2 AND company_id IS NOT DISTINCT FROM $3`,
      [passwordHash, record.user_id, record.company_id || null]
    );

    // Mark token as used (one-time)
    await pool.query(
      `UPDATE password_reset_tokens SET used_at = NOW() WHERE id = $1`,
      [record.id]
    );

    // Revoke all refresh tokens (password changed — force re-login)
    await revokeAllTokens(record.user_id, record.company_id);

    return ok(res, { message: 'Password has been reset successfully. Please log in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    return badRequest(res, 'Failed to reset password');
  }
});

// ========== Tenant Login ==========
r.post('/auth/login', validate(loginSchema), async (req, res) => {
  const { email, password, gps } = req.body || {};
  if (!email || !password || !gps) {
    return badRequest(res, 'email, password and gps required');
  }


  try {
    // Join user_profiles -> users to get company_id and user_id
    const result = await pool.query(
      `
      SELECT 
        up.id AS profile_id,
        up.email,
        up.password,
        up.role,
        u.company_id,
        u.user_id,      -- fetch the actual user_id from users
        cp.subscription_expires_at,
        cp.status AS company_status
      FROM user_profiles up
      JOIN users u 
        ON up.user_id = u.user_id AND up.company_id = u.company_id
      JOIN company_profiles cp
        ON u.company_id = cp.company_id
      WHERE up.email = $1
      ORDER BY cp.id DESC -- Get latest company profile
      LIMIT 1
      `,
      [email]
    );


    const user = result.rows[0];
    if (!user) {
      await monitoringService.logToDB('security', `Login attempt for non-existent user: ${email}`, { type: 'FAILED_LOGIN', email });
      return unauthorized(res, 'User not found');
    }
    const time = Date.now()

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      await monitoringService.logToDB('security', `Invalid password for user: ${email}`, {
        type: 'FAILED_LOGIN',
        email,
        company_id: user.company_id,
        user_id: user.user_id,
        latitude: gps.lat,
        longitude: gps.lon,
        timestamp: time
      });
      return unauthorized(res, 'Invalid credentials');
    }

    const { getPermissionsByRoles } = await import('../modules/system/role/role.service.js');
    const permissions = await getPermissionsByRoles([user.role], user.company_id);

    // 3.1 — Issue Access + Refresh Token Pair
    const { accessToken, refreshToken, expiresAt } = await issueTokens({
      sub: user.user_id,
      roles: [user.role],
      permissions,
      company_id: user.company_id,
      gps,
    }, req.ip);

    // Save login session
    await pool.query(
      `INSERT INTO login_sessions (email, role, gps_lat, gps_lon)
       VALUES ($1, $2, $3, $4)`,
      [user.email, user.role, gps.lat, gps.lon]
    );

    // Check if password is the default "0000"
    let require_password_change = false;
    if (password === '0000') {
      require_password_change = true;
    }

    // Check subscription status
    let subscription_status = 'Active';
    if (user.company_status !== 'Active' && user.company_status !== 'Trial') {
      subscription_status = user.company_status; // Suspended, Deactivated, etc.
    } else if (user.subscription_expires_at) {
      const expiry = new Date(user.subscription_expires_at);
      if (expiry < new Date()) {
        subscription_status = 'Expired';
      }
    }

    // Respond with tokens and info
    return ok(res, {
      token: accessToken,
      refreshToken,
      expiresAt,
      user_id: user.user_id,
      email: user.email,
      role: user.role,
      company_id: user.company_id,
      subscription_expires_at: user.subscription_expires_at,
      require_password_change,
    });
  } catch (err) {
    console.error('Login error:', err);
    return badRequest(res, 'Login failed');
  }
});

r.post('/auth/change-password', async (req, res) => {
  const { email, old_password, new_password } = req.body || {};
  if (!email || !old_password || !new_password) {
    return badRequest(res, 'email, old_password, and new_password are required');
  }

  try {
    // 1. Verify old credentials
    const result = await pool.query(
      `SELECT up.password, up.user_id, up.company_id
       FROM user_profiles up
       WHERE up.email = $1 LIMIT 1`,
      [email]
    );
    const user = result.rows[0];

    if (!user) return unauthorized(res, 'User not found');

    const oldPasswordMatch = await bcrypt.compare(old_password, user.password);
    if (!oldPasswordMatch) return unauthorized(res, 'Invalid old password');

    // 2. Hash and update new password
    const hashedNew = await bcrypt.hash(new_password, 12);
    await pool.query(
      `UPDATE user_profiles 
       SET password = $1, updated_at = NOW() 
       WHERE company_id = $2 AND user_id = $3`,
      [hashedNew, user.company_id, user.user_id]
    );

    return ok(res, { message: 'Password updated successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    return badRequest(res, 'Failed to update password');
  }
});



// ---------------- Admin Login ----------------
r.post('/login', validate(adminLoginSchema), async (req, res) => {
  const { email, password, gps } = req.body;

  try {
    // Fetch admin user
    const result = await pool.query(
      `SELECT user_id, name, email, password, role FROM admin_users WHERE email = $1 LIMIT 1`,
      [email]
    );
    const admin = result.rows[0];
    if (!admin) {
      await monitoringService.logToDB('security', `Admin login attempt for non-existent email: ${email}`, { type: 'FAILED_LOGIN', email, role: 'admin' });
      return unauthorized(res, 'Admin not found');
    }

    // bcrypt password verification
    const adminPasswordMatch = await bcrypt.compare(password, admin.password);
    if (!adminPasswordMatch) {
      await monitoringService.logToDB('security', `Invalid admin password for: ${email}`, {
        type: 'FAILED_LOGIN',
        email,
        user_id: admin.user_id,
        role: 'admin',
        latitude: gps.lat,
        longitude: gps.lon,
        timestamp: Date.now()
      });
      return unauthorized(res, 'Invalid credentials');
    }

    // Fetch all roles for this user directly from admin_rbac
    const rowResults = await pool.query(
      `SELECT roles
      FROM admin_rbac
      WHERE user_id = $1`,
      [admin.user_id]
    );

    // Convert to JS array (empty array if no roles)

    let userRoles = rowResults.rows[0]?.roles || [];
    if (userRoles.length === 0 && admin.role) {
      userRoles = [admin.role];
    }

    // Fetch granular permissions
    const { default: AdminUserModel } = await import('../modules/systemAdmin/adminUser/adminUser.model.js');
    const adminUserModel = new AdminUserModel();
    const permissions = await adminUserModel.getPermissionsByRoles(userRoles);

    // 3.1 — Issue Access + Refresh Token Pair
    const { accessToken, refreshToken, expiresAt } = await issueTokens({
      sub: admin.user_id,
      roles: userRoles,
      permissions,
      gps,
    }, req.ip);

    // Optional: Save login session
    await pool.query(
      `INSERT INTO admin_login_sessions (user_id, email, role, gps_lat, gps_lon)
       VALUES ($1, $2, $3, $4, $5)`,
      [admin.user_id, admin.email, admin.role, gps.lat, gps.lon]
    );

    // Respond with tokens and basic info
    return ok(res, {
      token: accessToken,
      refreshToken,
      expiresAt,
      user_id: admin.user_id,
      name: admin.name,
      role: admin.role,
      roles: userRoles,
      permissions,
      gps,
    });
  } catch (err) {
    console.error('Admin login error:', err);
    return badRequest(res, 'Login failed');
  }
});


// ========== Employee Login Endpoint ==========
r.post('/employee/login', validate(employeeLoginSchema), async (req, res) => {
  const { email, password } = req.body;

  try {
    // Query employees table for matching email and join to get job_title
    const result = await pool.query(
      `SELECT e.company_id, e.employee_id, e.name, e.email, e.password, d.job_title
       FROM employees e
       LEFT JOIN employee_employment_details d
         ON e.company_id = d.company_id AND e.employee_id = d.employee_id
       WHERE e.email = $1
       ORDER BY d.effective_from DESC NULLS LAST
       LIMIT 1`,
      [email]
    );
    const employee = result.rows[0];
    if (!employee) {
      await monitoringService.logToDB('security', `Employee login attempt for non-existent email: ${email}`, { type: 'FAILED_LOGIN', email, role: 'employee' });
      return unauthorized(res, 'Employee not found');
    }

    // bcrypt password verification
    const empPasswordMatch = await bcrypt.compare(password, employee.password);
    if (!empPasswordMatch) {
      await monitoringService.logToDB('security', `Invalid employee password for: ${email}`, {
        type: 'FAILED_LOGIN',
        email,
        company_id: employee.company_id,
        user_id: employee.employee_id,
        role: 'employee'
      });
      return unauthorized(res, 'Invalid credentials');
    }

    // 3.1 — Issue Access + Refresh Token Pair
    const { accessToken, refreshToken, expiresAt } = await issueTokens({
      sub: employee.employee_id,
      company_id: employee.company_id,
      job_title: employee.job_title || 'employee',
      role: 'employee',
    }, req.ip);

    return ok(res, {
      token: accessToken,
      refreshToken,
      expiresAt,
      employee_id: employee.employee_id,
      name: employee.name,
      company_id: employee.company_id,
      job_title: employee.job_title || 'employee',
    });
  } catch (err) {
    console.error('Employee login error:', err);
    return badRequest(res, 'Employee login failed');
  }
});

// ========== Customer Login Endpoint ==========
r.post('/customer/login', validate(customerLoginSchema), async (req, res) => {
  const body = req.body;
  const email = body.email || body.username || body.user_email;
  const password = body.password || body.pass;
  const company_id = body.company_id || body.companyId || body.company;

  try {
    const result = await pool.query(
      `SELECT c.company_id, c.customer_id, c.password_hash, cp.name, cp.customer_type, cp.email
       FROM customer_profiles cp
       JOIN customers c ON cp.company_id = c.company_id AND cp.customer_id = c.customer_id
       WHERE cp.email = $1 AND cp.company_id = $2
       LIMIT 1`,
      [email, company_id]
    );

    const customer = result.rows[0];
    if (!customer) {
      return unauthorized(res, 'Customer not found for provided company');
    }

    // Verify password against bcrypt hash
    if (!customer.password_hash) {
      return unauthorized(res, 'Account not configured for login');
    }
    const customerPasswordMatch = await bcrypt.compare(password, customer.password_hash);
    if (!customerPasswordMatch) {
      return unauthorized(res, 'Invalid credentials');
    }

    // 3.1 — Issue Access + Refresh Token Pair
    const { accessToken, refreshToken, expiresAt } = await issueTokens({
      sub: customer.customer_id,
      company_id: customer.company_id,
      role: 'customer',
      customer_type: customer.customer_type,
    }, req.ip);

    return ok(res, {
      token: accessToken,
      refreshToken,
      expiresAt,
      customer_id: customer.customer_id,
      name: customer.name,
      company_id: customer.company_id,
      customer_type: customer.customer_type,
    });
  } catch (err) {
    console.error('Customer login error:', err);
    return badRequest(res, 'Customer login failed');
  }
});



// ========== SMS Custom App Public Listener ==========

r.get('/sms/queue', async (req, res) => {
  const apiKey = req.headers['x-api-key'];
  if (!apiKey) return unauthorized(res, 'X-Api-Key header required');

  try {
    const { default: smsService } = await import('../modules/notifications/sms/sms.service.js');
    const messages = await smsService.getPendingMessagesByApiKey(apiKey);
    return ok(res, { success: true, messages });
  } catch (err) {
    console.error('Public SMS queue error:', err);
    return unauthorized(res, err.message);
  }
});

r.post('/sms/status', async (req, res) => {
  const apiKey = req.headers['x-api-key'];
  const { messageId, status, errorMessage } = req.body || {};

  if (!apiKey) return unauthorized(res, 'X-Api-Key header required');
  if (!messageId || !status) return badRequest(res, 'messageId and status required');

  try {
    const { default: smsService } = await import('../modules/notifications/sms/sms.service.js');
    await smsService.updateMessageStatusByApiKey(apiKey, messageId, status, errorMessage);
    return ok(res, { success: true });
  } catch (err) {
    console.error('Public SMS status error:', err);
    return unauthorized(res, err.message);
  }
});


// ---------------- Public Payment Init ----------------
import PaymentsController from '../modules/systemAdmin/payments/payments.controller.js';
r.post('/payments/initiate', PaymentsController.initiatePublicPayment);

// ---------------- Public E-Commerce ----------------
import ecommerceRouter from '../modules/ecommerce/ecommerce.routes.js';
r.use('/ecommerce', ecommerceRouter);

// ---------------- Onboarding Routes ----------------
import onboardingRoutes from '../modules/systemAdmin/onboarding/onboarding.routes.js';
r.use('/onboarding', onboardingRoutes);

export default r;
