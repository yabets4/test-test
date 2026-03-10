import { Router } from 'express';
import publicRoutes from './public.routes.js';
import tenantRoutes from './tenant.routes.js';
import telebirrRoutes from '../modules/payment/telebirr/telebirr.routes.js';
import pool from '../loaders/db.loader.js';
import { authLimiter, apiLimiter } from '../middleware/rateLimit.middleware.js';

const router = Router();

// ========== 3.5 — Health & Readiness Endpoints ==========

/**
 * GET /api/health  — Liveness probe
 * Returns 200 as long as the Node.js process is running.
 * Use this for Docker HEALTHCHECK and load-balancer health checks.
 */
router.get('/health', (_req, res) => {
    res.status(200).json({
        status: 'ok',
        uptime: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
        version: process.env.npm_package_version || '1.0.0',
    });
});

/**
 * GET /api/ready  — Readiness probe
 * Returns 200 only if the DB connection is healthy.
 * Returns 503 when the DB is unreachable (pod should not receive traffic).
 */
router.get('/ready', async (_req, res) => {
    try {
        await pool.query('SELECT 1');
        res.status(200).json({ status: 'ready', db: 'connected' });
    } catch (err) {
        console.error('[ReadinessCheck] DB unreachable:', err.message);
        res.status(503).json({ status: 'not_ready', db: 'disconnected', error: err.message });
    }
});

// ========== Feature Routes ==========
router.use('/public', authLimiter, publicRoutes);
router.use('/tenant', apiLimiter, tenantRoutes);
router.use('/payment/telebirr', apiLimiter, telebirrRoutes);

export default router;

