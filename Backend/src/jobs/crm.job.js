import cron from 'node-cron';
import logger from '../config/logger.config.js';
import pool from '../loaders/db.loader.js';
import ActionGenerator from '../modules/crm/ai/action.generator.js';

/**
 * Sales Brain CRM Job
 * Refreshes revenue actions for all active companies every 6 hours.
 */
cron.schedule('0 */6 * * *', async () => {
    logger.info('[Sales Brain Job] Starting revenue action refresh...');
    try {
        const { rows: companies } = await pool.query('SELECT company_id FROM companies WHERE status = $1', ['active']);

        for (const company of companies) {
            try {
                const created = await ActionGenerator.generateAllActions(company.company_id);
                if (created > 0) {
                    logger.info(`[Sales Brain Job] Generated ${created} actions for company ${company.company_id}`);
                }
            } catch (err) {
                logger.error(`[Sales Brain Job] Failed for company ${company.company_id}:`, err);
            }
        }
    } catch (err) {
        logger.error('[Sales Brain Job] Master job failed:', err);
    }
    logger.info('[Sales Brain Job] Finished.');
});
