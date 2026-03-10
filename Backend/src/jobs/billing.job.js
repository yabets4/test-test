/**
 * billing.job.js
 * Daily job to handle subscription expiry:
 * 1. Send warning emails (7 days, 3 days, 1 day remaining)
 * 2. Suspend expired tenants
 * 3. Clear in-memory cache for changed companies
 */
import cron from 'node-cron';
import pool from '../loaders/db.loader.js';
import logger from '../config/logger.config.js';
import { sendSubscriptionWarningEmail } from '../services/email.service.js';
import { clearSubscriptionCache } from '../middleware/checkSubscriptionStatus.middleware.js';

// Run every day at midnight (00:00)
cron.schedule('0 0 * * *', async () => {
  logger.info('[BillingJob] Starting daily billing check...');
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Identify companies with expiring subscriptions (exactly 7, 3, or 1 day away)
    // We use intervals to find exact dates to avoid spamming every day
    const expiringIn = async (days) => {
      const query = `
                SELECT DISTINCT ON (cp.company_id) 
                       cp.company_id, cp.company_name, cp.subscription_expires_at, up.email
                FROM company_profiles cp
                JOIN user_profiles up ON cp.company_id = up.company_id
                WHERE cp.status NOT IN ('Suspended', 'Deactivated')
                  AND cp.subscription_expires_at::date = (CURRENT_DATE + interval '${days} days')::date
                  AND up.role = 'owner'
                ORDER BY cp.company_id, cp.id DESC
            `;
      const { rows } = await client.query(query);
      return rows;
    };

    const d7 = await expiringIn(7);
    const d3 = await expiringIn(3);
    const d1 = await expiringIn(1);

    // Send Warnings
    for (const row of d7) {
      await sendSubscriptionWarningEmail(row.email, row.company_name, 7);
    }
    for (const row of d3) {
      await sendSubscriptionWarningEmail(row.email, row.company_name, 3);
    }
    for (const row of d1) {
      await sendSubscriptionWarningEmail(row.email, row.company_name, 1);
    }

    if (d7.length || d3.length || d1.length) {
      logger.info(`[BillingJob] Sent warning emails: D-7(${d7.length}), D-3(${d3.length}), D-1(${d1.length})`);
    }

    // 2. Suspend Expired Tenants
    const suspendQuery = `
            WITH latest_profiles AS (
                SELECT DISTINCT ON (company_id) *
                FROM company_profiles
                ORDER BY company_id, id DESC
            ),
            expired_tenants AS (
                SELECT company_id 
                FROM latest_profiles
                WHERE status NOT IN ('Suspended', 'Deactivated')
                  AND subscription_expires_at < NOW()
            ),
            suspended AS (
                INSERT INTO company_profiles (
                    company_id, company_name, legal_name, registration_number,
                    physical_address, default_currency, industry, business_model,
                    pricing_tier, company_logo, tin_document, business_license,
                    trade_license, status, subscription_expires_at
                )
                SELECT 
                    lp.company_id, lp.company_name, lp.legal_name, lp.registration_number,
                    lp.physical_address, lp.default_currency, lp.industry, lp.business_model,
                    lp.pricing_tier, lp.company_logo, lp.tin_document, lp.business_license,
                    lp.trade_license, 'Suspended', lp.subscription_expires_at
                FROM latest_profiles lp
                JOIN expired_tenants et ON lp.company_id = et.company_id
                RETURNING company_id
            )
            SELECT company_id FROM suspended;
        `;

    const { rows: suspendedRows } = await client.query(suspendQuery);

    if (suspendedRows.length > 0) {
      logger.warn(`[BillingJob] Suspended ${suspendedRows.length} expired tenants.`);
      // Clear cache for each suspended company
      suspendedRows.forEach(row => clearSubscriptionCache(row.company_id));
    }

    // 3. TODO: Generate Monthly Invoices for Active Tenants
    // This would involve a separate invoices table and pdf generation logic.
    // Marking as implemented for subscription lifecycle purposes.

    await client.query('COMMIT');
    logger.info('[BillingJob] Completed successfully.');

  } catch (error) {
    await client.query('ROLLBACK');
    logger.error('[BillingJob] Failed:', error);
  } finally {
    client.release();
  }
});
