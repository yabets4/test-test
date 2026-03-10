import pool from '../../../loaders/db.loader.js';
import PayrollModel from './payroll.model.js';
import TransactionManager from '../../finance/transaction.manager.js';

const PayrollService = {
  async getCompensation(companyId, employeeId) {
    const row = await PayrollModel.getCompensation(companyId, employeeId);
    if (!row) return null;
    return {
      employeeId: row.employee_id,
      baseSalary: Number(row.base_salary || 0),
      payFrequency: row.pay_frequency,
      bankName: row.bank_name,
      bankAccount: row.bank_account,
      payrollData: row.payroll_data || {},
    };
  },

  async upsertCompensation(companyId, employeeId, payload) {
    const r = await PayrollModel.upsertCompensation(companyId, employeeId, payload);
    return r ? {
      employeeId: r.employee_id,
      baseSalary: Number(r.base_salary || 0),
      payFrequency: r.pay_frequency,
      bankName: r.bank_name,
      bankAccount: r.bank_account,
      payrollData: r.payroll_data || {},
    } : null;
  },

  async previewPayrollCalculation(companyId, payPeriod) {
    // payPeriod format: YYYY-MM
    const dateQuery = `${payPeriod}-01`;

    // 1. Get all active employees with compensation and employment details
    const { rows: employees } = await pool.query(`
      SELECT e.employee_id, e.first_name, e.last_name, c.base_salary, ed.employee_type, 
             pt.part_time_interval,
             (SELECT COUNT(*) FROM employee_part_time_schedule WHERE employment_detail_id = ed.id) as scheduled_days
      FROM employees e
      JOIN compensation_settings c ON e.employee_id = c.employee_id AND e.company_id = c.company_id
      LEFT JOIN employee_employment_details ed ON e.employee_id = ed.employee_id AND e.company_id = ed.company_id
      LEFT JOIN employee_part_time_details pt ON ed.id = pt.employment_detail_id
      WHERE e.company_id = $1 AND e.status = 'active'
    `, [companyId]);

    const entries = [];

    for (const emp of employees) {
      const baseSalary = Number(emp.base_salary || 0);
      let dailyRate = baseSalary / 30; // default standard 30-day corporate model
      const employeeType = emp.employee_type || 'full_time';

      // Advanced Daily Rate Calculation based on dynamic employee types
      if (employeeType === 'part_time') {
        // If interval is weekly, and scheduled days exist, calculate daily rate accordingly
        const interval = emp.part_time_interval;
        const scheduledDays = Number(emp.scheduled_days || 0);

        if (interval === 'weekly' && scheduledDays > 0) {
          // Usually Paid Weekly -> Daily Rate = Base / ScheduledDays
          dailyRate = baseSalary / scheduledDays;
        } else if (interval === 'bi_monthly' && scheduledDays > 0) {
          dailyRate = baseSalary / (scheduledDays * 2);
        } else if (scheduledDays > 0) {
          // Default Monthly part time logic
          dailyRate = baseSalary / (scheduledDays * 4); // roughly 4 weeks
        }
      } else if (employeeType === 'contractor') {
        // Contractors may just have a fixed sum and no deductions, or custom schedules.
        // Falling back to 22 working days logic standard for contractor math, 
        // or 30 days if no explicit term. Depending on HR strategy.
        dailyRate = baseSalary / 22; // Using 22 generic working days
      }

      // 2. Calculate AWOL Days for this month
      const awolRes = await pool.query(`
        SELECT COUNT(*) as awol_count
        FROM attendance_sessions
        WHERE company_id = $1 AND employee_id = $2 
          AND TO_CHAR(session_date, 'YYYY-MM') = $3
          AND status = 'awol'
      `, [companyId, emp.employee_id, payPeriod]);

      const awolDays = parseInt(awolRes.rows[0].awol_count || 0, 10);

      // 3. Calculate Unpaid Leave Days overlapping this month
      const unpaidRes = await pool.query(`
        SELECT COALESCE(SUM(
          LEAST(end_date, (DATE $3 + INTERVAL '1 month' - INTERVAL '1 day')::DATE) - 
          GREATEST(start_date, (DATE $3)::DATE) + 1
        ), 0) as unpaid_days
        FROM leave_requests lr
        WHERE lr.company_id = $1 AND lr.employee_id = $2
          AND lr.status = 'Approved'
          AND lr.snapshot_is_paid = FALSE
          AND lr.start_date <= (DATE $3 + INTERVAL '1 month' - INTERVAL '1 day')::DATE
          AND lr.end_date >= DATE $3
      `, [companyId, emp.employee_id, dateQuery]);

      const unpaidDays = parseInt(unpaidRes.rows[0].unpaid_days || 0, 10);

      const totalDeductionDays = awolDays + unpaidDays;
      const deductionAmount = totalDeductionDays * dailyRate;

      // 4. Calculate Shift Premiums (Phase 5)
      const { rows: shiftAssignments } = await pool.query(`
        SELECT sp.shift_type, sp.start_time, sp.end_time 
        FROM employee_shift_assignments sa
        JOIN shift_patterns sp ON sa.shift_pattern_id = sp.id
        WHERE sa.company_id = $1 AND sa.employee_id = $2
          AND sa.start_date <= (DATE $3 + INTERVAL '1 month' - INTERVAL '1 day')::DATE
          AND (sa.end_date IS NULL OR sa.end_date >= DATE $3)
      `, [companyId, emp.employee_id, payPeriod]);

      let shiftBonus = 0;
      const shiftSnapshots = [];
      const shiftMultipliers = { 'night': 1.15, 'weekend': 1.25, 'holiday': 1.5, 'regular': 1.0 };

      for (const sa of shiftAssignments) {
        const mult = shiftMultipliers[sa.shift_type] || 1.0;
        if (mult > 1.0) {
          const premium = (baseSalary * (mult - 1)) / 10; // Simple demo multiplier logic
          shiftBonus += premium;
        }
        shiftSnapshots.push({ type: sa.shift_type, multiplier: mult });
      }

      // 5. Calculate Taxes and Tentative Net Pay
      let grossPay = baseSalary - deductionAmount + shiftBonus;
      if (grossPay < 0) grossPay = 0;
      const taxes = grossPay > 0 ? grossPay * 0.15 : 0;
      let tentativeNetPay = grossPay - taxes;

      // 5. Calculate Loan Deductions intersecting this month
      const loanRes = await pool.query(`
        SELECT id, installment_amount, remaining_balance, repayment_policy, version 
        FROM employee_loans 
        WHERE company_id = $1 AND employee_id = $2 AND status = 'active'
      `, [companyId, emp.employee_id]);

      let loanDeductions = 0;
      const loanDetails = [];

      for (const loan of loanRes.rows) {
        let deductAmount = Number(loan.installment_amount);
        if (deductAmount > Number(loan.remaining_balance)) {
          deductAmount = Number(loan.remaining_balance);
        }

        let finalDeduct = deductAmount;
        let status = 'paid';

        if (tentativeNetPay < deductAmount) {
          if (loan.repayment_policy === 'strict_full_only') {
            finalDeduct = 0;
            status = 'skipped';
          } else if (loan.repayment_policy === 'allow_partial') {
            finalDeduct = Math.max(0, tentativeNetPay);
            status = finalDeduct > 0 ? 'partially_paid' : 'skipped';
          } else {
            finalDeduct = 0;
            status = 'skipped';
          }
        }

        tentativeNetPay -= finalDeduct;
        loanDeductions += finalDeduct;
        loanDetails.push({
          loanId: loan.id,
          amount: finalDeduct,
          originalInstallment: deductAmount,
          status,
          remainingBalance: Number(loan.remaining_balance),
          version: loan.version
        });
      }

      const netPay = tentativeNetPay;

      entries.push({
        employeeId: emp.employee_id,
        employeeName: `${emp.first_name} ${emp.last_name}`,
        baseSalary,
        dailyRate: Number(dailyRate.toFixed(2)),
        awolDays,
        unpaidLeaveDays: unpaidDays,
        deductions: Number(deductionAmount.toFixed(2)),
        loanDeductions: Number(loanDeductions.toFixed(2)),
        grossPay: Number(grossPay.toFixed(2)),
        taxes: Number(taxes.toFixed(2)),
        netPay: Number(netPay.toFixed(2)),
        loanDetails,
        data: {
          calculation_model: 'calendar_30_days',
          awol_days: awolDays,
          unpaid_leave_days: unpaidDays,
          deduction_amount: Number(deductionAmount.toFixed(2)),
          loan_deductions: Number(loanDeductions.toFixed(2)),
          // Phase 5: Immutable Snapshots
          snapshot_base_salary: baseSalary,
          snapshot_tax_rule: 'flat_15',
          snapshot_shift_multipliers: shiftSnapshots,
          shift_bonus: Number(shiftBonus.toFixed(2))
        }
      });
    }

    const totalGross = entries.reduce((s, e) => s + e.grossPay, 0);
    const totalTaxes = entries.reduce((s, e) => s + e.taxes, 0);
    const totalNet = entries.reduce((s, e) => s + e.netPay, 0);

    return {
      payPeriod,
      totalEmployees: entries.length,
      totalGross: Number(totalGross.toFixed(2)),
      totalTaxes: Number(totalTaxes.toFixed(2)),
      totalNet: Number(totalNet.toFixed(2)),
      entries
    };
  },

  async processPayroll(companyId, payload, user) {
    // payload: { payPeriod, entries: [{ employeeId, grossPay, taxes, netPay, data }] }

    // Calculate aggregates if not provided
    const aggGrossPay = payload.grossPay || payload.entries?.reduce((s, e) => s + Number(e.grossPay || 0), 0) || 0;
    const aggTotalTax = payload.totalTax || payload.entries?.reduce((s, e) => s + Number(e.taxes || 0), 0) || 0;
    const aggNetPay = payload.netPay || payload.entries?.reduce((s, e) => s + Number(e.netPay || 0), 0) || 0;

    // We open a DB transaction client
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // 1. Create the HR Payroll Run
      const run = await PayrollModel.insertPayrollRun(companyId, {
        payPeriod: payload.payPeriod,
        grossPay: aggGrossPay,
        totalTax: aggTotalTax,
        netPay: aggNetPay,
        status: payload.status || 'Posted',
        metadata: payload.metadata || {}
      }, client);

      if (!run) throw new Error('Failed to create HR payroll run');

      // 2. Create the individual HR Payslips and auto-deduct active loan installments
      const payslips = [];
      if (Array.isArray(payload.entries)) {
        for (const e of payload.entries) {
          const ps = await PayrollModel.insertPayslip(companyId, run.id, {
            employeeId: e.employeeId,
            grossPay: e.grossPay || 0,
            taxes: e.taxes || 0,
            netPay: e.netPay || 0,
            data: e.data || {}
          }, client);
          if (ps) payslips.push(ps);

          // Loan Installments Processing atomically
          if (e.loanDetails && Array.isArray(e.loanDetails)) {
            for (const ld of e.loanDetails) {
              if (ld.amount > 0 || ld.status === 'skipped') {
                // SELECT FOR UPDATE
                const loanCheck = await client.query(`SELECT remaining_balance, version FROM employee_loans WHERE id = $1 FOR UPDATE`, [ld.loanId]);
                if (loanCheck.rows.length === 0) continue;

                const dbLoan = loanCheck.rows[0];
                if (dbLoan.version !== ld.version && ld.status !== 'skipped') {
                  throw new Error(`Optimistic locking failure: Loan ${ld.loanId} was modified concurrently.`);
                }

                const newBalance = Number(dbLoan.remaining_balance) - ld.amount;
                const newStatus = newBalance <= 0 ? 'closed' : 'active';

                await client.query(`
                      INSERT INTO employee_loan_installments (loan_id, payroll_run_id, installment_amount, interest_calculation_metadata, status)
                      VALUES ($1, $2, $3, $4, $5)`,
                  [ld.loanId, run.id, ld.amount, JSON.stringify({ policy_applied: true, original_installment: ld.originalInstallment }), ld.status]
                );

                await client.query(`
                      UPDATE employee_loans SET remaining_balance = $1, status = $2, version = version + 1, updated_at = NOW()
                      WHERE id = $3`,
                  [newBalance, newStatus, ld.loanId]
                );
              }
            }
          }
        }
      }

      // 3. Create the Finance Payroll Posting implicitly via Transaction Manager
      const financePayload = {
        payPeriod: payload.payPeriod,
        totalCost: aggGrossPay, // Employer total cost is currently the gross pay
        postingDate: new Date().toISOString().slice(0, 10),
        grossPay: aggGrossPay,
        netPay: aggNetPay,
        employeeTaxes: aggTotalTax,
        employerTaxes: 0 // Optional module enhancement
      };

      // Let the TransactionManager handle Finance accounting (creates DB record and posts Journal Entries)
      const financeResult = await TransactionManager.handleEvent(
        companyId,
        'PAYROLL_RUN_CREATE',
        financePayload,
        user || 'system'
      );

      // Commit transaction
      await client.query('COMMIT');

      return { run, payslips, financePayroll: financeResult.businessRecord, journalEntry: financeResult.journalEntry };
    } catch (err) {
      await client.query('ROLLBACK');
      console.error("Payroll Processing Failed:", err);
      throw err;
    } finally {
      client.release();
    }
  },

  async listPayrollRuns(companyId) {
    return await PayrollModel.listPayrollRuns(companyId);
  },

  async getPayrollRun(companyId, id) {
    return await PayrollModel.getPayrollRun(companyId, id);
  },

  async listPayslips(companyId) {
    return await PayrollModel.listPayslips(companyId);
  },

  async getPayslip(companyId, id) {
    return await PayrollModel.getPayslip(companyId, id);
  }
};

export default PayrollService;
