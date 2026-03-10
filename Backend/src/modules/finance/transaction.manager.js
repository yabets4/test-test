import pool from '../../loaders/db.loader.js';
import FinancialPeriodService from './financial_period/financial_period.service.js';
import BudgetService from './budget/budget.service.js';
import MappingService from './journal/mapping.service.js';
import JournalModel from './journal/journal.model.js';

// Import Domain Models
// Import Domain Models
// Import Domain Models
import ApModel from './ap/ap.model.js';
import ArModel from './ar/ar.model.js';
import PayrollModel from './payroll/payroll.model.js';
import { AssetsModel } from './fixedAsset/asset.model.js'; // Note named export
import LoanModel from './loan/loan.model.js';
import AuditService from './system/audit.service.js';
import logger from '../../utils/logger.js';
// Will import others as we expand: ...

export const TransactionManager = {
    /**
     * Main entry point for financial transactions.
     * @param {string} companyId
     * @param {string} eventType - e.g. 'AP_INVOICE_CREATE', 'AR_INVOICE_CREATE'
     * @param {object} payload - Business data (invoice, payment, etc)
     * @param {string} user - User performing the action
     */
    async handleEvent(companyId, eventType, payload, user, existingClient = null) {
        const client = existingClient || await pool.connect();
        const isInternalTx = !existingClient;
        try {
            if (isInternalTx) await client.query('BEGIN');

            // 1. Validate Financial Period
            // Assume payload has a relevant date, e.g., invoice_date, payment_date
            const txDate = payload.date || payload.invoice_date || payload.payment_date || new Date();
            await FinancialPeriodService.validateDate(companyId, txDate, client);

            // 2. Resolve Accounting Mapping
            // We need to know which accounts will be hit to validate budget
            const journalLines = await MappingService.apply(companyId, eventType, payload, client);
            if (!journalLines || journalLines.length === 0) {
                throw new Error(`No accounting mapping found for event ${eventType}`);
            }

            // 3. Validate Budget (for Expense accounts involved in Debit)
            // Iterate lines, if debit > 0, check budget
            for (const line of journalLines) {
                if (line.debit > 0) {
                    // TODO: Optimization - cache budget check or batch it
                    await BudgetService.checkAvailability(companyId, line.account_id, line.debit, txDate, client);
                }
            }

            // 4. Perform Business Action
            let businessRecord;
            switch (eventType) {
                case 'AP_INVOICE_CREATE':
                    businessRecord = await ApModel.insertInvoice(companyId, payload, client);
                    businessRecord.source_module = 'AP';
                    break;
                case 'AR_INVOICE_CREATE':
                    businessRecord = await ArModel.insertInvoice(companyId, payload, client);
                    businessRecord.source_module = 'AR';
                    break;
                case 'SALES_ORDER_PAYMENT_CREATE':
                    businessRecord = await ArModel.addOrderPayment(companyId, payload.order_id, payload, client);
                    businessRecord.source_module = 'AR';
                    businessRecord.id = businessRecord.id; // already has id
                    businessRecord.invoice_id = businessRecord.invoice_id; // adapter
                    break;
                case 'PAYROLL_RUN_CREATE':
                    businessRecord = await PayrollModel.insert(companyId, payload, client);
                    businessRecord.source_module = 'PAYROLL';
                    // adapter for common id field if needed, payroll uses .id
                    break;
                case 'FIXED_ASSET_CREATE':
                    businessRecord = await AssetsModel.insert(companyId, payload, client);
                    businessRecord.source_module = 'ASSET';
                    businessRecord.invoice_id = businessRecord.asset_id; // adapter for common reference
                    break;
                case 'LOAN_CREATE':
                    businessRecord = await LoanModel.insert(companyId, payload, client);
                    businessRecord.source_module = 'LOAN';
                    businessRecord.invoice_id = businessRecord.id;
                    break;
                case 'LIABILITY_CREATE':
                    businessRecord = await LoanModel.insertLiability(companyId, payload, client);
                    businessRecord.source_module = 'LIABILITY';
                    businessRecord.invoice_id = businessRecord.id;
                    break;
                case 'RM_BATCH_RECEIVE':
                case 'RM_BATCH_RECEIVE_CASH':
                case 'RM_CONSUMPTION':
                case 'RM_ADJUSTMENT':
                    // Inventory actions are performed in Inventory Models (passed client shares tx)
                    businessRecord = payload;
                    businessRecord.source_module = 'INVENTORY';
                    businessRecord.id = payload.movement_id || payload.batch_id;
                    break;
                default:
                    throw new Error(`Unknown event type ${eventType}`);
            }

            // 5. Generate and Insert Journal Entry
            const journalPayload = {
                journal_date: txDate,
                description: `Auto-generated for ${eventType} - Ref: ${businessRecord.invoice_number || businessRecord.id}`, // Generic ref
                status: 'Posted', // Auto-post
                lines: journalLines,
                source_module: businessRecord.source_module || eventType.split('_')[0],
                source_ref_id: businessRecord.invoice_id || businessRecord.id
            };

            // We call JournalModel.insert with our client to share transaction
            const journalEntry = await JournalModel.insert(companyId, journalPayload, client);

            // Audit Log
            await AuditService.log(companyId, {
                eventType,
                userId: user,
                sourceModule: journalPayload.source_module,
                sourceRefId: journalPayload.source_ref_id,
                description: journalPayload.description,
                payload
            }, client);

            if (isInternalTx) await client.query('COMMIT');
            logger.info({ eventType, companyId, user }, 'Financial transaction successful');
            return { businessRecord, journalEntry };

        } catch (err) {
            if (isInternalTx) await client.query('ROLLBACK');
            logger.error({ err, eventType, companyId, user }, 'Transaction Manager failure');
            throw err;
        } finally {
            if (isInternalTx) client.release();
        }
    },

    /**
     * Reverses a financial process (e.g. cancels an invoice).
     * 1. Validates reversal date is in open period.
     * 2. Finds original Journal Entry.
     * 3. Creates Reversal Journal Entry (swap Debit/Credit).
     * 4. Updates Business Record Status (if supported).
     */
    async reverseTransaction(companyId, sourceModule, sourceRefId, reason, user, existingClient = null) {
        const client = existingClient || await pool.connect();
        const isInternalTx = !existingClient;

        try {
            if (isInternalTx) await client.query('BEGIN');

            const now = new Date();
            // 1. Validate Reversal Date (Now) is in Open Period
            await FinancialPeriodService.validateDate(companyId, now);

            // 2. Find Original Journal (Latest posted for this ref)
            // We assume MappingService or JournalModel can filter like this.
            // Since JournalModel doesn't have findBySource, we query directly or add it.
            // Using direct query here for speed, better to add to Model later.
            const journalRes = await client.query(
                `SELECT * FROM journal_entries 
                 WHERE company_id = $1 AND source_module = $2 AND source_ref_id = $3 AND status = 'Posted'
                 ORDER BY created_at DESC LIMIT 1`,
                [companyId, sourceModule, sourceRefId]
            );

            if (journalRes.rows.length === 0) {
                // If no journal, maybe it wasn't posted or old data?
                // Depending on strictness, we might allow business-only reversal, but here we enforce unified control.
                throw new Error(`Cannot reverse: No posted journal found for ${sourceModule} ref ${sourceRefId}`);
            }

            const originalJournal = await JournalModel.findById(companyId, journalRes.rows[0].journal_id);

            // 3. Create Reversal Lines (Swap Dr/Cr)
            const reversalLines = originalJournal.lines.map(l => ({
                account_id: l.account_id,
                description: `Reversal: ${l.description}`,
                debit: Number(l.credit) || 0,
                credit: Number(l.debit) || 0
            }));

            // 4. Create Reversal Journal
            const journalPayload = {
                journal_date: now,
                description: `Reversal of ${originalJournal.journal_number || originalJournal.journal_id}: ${reason}`,
                status: 'Posted',
                lines: reversalLines,
                source_module: `${sourceModule}_REVERSAL`,
                source_ref_id: sourceRefId
            };

            const reversalJournal = await JournalModel.insert(companyId, journalPayload, client);

            // Audit Log
            await AuditService.log(companyId, {
                eventType: 'TRANSACTION_REVERSAL',
                userId: user,
                sourceModule: journalPayload.source_module,
                sourceRefId: journalPayload.source_ref_id,
                description: journalPayload.description,
                payload: { originalJournalId: originalJournal.journal_id, reason }
            }, client);

            // 5. Update Business Record Status via Model
            // This requires the Manager to know about specific Models again, or we delegate?
            // Switch case similar to handleEvent
            switch (sourceModule) {
                case 'AP':
                case 'AP_INVOICE_CREATE': // handle both variations
                    await ApModel.updateStatus(companyId, sourceRefId, 'Reversed'); // or 'Voided'
                    break;
                case 'AR':
                case 'AR_INVOICE_CREATE':
                    await ArModel.updateStatus(companyId, sourceRefId, 'Reversed');
                    break;
                case 'INVENTORY':
                case 'RM_CONSUMPTION':
                    // Already handled by trigger in Inventory Model on deletion
                    break;
                case 'PAYROLL':
                    await PayrollModel.updateStatus(companyId, sourceRefId, 'Reversed');
                    break;
                case 'ASSET':
                    await AssetsModel.updateStatus(companyId, sourceRefId, 'Reversed');
                    break;
                case 'LOAN':
                    await LoanModel.updateStatus(companyId, sourceRefId, 'Reversed');
                    break;
                case 'LIABILITY':
                    await LoanModel.updateLiabilityStatus(companyId, sourceRefId, 'Reversed');
                    break;
                default:
                    logger.warn({ sourceModule, sourceRefId, companyId }, 'No business status update handler for reversal');
            }

            if (isInternalTx) await client.query('COMMIT');
            logger.info({ sourceModule, sourceRefId, companyId, user }, 'Transaction reversed successfully');
            return reversalJournal;

        } catch (err) {
            if (isInternalTx) await client.query('ROLLBACK');
            logger.error({ err, sourceModule, sourceRefId, companyId, user }, 'Reversal failure');
            throw err;
        } finally {
            if (isInternalTx) client.release();
        }
    }
};

export default TransactionManager;
