import AIEngine from '../../../utils/ai.engine.js';
import LedgerService from '../ledger/ledger.service.js';
import ArService from '../ar/ar.service.js';
import ApService from '../ap/ap.service.js';
import PayrollService from '../payroll/payroll.service.js';
import LoanService from '../loan/loan.service.js';
import BudgetService from '../budget/budget.service.js';
import AiAuditService from '../../system/audit/ai_audit.service.js';

export const PycoLedgerService = {

    // 1. Context Aggregator
    async buildLedgerContext(companyId, periodStart, periodEnd) {
        const cashBalance = await LedgerService.getCashBalance(companyId);
        const ar = await ArService.getAging(companyId);
        const ap = await ApService.getAging(companyId);
        const payroll = await PayrollService.getUpcoming(companyId);
        const loans = await LoanService.getOpenLoans(companyId);
        const budgets = await BudgetService.getActiveBudgets(companyId);

        // Assuming a ForecastingService doesn't fully exist yet based on current deep dive, omitting or mocking
        const forecast = { note: "Forecast module pending integration" };

        return {
            companyId,
            periodStart,
            periodEnd,
            cashBalance,
            accountsReceivable: ar,
            accountsPayable: ap,
            payroll,
            loans,
            budgets,
            forecast
        };
    },

    // 2. Persona Definition
    getSystemPrompt() {
        return `You are PycoLedger, the CFO AI of a mid-size company. 
Analyze the company's financial data, detect anomalies, forecast cash flow, 
and provide actionable recommendations to management. 
Always reason step by step, considering liquidity, risk, and compliance constraints. 
Reference data from the provided financial ledger, budgets, and forecasts. 
Never suggest actions that violate accounting rules or legal requirements.`;
    },

    // 3a. Financial Reporting & Planning
    async generateFinancialReport(companyId, periodStart, periodEnd) {
        const context = await this.buildLedgerContext(companyId, periodStart, periodEnd);
        const prompt = `
You are PycoLedger. Close the books for period ${context.periodStart} to ${context.periodEnd}.
Generate:
1. Income Statement (Proxy based on available data)
2. Balance Sheet Highlights
3. Cash Flow Summary
Provide step-by-step commentary, highlight unusual trends, and forecast the next 3 months.
Context: ${JSON.stringify(context)}
`;
        const ai = new AIEngine(companyId);
        const result = await ai.complete(this.getSystemPrompt(), prompt);

        await AiAuditService.init(); // ensure table exists on demand
        await AiAuditService.logRecommendation(companyId, 'FINANCIAL_REPORT', context, result);
        return result;
    },

    // 3b. Strategic Decision-Making
    async generateStrategicAdvice(companyId) {
        const context = await this.buildLedgerContext(companyId, 'Current', 'Current');
        const prompt = `
You are PycoLedger. Advise the CEO on strategic financial decisions:
- Should we take a loan to expand operations based on our cash and liabilities?
- Are there underperforming areas to optimize?
- Is the current capital structure and AP/AR aging optimal?
Use the context to support step-by-step recommendations.
Context: ${JSON.stringify(context)}
`;
        const ai = new AIEngine(companyId);
        const result = await ai.complete(this.getSystemPrompt(), prompt);

        await AiAuditService.init();
        await AiAuditService.logRecommendation(companyId, 'STRATEGIC_ADVICE', context, result);
        return result;
    },

    // 3c. Risk Management
    async generateRiskAnalysis(companyId) {
        const context = await this.buildLedgerContext(companyId, 'Current', 'Current');
        const prompt = `
You are PycoLedger. Analyze financial and operational risks for ${companyId}:
- Liquidity risk (AR/AP vs Cash balance)
- Regulatory/compliance risk (Proxy using available data)
- Debt and liability exposure (Loan status and upcoming liabilities)
Provide step-by-step recommendations to mitigate these risks.
Context: ${JSON.stringify(context)}
`;
        const ai = new AIEngine(companyId);
        const result = await ai.complete(this.getSystemPrompt(), prompt);

        await AiAuditService.init();
        await AiAuditService.logRecommendation(companyId, 'RISK_ANALYSIS', context, result);
        return result;
    }
};

export default PycoLedgerService;
