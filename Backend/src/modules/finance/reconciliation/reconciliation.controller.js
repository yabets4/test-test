import { success, error } from '../../../utils/apiResponse.js';
import { ReconciliationModel } from './reconciliation.model.js';

// Ensure table exists (Dev utility)
ReconciliationModel.init().catch(console.error);

export const getReconciliationData = async (req, res) => {
    try {
        const companyId = req.user.company_id;

        // Fetch Real DB Data
        const internalTransactions = await ReconciliationModel.getInternalTransactions(companyId);
        const bankTransactions = await ReconciliationModel.getBankTransactions(companyId);

        // If bank transactions are empty, seed a few for demo purposes (so the user sees something in the "Real" DB)
        if (bankTransactions.length === 0) {
            await ReconciliationModel.createBankTransaction(companyId, { description: 'Opening Balance Adjustment', amount: 1000, type: 'credit', date: new Date() });
            // re-fetch
            bankTransactions.push(await ReconciliationModel.getBankTransactions(companyId));
        }

        const data = {
            internalTransactions: internalTransactions,
            bankTransactions: bankTransactions,
            summary: {
                initialBalance: 0, // TODO: Calc from GL
                bankStatementEndingBalance: 0
            }
        };

        return success(res, 'Reconciliation data retrieved', data);
    } catch (err) {
        return error(res, err.message);
    }
};

export const matchTransaction = async (req, res) => {
    try {
        const { internal_id, bank_transaction_id } = req.body;
        const companyId = req.user.company_id;

        await ReconciliationModel.match(companyId, internal_id, bank_transaction_id);

        return success(res, 'Transactions matched successfully');
    } catch (err) {
        return error(res, err.message);
    }
};

export const createAdjustment = async (req, res) => {
    try {
        return success(res, 'Adjustment feature pending Journal integration');
    } catch (err) {
        return error(res, err.message);
    }
};
