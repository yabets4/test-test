import pool from '../../../loaders/db.loader.js';

export const LedgerService = {
    /**
     * Calculates the total cash balance by summing running balances 
     * of accounts flagged as cash/bank.
     */
    async getCashBalance(companyId) {
        const res = await pool.query(
            `
      SELECT 
        SUM(lb.balance) as total_cash
      FROM ledger_balances lb
      JOIN chart_of_accounts coa ON lb.account_id = coa.account_id AND lb.company_id = coa.company_id
      WHERE lb.company_id = $1 
        AND (LOWER(coa.report_group) LIKE '%cash%' OR LOWER(coa.report_group) LIKE '%bank%' OR LOWER(coa.account_name) LIKE '%cash%' OR LOWER(coa.account_name) LIKE '%bank%')
        AND coa.account_type = 'Asset'
      `,
            [companyId]
        );
        return Number(res.rows[0]?.total_cash || 0);
    }
};

export default LedgerService;
