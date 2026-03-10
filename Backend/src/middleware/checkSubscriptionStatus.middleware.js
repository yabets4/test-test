import pool from '../loaders/db.loader.js';

// In-memory cache for subscription status
const CACHE_TTL = 1000 * 60 * 5; // 5 minutes
const subscriptionCache = new Map();

/**
 * Manually clear cache for a specific company or all companies.
 */
export function clearSubscriptionCache(companyId = null) {
    if (companyId) {
        subscriptionCache.delete(companyId);
    } else {
        subscriptionCache.clear();
    }
}

export default async function checkSubscriptionStatus(req, res, next) {
    try {
        // 1. Identify Company
        const companyId = req.user?.company_id || req.auth?.company_id || req.auth?.companyID;

        if (!companyId) {
            return res.status(401).json({ message: 'Unauthorized: Company ID missing' });
        }

        let profile;
        const cached = subscriptionCache.get(companyId);

        // 2. Check Cache
        if (cached && (Date.now() - cached.timestamp < CACHE_TTL)) {
            profile = cached.data;
        } else {
            // 3. Cache Miss - Query Database
            const result = await pool.query(
                `SELECT subscription_expires_at, status 
                 FROM company_profiles 
                 WHERE company_id = $1 
                 ORDER BY id DESC LIMIT 1`,
                [companyId]
            );

            profile = result.rows[0];

            // Only cache if profile exists
            if (profile) {
                subscriptionCache.set(companyId, {
                    data: profile,
                    timestamp: Date.now()
                });
            }
        }

        if (!profile) {
            return res.status(403).json({
                message: 'Access Denied: Company profile not found.',
                code: 'PROFILE_NOT_FOUND'
            });
        }

        // Check if status is explicitly invalid
        if (['Suspended', 'Deactivated'].includes(profile.status)) {
            return res.status(403).json({
                message: `Access Denied: Account is ${profile.status}.`,
                code: 'ACCOUNT_SUSPENDED'
            });
        }

        // Check Expiry (Strict: Enforce expiry date existence)
        if (profile.subscription_expires_at) {
            const expiry = new Date(profile.subscription_expires_at);
            if (expiry < new Date()) {
                return res.status(403).json({
                    message: 'Access Denied: Subscription expired.',
                    code: 'SUBSCRIPTION_EXPIRED',
                    expiry: profile.subscription_expires_at
                });
            }
        } else {
            // Null Expiry Logic
            return res.status(403).json({
                message: 'Access Denied: No active subscription found.',
                code: 'SUBSCRIPTION_MISSING'
            });
        }

        // Attach subscription info to request for downstream use
        req.subscription = {
            status: profile.status,
            expires_at: profile.subscription_expires_at
        };

        next();

    } catch (error) {
        console.error("Subscription Check Error:", error);
        res.status(500).json({ message: 'Internal Server Error during subscription check' });
    }
}
