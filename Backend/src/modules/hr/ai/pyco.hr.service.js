import AIEngine from '../../../utils/ai.engine.js';
import { PYCO_PROMPTS } from './pyco.hr.prompts.js';
import pool from '../../../loaders/db.loader.js';

/**
 * Pyco HR Service
 * Orchestrates all prescriptive agents for the HR module.
 */
export class PycoHRService {
    constructor(companyId) {
        this.companyId = companyId;
        this.ai = new AIEngine(companyId);
    }

    /**
     * Helper to wrap AI completion and ensure JSON parsing.
     */
    async _getPrescription(systemPrompt, userPrompt) {
        const fullSystemPrompt = `${systemPrompt}\n\nIMPORTANT: ALWAYS return valid JSON only. Do not provide conversational text outside the JSON blocks. Ensure the JSON follows a clear 'prescription' key containing 'actions', 'impact', and 'risk_score' (0-100).`;

        const rawResponse = await this.ai.complete(fullSystemPrompt, userPrompt);
        try {
            // Basic JSON cleaning if needed (sometimes LLMs wrap in markdown blocks)
            const cleanJson = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(cleanJson);
        } catch (err) {
            console.error('[PycoHR] Failed to parse AI response:', rawResponse);
            return { error: 'Failed to generate a parseable prescription', raw: rawResponse };
        }
    }

    /**
     * 1. PycoAlign - Org Structure Optimizer
     */
    async runPycoAlign() {
        // Fetch org-wide metrics
        const { rows: depts } = await pool.query(`
            SELECT d.id, d.name, d.manager_id, 
            (SELECT COUNT(*) FROM employees WHERE department_id = d.id AND status = 'active') as employee_count,
            (SELECT COUNT(*) FROM employees WHERE manager_id = d.manager_id AND status = 'active') as direct_reports
            FROM departments d WHERE d.company_id = $1
        `, [this.companyId]);

        const { rows: reviews } = await pool.query(`
            SELECT overall_rating, reviewer_id FROM performance_reviews 
            WHERE company_id = $1 AND created_at > NOW() - INTERVAL '6 months'
        `, [this.companyId]);

        const inputData = { departments: depts, performance_signals: reviews };
        return this._getPrescription(PYCO_PROMPTS.PYCO_ALIGN, JSON.stringify(inputData));
    }

    /**
     * 2. PycoBoost - Performance Intelligence
     */
    async runPycoBoost(employeeId = null) {
        let q = `SELECT r.*, m.metric_key, m.score 
                 FROM performance_reviews r 
                 LEFT JOIN performance_review_metrics m ON r.review_id = m.review_id 
                 WHERE r.company_id = $1`;
        const params = [this.companyId];
        if (employeeId) {
            q += ` AND r.employee_id = $2`;
            params.push(employeeId);
        }

        const { rows } = await pool.query(q, params);
        return this._getPrescription(PYCO_PROMPTS.PYCO_BOOST, JSON.stringify({ reviews: rows }));
    }

    /**
     * 3. PycoFit - Hiring Intelligence
     */
    async runPycoFit(newEmployeePayload) {
        // Fetch context for the hiring department
        const { rows: stats } = await pool.query(`
            SELECT AVG(base_salary) as avg_dept_salary, COUNT(*) as team_size
            FROM compensation_settings c
            JOIN employees e ON c.employee_id = e.employee_id
            WHERE e.company_id = $1 AND e.department_id = $2
        `, [this.companyId, newEmployeePayload.department_id]);

        const context = {
            proposed_hire: newEmployeePayload,
            department_context: stats[0] || { avg_dept_salary: 0, team_size: 0 }
        };

        return this._getPrescription(PYCO_PROMPTS.PYCO_FIT, JSON.stringify(context));
    }

    /**
     * 4. PycoOnboard - Onboarding Optimizer
     */
    async runPycoOnboard() {
        const { rows: tasks } = await pool.query(`
            SELECT pt.*, p.employee_name 
            FROM onboarding_process_tasks pt
            JOIN onboarding_processes p ON pt.process_id = p.id
            WHERE p.company_id = $1 AND pt.status != 'completed'
        `, [this.companyId]);

        return this._getPrescription(PYCO_PROMPTS.PYCO_ONBOARD, JSON.stringify({ pending_tasks: tasks }));
    }

    /**
     * 5. PycoFair - Compensation & Payroll Prescriber
     */
    async runPycoFair() {
        const { rows: payroll } = await pool.query(`
            SELECT base_salary, pay_frequency, employee_id 
            FROM compensation_settings WHERE company_id = $1
        `, [this.companyId]);

        const { rows: loans } = await pool.query(`
            SELECT principal_amount, remaining_balance, installment_amount, status 
            FROM employee_loans WHERE company_id = $1 AND status = 'active'
        `, [this.companyId]);

        return this._getPrescription(PYCO_PROMPTS.PYCO_FAIR, JSON.stringify({ payroll_data: payroll, active_loans: loans }));
    }

    /**
     * 6. PycoGuard - Workforce Risk Controller
     */
    async runPycoGuard() {
        const { rows: assets } = await pool.query(`
            SELECT employee_id, asset_id, status FROM asset_assignments 
            WHERE company_id = $1 AND status = 'assigned'
        `, [this.companyId]);

        const { rows: stress } = await pool.query(`
            SELECT employee_id, principal_amount FROM employee_loans 
            WHERE company_id = $1 AND status = 'active' AND principal_amount > 50000
        `, [this.companyId]);

        return this._getPrescription(PYCO_PROMPTS.PYCO_GUARD, JSON.stringify({
            assigned_assets: assets,
            high_liability_employees: stress
        }));
    }

    /**
     * Main Entry - PycoPilot Master Script
     */
    async runPycoPilotGeneralAudit() {
        // Runs a broad check across all agents and consolidates
        const [align, boost, fair, guard] = await Promise.all([
            this.runPycoAlign(),
            this.runPycoBoost(),
            this.runPycoFair(),
            this.runPycoGuard()
        ]);

        const inputData = { align, boost, fair, guard };
        return this._getPrescription(PYCO_PROMPTS.PYCO_PILOT, JSON.stringify(inputData));
    }
}

export default PycoHRService;
