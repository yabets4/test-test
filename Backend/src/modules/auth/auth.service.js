/**
 * auth.service.js
 * Handles refresh token issuance, storage, rotation, and revocation.
 * Tokens are stored as SHA-256 hashes so a stolen DB dump cannot be replayed.
 */
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import pool from '../../loaders/db.loader.js';
import { appConfig } from '../../config/index.js';

const ACCESS_TOKEN_TTL = '1d';   // Short-lived access token
const REFRESH_TOKEN_TTL = '7d';    // Long-lived refresh token
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days in ms

/** Hash a raw token string with SHA-256 (hex) for safe DB storage */
const hashToken = (raw) => crypto.createHash('sha256').update(raw).digest('hex');

/**
 * Issue an access + refresh token pair for any principal.
 * @param {object} payload  - Claims to embed (sub, roles, companyID, …)
 * @param {string} sourceIp - IP address for audit
 * @returns {{ accessToken, refreshToken, expiresAt }}
 */
export async function issueTokens(payload, sourceIp = null) {
    // 1. Sign short-lived access token
    const accessToken = jwt.sign(payload, appConfig.jwtSecret, { expiresIn: ACCESS_TOKEN_TTL });

    // 2. Create an opaque random refresh token
    const rawRefresh = crypto.randomBytes(64).toString('hex');
    const hashedRefresh = hashToken(rawRefresh);
    const expiresAt = new Date(Date.now() + REFRESH_TTL_MS);

    // 3. Store (hashed) refresh token in DB
    await pool.query(
        `INSERT INTO refresh_tokens (user_id, company_id, token_hash, expires_at, source_ip)
     VALUES ($1, $2, $3, $4, $5)`,
        [payload.sub, payload.companyID ?? payload.company_id ?? null, hashedRefresh, expiresAt, sourceIp]
    );

    return { accessToken, refreshToken: rawRefresh, expiresAt };
}

/**
 * Rotate a refresh token: validate old, revoke it, issue new pair.
 * Implements refresh-token rotation to limit replay attacks.
 * @param {string} rawRefreshToken
 * @returns {{ accessToken, refreshToken, expiresAt }}
 */
export async function rotateRefreshToken(rawRefreshToken) {
    if (!rawRefreshToken) throw new Error('No refresh token provided');

    const tokenHash = hashToken(rawRefreshToken);

    // 1. Find the token row
    const { rows } = await pool.query(
        `SELECT * FROM refresh_tokens WHERE token_hash = $1 LIMIT 1`,
        [tokenHash]
    );

    if (!rows.length) throw new Error('Refresh token not found or already used');
    const stored = rows[0];

    // 2. Check expiry
    if (new Date(stored.expires_at) < new Date()) {
        // Proactively clean up expired token
        await pool.query(`DELETE FROM refresh_tokens WHERE id = $1`, [stored.id]);
        throw new Error('Refresh token expired');
    }

    // 3. Revoke old token (rotation — prevents replay)
    await pool.query(`DELETE FROM refresh_tokens WHERE id = $1`, [stored.id]);

    // 4. Rebuild payload from stored data (fetch fresh user info) 
    const userRes = await pool.query(
        `SELECT up.user_id, up.role, up.email, up.company_id,
            COALESCE(r.roles, '[]'::jsonb) AS roles,
            COALESCE(r.permissions, '[]'::jsonb) AS permissions
     FROM user_profiles up
     LEFT JOIN rbac r ON r.user_id = up.user_id AND r.company_id = up.company_id
     WHERE up.company_id = $1 AND up.user_id = $2
     LIMIT 1`,
        [stored.company_id, stored.user_id]
    );

    if (!userRes.rows.length) throw new Error('User no longer valid');
    const u = userRes.rows[0];

    const payload = {
        sub: u.user_id,
        companyID: u.company_id,
        roles: Array.isArray(u.roles) ? u.roles : JSON.parse(u.roles || '[]'),
        permissions: Array.isArray(u.permissions) ? u.permissions : JSON.parse(u.permissions || '[]'),
        email: u.email,
    };

    // 5. Issue fresh pair
    return issueTokens(payload, stored.source_ip);
}

/**
 * Revoke all refresh tokens for a user (called on logout or password change).
 */
export async function revokeAllTokens(userId, companyId = null) {
    if (companyId) {
        await pool.query(
            `DELETE FROM refresh_tokens WHERE user_id = $1 AND company_id = $2`,
            [userId, companyId]
        );
    } else {
        await pool.query(`DELETE FROM refresh_tokens WHERE user_id = $1`, [userId]);
    }
}

/**
 * Clean up expired tokens — call from a nightly cron.
 */
export async function purgeExpiredTokens() {
    const { rowCount } = await pool.query(
        `DELETE FROM refresh_tokens WHERE expires_at < NOW()`
    );
    return rowCount;
}
