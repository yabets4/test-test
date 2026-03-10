import pool from "../../../loaders/db.loader.js";
import { DepartmentModel } from "../departments/department.model.js"
import LocationsModel from "../../crm/locations/locations.model.js"
import UserModel from "../users/user.model.js";


export const EmployeeModel = {
  async create(companyId, data) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      console.log('Employee insert data:', data);


      // 1. Generate employee_id
      const { rows: companyRows } = await client.query(
        `UPDATE companies 
         SET next_employee_number = COALESCE(next_employee_number, 0) + 1 
         WHERE company_id = $1 RETURNING next_employee_number`,
        [companyId]
      );
      const employeeNumber = companyRows[0].next_employee_number;
      const employee_id = `EMP-${String(employeeNumber).padStart(3, '0')}`;

      // 2. Insert into employees (static identity info)
      await client.query(
        `INSERT INTO employees (
          company_id, employee_id, name, email, phone_number,
          profile_photo_url, date_of_birth, gender,
          nationality, marital_status, national_id_number, national_id_attachment
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
        [
          companyId,
          employee_id,
          data.full_name,
          data.email,
          data.phone_number,
          data.profile_photo_url || null,
          data.date_of_birth || null,
          data.gender || null,
          data.nationality || null,
          data.marital_status || null,
          data.national_id_number || null,
          data.national_id_attachment || null
        ]
      );

      // 3. Insert into employee_employment_details (versioned)
      // Normalize employee_type coming from frontend (e.g. 'Part-time' -> 'part_time')
      const normalizeType = (v) => {
        if (!v && v !== '') return null;
        return String(v).toLowerCase().replace(/[-\s]/g, '_');
      };
      const employeeTypeNormalized = normalizeType(data.employee_type);

      // HR Enterprise Hardening: Budget Limit Check
      if (data.department_id && data.base_salary) {
        const { rows: budgetRows } = await client.query(`SELECT budget_limit FROM departments WHERE company_id = $1 AND department_id = $2 FOR SHARE`, [companyId, data.department_id]);
        if (budgetRows.length > 0 && budgetRows[0].budget_limit) {
          const budgetLimit = Number(budgetRows[0].budget_limit);
          const { rows: deptPayrollRows } = await client.query(`
               SELECT COALESCE(SUM(base_salary), 0) as current_payroll 
               FROM employee_employment_details 
               WHERE company_id = $1 AND department_id = $2
                 AND employee_id IN (SELECT employee_id FROM employees WHERE company_id = $1 AND status = 'active')
            `, [companyId, data.department_id]);
          const currentPayroll = Number(deptPayrollRows[0].current_payroll);
          const proposedAddition = Number(data.base_salary);
          if (currentPayroll + proposedAddition > budgetLimit) {
            throw new Error(`Enterprise Finance Check Failed: Hiring this employee exceeds the ${data.department_id} department budget limit of ${budgetLimit}. Current Payroll is ${currentPayroll}. New total would be ${currentPayroll + proposedAddition}.`);
          }
        }
      }

      // Dynamic Manager Resolving via org_structure based on job_level_id
      let finalReportsTo = data.reports_to;
      if (!finalReportsTo && data.job_level_id) {
        const { rows: managerRows } = await client.query(`
            SELECT ed.employee_id 
            FROM org_structure os
            JOIN employee_employment_details ed ON os.reports_to_job_level_id = ed.job_level_id AND os.company_id = ed.company_id
            JOIN employees e ON ed.employee_id = e.employee_id AND ed.company_id = e.company_id
            WHERE os.company_id = $1 AND os.job_level_id = $2
              AND (os.effective_to IS NULL OR os.effective_to >= CURRENT_DATE)
              AND e.status = 'active'
            ORDER BY ed.created_at DESC LIMIT 1
         `, [companyId, data.job_level_id]);
        if (managerRows.length > 0) {
          finalReportsTo = managerRows[0].employee_id;
        }
      }

      const { rows: detailRows } = await client.query(
        `INSERT INTO employee_employment_details (
          company_id, employee_id, work_location, department, job_title,
          hire_date, employee_type, base_salary, pay_frequency,
          bank_name, bank_account_number, department_id, job_id, job_level_id, job_level_name
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING id`,
        [
          companyId,
          employee_id,
          data.work_location || null,
          data.department || null,
          data.job_title || null,
          data.hire_date || null,
          employeeTypeNormalized, // normalized
          data.base_salary || null,
          data.pay_frequency || null,
          data.bank_name || null,
          data.bank_account_number || null,
          data.department_id || null,
          data.job_id || null,
          data.job_level_id || null,
          data.job_level_name || null
        ]
      );
      const employmentDetailId = detailRows[0].id;

      // 4. Insert into type-specific table
      if (data.employee_type === 'full_time') {
        await client.query(
          `INSERT INTO employee_full_time_details (employment_detail_id, contract_type, reports_to, deputy_manager)
           VALUES ($1,$2,$3,$4)`,
          [employmentDetailId, data.contract_type || null, finalReportsTo || null, data.deputy_manager || null]
        );
      }

      if (data.employee_type === 'contractor') {
        await client.query(
          `INSERT INTO employee_contractor_details (employment_detail_id, start_date, end_date, reports_to, deputy_manager)
           VALUES ($1,$2,$3,$4,$5)`,
          [employmentDetailId, data.start_date || null, data.end_date || null, finalReportsTo || null, data.deputy_manager || null]
        );
      }

      if (employeeTypeNormalized === 'part_time') {
        // part time details
        // Normalize interval (frontend may send 'bi-monthly') -> DB expects 'bi_monthly'
        const normalizeInterval = (v) => v ? String(v).toLowerCase().replace(/[-\s]/g, '_') : null;
        const intervalNormalized = normalizeInterval(data.part_time_interval || data.part_time_interval === '' ? data.part_time_interval : null);
        const { rows: ptRows } = await client.query(
          `INSERT INTO employee_part_time_details (employment_detail_id, part_time_interval)
           VALUES ($1,$2) RETURNING id`,
          [employmentDetailId, intervalNormalized]
        );

        // schedule rows
        // data.part_time_schedule may come as JSON string (FormData) or as array
        let scheduleRows = data.part_time_schedule;
        if (typeof scheduleRows === 'string') {
          try { scheduleRows = JSON.parse(scheduleRows); } catch (e) { scheduleRows = []; }
        }
        if (Array.isArray(scheduleRows)) {
          const normalizeDay = (d) => {
            if (!d && d !== '') return null;
            const s = String(d).trim();
            return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : s;
          };
          for (const s of scheduleRows) {
            const weekNumber = s.week_number || s.weekNumber || 1;
            const day = normalizeDay(s.day_of_week || s.dayOfWeek || s.day || '');
            const start = s.start || s.start_time || s.startTime || null;
            const end = s.end || s.end_time || s.endTime || null;
            await client.query(
              `INSERT INTO employee_part_time_schedule (employment_detail_id, week_number, day_of_week, start_time, end_time)
               VALUES ($1,$2,$3,$4,$5)`,
              [employmentDetailId, weekNumber, day || null, start || null, end || null]
            );
          }
        }
      }

      // 5. Emergency contacts
      if (Array.isArray(data.emergency_contacts)) {
        for (const c of data.emergency_contacts) {
          await client.query(
            `INSERT INTO employee_emergency_contacts 
              (company_id, employee_id, contact_name, relationship, phone, national_id_number, national_id_attachment)
             VALUES ($1,$2,$3,$4,$5,$6,$7)`,
            [companyId, employee_id, c.contact_name, c.relationship, c.phone, c.national_id_number || null, c.national_id_attachment || null]
          );
        }
      }

      // 6. Skills & Certifications
      let skillsCerts = data.skills_certifications;
      if (typeof skillsCerts === 'string') {
        try {
          skillsCerts = JSON.parse(skillsCerts);
        } catch (e) {
          skillsCerts = [];
        }
      }
      if (Array.isArray(skillsCerts)) {
        for (const sc of skillsCerts) {
          await client.query(
            `INSERT INTO employee_skills_certifications 
              (company_id, employee_id, skill_name, certification_name, issued_by, expiry_date, attachment)
             VALUES ($1,$2,$3,$4,$5,$6,$7)`,
            [companyId, employee_id, sc.skill_name || null, sc.certification_name || null, sc.issued_by || null, sc.expiry_date || null, sc.attachment || null]
          );
        }
      }

      // 7. Create user account if requested
      if (data.create_user_account === true || data.create_user_account === 'true') {
        try {
          await UserModel.create(companyId, {
            name: data.full_name,
            email: data.email,
            phone: data.phone_number,
            password: '0000',
            role: 'staff'
          });
        } catch (e) {
          console.error('Failed to provision user during employee creation:', e);
          throw new Error('Employee created but failed to provision user account.');
        }
      }

      await client.query('COMMIT');


      return { employee_id, employment_detail_id: employmentDetailId };
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error creating employee', err);
      throw err;
    } finally {
      client.release();
    }
  },

  async findAll(companyId) {
    const { rows } = await pool.query(
      `SELECT e.*, 
              eed.department, 
              eed.job_title, 
              eed.job_level_id, 
              eed.job_level_name 
       FROM employees e
       LEFT JOIN LATERAL (
         SELECT department, job_title, job_level_id, job_level_name
         FROM employee_employment_details
         WHERE employee_id = e.employee_id AND company_id = e.company_id
         ORDER BY created_at DESC
         LIMIT 1
       ) eed ON true
       WHERE e.company_id = $1 
       ORDER BY e.created_at DESC`,
      [companyId]
    );
    return rows;
  },

  // ✅ GET ONE EMPLOYEE (with related details)
  async findById(companyId, employeeId) {

    // 1. Base employee
    const { rows: empRows } = await pool.query(
      `SELECT * FROM employees WHERE company_id = $1 AND employee_id = $2`,
      [companyId, employeeId]
    );
    if (empRows.length === 0) return null;
    const employee = empRows[0];

    // Check if a user account already exists for this employee's email
    if (employee.email) {
      const { rows: userRows } = await pool.query(
        `SELECT u.user_id FROM users u 
         JOIN user_profiles p ON p.company_id = u.company_id AND p.user_id = u.user_id
         WHERE u.company_id = $1 AND p.email = $2 LIMIT 1`,
        [companyId, employee.email]
      );
      employee.has_user_account = userRows.length > 0;
    } else {
      employee.has_user_account = false;
    }

    // 2. Emergency contacts
    const { rows: contacts } = await pool.query(
      `SELECT * FROM employee_emergency_contacts WHERE company_id = $1 AND employee_id = $2`,
      [companyId, employeeId]
    );
    employee.emergency_contacts = contacts;

    // 3. Skills & Certifications
    const { rows: skillsCerts } = await pool.query(
      `SELECT skill_name, certification_name, issued_by, expiry_date, attachment
     FROM employee_skills_certifications
     WHERE company_id = $1 AND employee_id = $2`,
      [companyId, employeeId]
    );
    employee.skills = skillsCerts.filter(sc => sc.skill_name).map(sc => sc.skill_name);
    employee.certifications = skillsCerts.filter(sc => sc.certification_name);

    // 4. Employment details — pull all fields from employee_employment_details
    const { rows: employmentRows } = await pool.query(
      `SELECT work_location, department, job_title, hire_date, employee_type, contract_type, reports_to, deputy_manager,
            base_salary, pay_frequency, bank_name, bank_account_number,
            department_id, job_id, job_level_id, job_level_name
     FROM employee_employment_details
     WHERE company_id = $1 AND employee_id = $2
     ORDER BY created_at DESC LIMIT 1`,
      [companyId, employeeId]
    );
    if (employmentRows[0]) {
      const empDetails = employmentRows[0];
      employee.work_location = empDetails.work_location;
      employee.department = empDetails.department;
      employee.job_title = empDetails.job_title;
      employee.hire_date = empDetails.hire_date;
      employee.employee_type = empDetails.employee_type;
      employee.contract_type = empDetails.contract_type;
      employee.reports_to = empDetails.reports_to;
      employee.reports_to = empDetails.reports_to;
      employee.deputy_manager = empDetails.deputy_manager;
      employee.department_id = empDetails.department_id;
      employee.job_id = empDetails.job_id;
      employee.job_level_id = empDetails.job_level_id;
      employee.job_level_name = empDetails.job_level_name;
      employee.payroll = {
        base_salary: empDetails.base_salary,
        pay_frequency: empDetails.pay_frequency,
        bank_name: empDetails.bank_name,
        bank_account: empDetails.bank_account_number
      };
    } else {
      employee.payroll = {};
    }
    // 6. Part-time interval (if part-time)
    if (employee.employee_type && employee.employee_type.toLowerCase() === 'part_time') {
      // Get part_time_interval from employee_part_time_details
      const { rows: intervalRows } = await pool.query(
        `SELECT part_time_interval FROM employee_part_time_details
       WHERE employment_detail_id = (
         SELECT id FROM employee_employment_details
         WHERE company_id = $1 AND employee_id = $2
         ORDER BY created_at DESC LIMIT 1
       ) LIMIT 1`,
        [companyId, employeeId]
      );
      if (intervalRows[0] && intervalRows[0].part_time_interval) {
        employee.part_time_interval = intervalRows[0].part_time_interval;
      }
      // Now fetch the schedule rows for the latest employment_detail
      const { rows: scheduleRows } = await pool.query(
        `SELECT week_number, day_of_week, start_time, end_time
       FROM employee_part_time_schedule
       WHERE employment_detail_id = (
         SELECT id FROM employee_employment_details
         WHERE company_id = $1 AND employee_id = $2
         ORDER BY created_at DESC LIMIT 1
       )`,
        [companyId, employeeId]
      );
      employee.part_time_schedule = scheduleRows;
    }
    // Fetch leave balances if available
    try {
      const { rows: leaveRows } = await pool.query(
        `SELECT id, leave_type, leave_type_key, total_days, remaining_days FROM employee_leave_balances
       WHERE company_id = $1 AND employee_id = $2 ORDER BY leave_type_key`,
        [companyId, employeeId]
      );
      employee.leaveBalances = leaveRows;
    } catch (e) {
      employee.leaveBalances = [];
    }

    return employee;
  }
  ,
  //contract_type
  // ✅ GET/UPSERT Leave Balances for an employee
  async getLeaveBalances(companyId, employeeId) {
    const { rows } = await pool.query(
      `SELECT 
         b.leave_policy_id as id, 
         p.leave_type_name as leave_type, 
         p.leave_type_key, 
         (b.accrued_days + b.carryover_days) as total_days, 
         (b.accrued_days + b.carryover_days - b.used_days) as remaining_days, 
         b.updated_at
       FROM employee_leave_balances b
       JOIN leave_policies p ON b.leave_policy_id = p.id
       WHERE b.company_id = $1 AND b.employee_id = $2
       ORDER BY p.leave_type_key`,
      [companyId, employeeId]
    );
    return rows;
  },

  async upsertLeaveBalances(companyId, employeeId, balances = []) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (const b of balances) {
        const leaveKey = (b.leave_type_key || b.type_key || b.type || '') && String(b.leave_type_key || b.type_key || b.type || '').toLowerCase().replace(/\s+/g, '_');
        const total = Number.isFinite(Number(b.total_days)) ? Number(b.total_days) : (b.total_days ? parseFloat(b.total_days) : 0);
        const remaining = Number.isFinite(Number(b.remaining_days)) ? Number(b.remaining_days) : (b.remaining_days ? parseFloat(b.remaining_days) : 0);

        // Find or create policy fallback for backward compatibility
        let { rows: policyRows } = await client.query(
          `SELECT id FROM leave_policies WHERE company_id = $1 AND leave_type_key = $2`,
          [companyId, leaveKey]
        );

        let policyId;
        if (policyRows.length > 0) {
          policyId = policyRows[0].id;
        } else {
          // Lazy load the policy if the user types a new one in the UI
          const { rows: newPol } = await client.query(
            `INSERT INTO leave_policies (company_id, leave_type_key, leave_type_name, accrual_method, days_per_year, days_per_month)
                 VALUES ($1, $2, $3, 'fixed_yearly', $4, $4/12) RETURNING id`,
            [companyId, leaveKey, b.leave_type || b.type || leaveKey, total]
          );
          policyId = newPol[0].id;
        }

        // Calculate accrued vs used based on total/remaining assumption
        const used = total - remaining;
        const accrued = total;

        // Upsert into employee_leave_balances
        const { rowCount } = await client.query(
          `UPDATE employee_leave_balances 
           SET accrued_days = $1, used_days = $2, updated_at = NOW()
           WHERE company_id = $3 AND employee_id = $4 AND leave_policy_id = $5`,
          [accrued, used, companyId, employeeId, policyId]
        );

        if (rowCount === 0) {
          await client.query(
            `INSERT INTO employee_leave_balances (company_id, employee_id, leave_policy_id, accrued_days, used_days)
             VALUES ($1,$2,$3,$4,$5)`,
            [companyId, employeeId, policyId, accrued, used]
          );
        }

        // Write to audit trail logically for Manual Adjustments
        await client.query(
          `INSERT INTO leave_adjustment_logs (company_id, employee_id, leave_policy_id, adjustment_type, days_delta, reason)
             VALUES ($1, $2, $3, 'manual', $4, 'Manual override via Admin UI')`,
          [companyId, employeeId, policyId, accrued]
        );
      }
      await client.query('COMMIT');
      return true;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },


  // ✅ UPDATE AN EMPLOYEE (static + related tables)
  async update(companyId, employeeId, data) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Update main employee fields
      const updateQuery = `
        UPDATE employees SET
          name = $3,
          email = $4,
          phone_number = $5,
          address = $6,
          date_of_birth = $7,
          gender = $8,
          nationality = $9,
          marital_status = $10,
          national_id_number = $11,
          national_id_attachment = $12,
          profile_photo_url = $13,
          status = $14,
          updated_at = NOW()
        WHERE company_id = $1 AND employee_id = $2
        RETURNING *;
      `;
      const updateValues = [
        companyId,
        employeeId,
        data.full_name,
        data.email,
        data.phone_number,
        data.address,
        data.date_of_birth,
        data.gender,
        data.nationality,
        data.marital_status,
        data.national_id || data.national_id_number || null,
        data.national_id_attachment || null,
        data.profile_photo_url || null,
        data.status || 'active'
      ];
      const { rows } = await client.query(updateQuery, updateValues);
      if (rows.length === 0) {
        await client.query('ROLLBACK');
        return null;
      }

      // Enterprise Budget Hardening
      const proposedAddition = Number(data.payroll?.base_salary || data.base_salary || 0);
      const targetDepartmentId = data.department_id || null;

      if (proposedAddition > 0 && targetDepartmentId) {
        const { rows: budgetRows } = await client.query(`SELECT budget_limit FROM departments WHERE company_id = $1 AND department_id = $2 FOR SHARE`, [companyId, targetDepartmentId]);

        if (budgetRows.length > 0 && budgetRows[0].budget_limit) {
          const budgetLimit = Number(budgetRows[0].budget_limit);

          // Re-evaluating the current payroll footprint excluding this employee's previous salary (as we update it)
          const { rows: deptPayrollRows } = await client.query(`
               SELECT COALESCE(SUM(base_salary), 0) as current_payroll 
               FROM employee_employment_details 
               WHERE company_id = $1 AND department_id = $2 AND employee_id != $3
                 AND employee_id IN (SELECT employee_id FROM employees WHERE company_id = $1 AND status = 'active')
            `, [companyId, targetDepartmentId, employeeId]);

          const remainingPayroll = Number(deptPayrollRows[0].current_payroll);

          if (remainingPayroll + proposedAddition > budgetLimit) {
            throw new Error(`Enterprise Finance Check Failed: Updating this employee exceeds the ${targetDepartmentId} department budget limit of ${budgetLimit}. Other employees consume ${remainingPayroll}. New total would be ${remainingPayroll + proposedAddition}.`);
          }
        }
      }

      // Dynamic Manager Resolving
      let finalReportsTo = data.reports_to;
      if (!finalReportsTo && (data.job_level_id || null)) {
        const { rows: managerRows } = await client.query(`
            SELECT ed.employee_id 
            FROM org_structure os
            JOIN employee_employment_details ed ON os.reports_to_job_level_id = ed.job_level_id AND os.company_id = ed.company_id
            JOIN employees e ON ed.employee_id = e.employee_id AND ed.company_id = e.company_id
            WHERE os.company_id = $1 AND os.job_level_id = $2
              AND (os.effective_to IS NULL OR os.effective_to >= CURRENT_DATE)
              AND e.status = 'active'
            ORDER BY ed.created_at DESC LIMIT 1
         `, [companyId, data.job_level_id]);
        if (managerRows.length > 0) {
          finalReportsTo = managerRows[0].employee_id;
        }
      }

      // Update employment details (latest row)
      const updateEmploymentQuery = `
        UPDATE employee_employment_details SET
          work_location = $3,
          department = $4,
          job_title = $5,
          hire_date = $6,
          employee_type = $7,
          base_salary = $8,
          pay_frequency = $9,
          bank_name = $10,
          bank_account_number = $11,
          contract_type = $12,
          reports_to = $13,
          deputy_manager = $14,
          department_id = $15,
          job_id = $16,
          job_level_id = $17,
          job_level_name = $18,
          updated_at = NOW()
        WHERE company_id = $1 AND employee_id = $2
        RETURNING id;
      `;
      const updateEmploymentValues = [
        companyId,
        employeeId,
        data.work_location || null,
        data.department || null,
        data.job_title || null,
        data.hire_date || null,
        data.employee_type ? data.employee_type.toLowerCase().replace('-', '_') : null,
        data.payroll?.base_salary || data.base_salary || null,
        data.payroll?.pay_frequency || data.pay_frequency || null,
        data.payroll?.bank_name || data.bank_name || null,
        data.payroll?.bank_account || data.bank_account_number || null,
        data.contract_type || null,
        finalReportsTo || null,
        data.deputy_manager || null,
        data.department_id || null,
        data.job_id || null,
        data.job_level_id || null,
        data.job_level_name || null
      ];
      const { rows: employmentRows } = await client.query(updateEmploymentQuery, updateEmploymentValues);
      const employmentDetailId = employmentRows[0]?.id;

      // Clear and re-insert emergency contacts
      await client.query('DELETE FROM employee_emergency_contacts WHERE company_id = $1 AND employee_id = $2', [companyId, employeeId]);
      if (Array.isArray(data.emergency_contacts)) {
        for (const c of data.emergency_contacts) {
          await client.query(
            `INSERT INTO employee_emergency_contacts 
              (company_id, employee_id, contact_name, relationship, phone, national_id_number, national_id_attachment)
             VALUES ($1,$2,$3,$4,$5,$6,$7)`,
            [companyId, employeeId, c.name || c.contact_name, c.relationship, c.phone, c.national_id || null, c.attachment || null]
          );
        }
      }

      // Clear and re-insert skills & certifications
      await client.query('DELETE FROM employee_skills_certifications WHERE company_id = $1 AND employee_id = $2', [companyId, employeeId]);
      // Support two payload shapes:
      // - frontend may send `skills_certifications` combined JSON (from FormData)
      // - or separate `skills` array and `certifications` array
      let skillsCertsPayload = data.skills_certifications;
      if (typeof skillsCertsPayload === 'string') {
        try { skillsCertsPayload = JSON.parse(skillsCertsPayload); } catch (e) { skillsCertsPayload = null; }
      }

      if (Array.isArray(skillsCertsPayload) && skillsCertsPayload.length) {
        for (const sc of skillsCertsPayload) {
          // If payload row is a skill only
          if (sc.skill_name) {
            await client.query(
              `INSERT INTO employee_skills_certifications (company_id, employee_id, skill_name)
               VALUES ($1, $2, $3)`,
              [companyId, employeeId, sc.skill_name]
            );
          }
          // If payload row contains certification info
          if (sc.certification_name) {
            await client.query(
              `INSERT INTO employee_skills_certifications (company_id, employee_id, certification_name, issued_by, expiry_date, attachment)
               VALUES ($1, $2, $3, $4, $5, $6)`,
              [companyId, employeeId, sc.certification_name || null, sc.issued_by || sc.issuedBy || null, sc.expiry_date || sc.expiryDate || null, sc.attachment || null]
            );
          }
        }
      } else {
        // Fallback: separate arrays
        if (Array.isArray(data.skills)) {
          for (const skill of data.skills) {
            await client.query(
              `INSERT INTO employee_skills_certifications (company_id, employee_id, skill_name)
               VALUES ($1, $2, $3)`,
              [companyId, employeeId, skill]
            );
          }
        }
        if (Array.isArray(data.certifications)) {
          for (const cert of data.certifications) {
            await client.query(
              `INSERT INTO employee_skills_certifications (company_id, employee_id, certification_name, issued_by, expiry_date, attachment)
               VALUES ($1, $2, $3, $4, $5, $6)`,
              [companyId, employeeId, cert.name || cert.certification_name || null, cert.issuedBy || cert.issued_by || null, cert.expiryDate || cert.expiry_date || null, cert.attachment || null]
            );
          }
        }
      }

      // Synchronize System Access (User Account)
      if (data.create_user_account !== undefined) {
        try {
          // 1. Check if a user currently exists for the employee's email
          const currentEmail = data.email || rows[0].email;
          const { rows: existingUserRows } = await client.query(
            `SELECT u.user_id FROM users u 
             JOIN user_profiles p ON p.company_id = u.company_id AND p.user_id = u.user_id
             WHERE u.company_id = $1 AND p.email = $2 LIMIT 1`,
            [companyId, currentEmail]
          );
          const userExists = existingUserRows.length > 0;
          const shouldHaveUser = String(data.create_user_account) === 'true';

          if (shouldHaveUser && !userExists) {
            // Provision user account
            await UserModel.create(companyId, {
              name: data.full_name || rows[0].name,
              email: currentEmail,
              phone: data.phone_number || rows[0].phone_number,
              password: '0000',
              role: 'staff'
            });
          } else if (!shouldHaveUser && userExists) {
            // De-provision user account
            await UserModel.remove(companyId, existingUserRows[0].user_id);
          }
        } catch (e) {
          console.error('Failed to synchronize user access during employee update:', e);
          throw new Error('Employee updated but failed to synchronize system access.');
        }
      }

      await client.query('COMMIT');
      return rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error updating employee:', error);
      throw new Error('Could not update employee');
    } finally {
      client.release();
    }
  },

  // ✅ DELETE EMPLOYEE + related rows
  async remove(companyId, employeeId) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      // Remove rows from tables that reference the employment detail id first
      await client.query(
        `DELETE FROM employee_part_time_schedule WHERE employment_detail_id IN (
            SELECT id FROM employee_employment_details WHERE company_id = $1 AND employee_id = $2
         )`,
        [companyId, employeeId]
      );

      await client.query(
        `DELETE FROM employee_part_time_details WHERE employment_detail_id IN (
            SELECT id FROM employee_employment_details WHERE company_id = $1 AND employee_id = $2
         )`,
        [companyId, employeeId]
      );

      await client.query(
        `DELETE FROM employee_full_time_details WHERE employment_detail_id IN (
            SELECT id FROM employee_employment_details WHERE company_id = $1 AND employee_id = $2
         )`,
        [companyId, employeeId]
      );

      await client.query(
        `DELETE FROM employee_contractor_details WHERE employment_detail_id IN (
            SELECT id FROM employee_employment_details WHERE company_id = $1 AND employee_id = $2
         )`,
        [companyId, employeeId]
      );

      // Delete employment details
      await client.query('DELETE FROM employee_employment_details WHERE company_id = $1 AND employee_id = $2', [companyId, employeeId]);

      // Delete other related tables that use company_id + employee_id
      await client.query('DELETE FROM employee_emergency_contacts WHERE company_id = $1 AND employee_id = $2', [companyId, employeeId]);
      await client.query('DELETE FROM employee_skills_certifications WHERE company_id = $1 AND employee_id = $2', [companyId, employeeId]);
      await client.query('DELETE FROM employee_leave_balances WHERE company_id = $1 AND employee_id = $2', [companyId, employeeId]);

      const { rowCount } = await client.query('DELETE FROM employees WHERE company_id = $1 AND employee_id = $2', [companyId, employeeId]);
      await client.query('COMMIT');
      return rowCount > 0;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error deleting employee:', error);
      throw new Error('Could not delete employee');
    } finally {
      client.release();
    }
  },

  // Update only the status field for an employee
  async updateStatus(companyId, employeeId, status, options = { isAutomation: false }) {
    try {
      const normalizedStatus = String(status).toLowerCase();

      // Strict State Machine Enforcement
      if (!options.isAutomation && ['inactive', 'terminated'].includes(normalizedStatus)) {
        throw new Error("Directly setting an employee to 'inactive' or 'terminated' is strictly prohibited. You must initiate an 'offboarding_in_progress' workflow.");
      }

      // Check for unreturned tools before allowing termination
      if (['inactive', 'terminated'].includes(normalizedStatus)) {
        const { rows: unreturnedTools } = await pool.query(
          `SELECT id FROM assigned_tools WHERE company_id = $1 AND employee_id = $2 AND return_date IS NULL LIMIT 1`,
          [companyId, employeeId]
        );
        if (unreturnedTools.length > 0) {
          throw new Error("Cannot deactivate employee: there are unreturned tools assigned. Assets must be returned or converted to liabilities first.");
        }

        // Check for active loans before allowing termination (Early Termination Protection)
        const { rows: openLoans } = await pool.query(
          `SELECT id, remaining_balance FROM employee_loans WHERE company_id = $1 AND employee_id = $2 AND status = 'active'`,
          [companyId, employeeId]
        );
        if (openLoans.length > 0) {
          const totalDebt = openLoans.reduce((sum, loan) => sum + Number(loan.remaining_balance), 0);
          throw new Error(`Cannot deactivate employee: there are active loans with a remaining balance of ${totalDebt}. Please process a final settlement or strictly convert to a Finance Ledger liability first.`);
        }
      }

      const { rows } = await pool.query(
        `UPDATE employees SET status = $3, updated_at = NOW() WHERE company_id = $1 AND employee_id = $2 RETURNING *`,
        [companyId, employeeId, normalizedStatus]
      );
      const updated = rows[0] || null;

      if (!updated) return null;

      // Attempt to find a corresponding user by employee email
      try {
        const email = updated.email;
        if (email) {
          const { rows: userRows } = await pool.query(
            `SELECT u.user_id FROM users u
             JOIN user_profiles p ON p.company_id = u.company_id AND p.user_id = u.user_id
             WHERE u.company_id = $1 AND p.email = $2 LIMIT 1`,
            [companyId, email]
          );
          const user = userRows[0];
          if (user) {
            if (String(status).toLowerCase() === 'active') {
              await UserModel.activate(companyId, user.user_id);
            } else if (['inactive', 'deactivated'].includes(String(status).toLowerCase())) {
              await UserModel.deactivate(companyId, user.user_id);
            }
          }
        }
      } catch (e) {
        // Non-fatal: log and continue returning updated employee
        console.error('Error syncing user activation status:', e);
      }

      return updated;
    } catch (err) {
      console.error('Error updating employee status:', err);
      throw err;
    }
  },

  async getInfo(companyId) {

    try {
      const department = await DepartmentModel.findAllWithJobs(companyId);
      // LocationsModel is a default-exported class; create an instance first
      const locationsInstance = new LocationsModel();
      const locations = await locationsInstance.getLocationsByCompany(companyId);

      return { department, locations };
    } catch (err) {
      console.error('Error fetching employee info:', err);
      throw err;
    }
  },


  async promoteEmployee(companyId, employeeId) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Get current employment details
      const { rows: currentDetails } = await client.query(
        `SELECT * FROM employee_employment_details 
         WHERE company_id = $1 AND employee_id = $2 
         ORDER BY effective_from DESC, created_at DESC LIMIT 1`,
        [companyId, employeeId]
      );

      if (!currentDetails.length) {
        throw new Error('Employee employment details not found');
      }

      const current = currentDetails[0];

      // Check if employee has a job level assigned
      if (!current.department_id || !current.job_id || !current.job_level_id) {
        throw new Error('Employee does not have a job level assigned. Please assign a level first before promoting.');
      }

      // Get current level details
      const { rows: currentLevels } = await client.query(
        `SELECT * FROM job_levels 
         WHERE company_id = $1 AND department_id = $2 AND job_id = $3 AND level_id = $4`,
        [companyId, current.department_id, current.job_id, current.job_level_id]
      );

      if (!currentLevels.length) {
        throw new Error('Current job level not found in system');
      }

      const currentLevel = currentLevels[0];

      // Find next level (level_order + 1)
      const { rows: nextLevels } = await client.query(
        `SELECT * FROM job_levels 
         WHERE company_id = $1 AND department_id = $2 AND job_id = $3 AND level_order = $4
         ORDER BY level_order ASC LIMIT 1`,
        [companyId, current.department_id, current.job_id, currentLevel.level_order + 1]
      );

      if (!nextLevels.length) {
        throw new Error(`Employee is already at the highest level (${currentLevel.level_name}). No further promotion available.`);
      }

      const nextLevel = nextLevels[0];

      // Create new employment detail record with promoted level
      const { rows: newDetails } = await client.query(
        `INSERT INTO employee_employment_details (
          company_id, employee_id, effective_from, work_location, department, job_title,
          hire_date, employee_type, base_salary, pay_frequency,
          bank_name, bank_account_number, contract_type, reports_to, deputy_manager,
          department_id, job_id, job_level_id, job_level_name
        ) VALUES ($1,$2,CURRENT_DATE,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18) RETURNING *`,
        [
          companyId,
          employeeId,
          current.work_location,
          current.department,
          current.job_title,
          current.hire_date,
          current.employee_type,
          current.base_salary, // Keep same salary - HR must manually adjust
          current.pay_frequency,
          current.bank_name,
          current.bank_account_number,
          current.contract_type,
          current.reports_to,
          current.deputy_manager,
          current.department_id,
          current.job_id,
          nextLevel.level_id,
          nextLevel.level_name
        ]
      );

      await client.query('COMMIT');

      return {
        success: true,
        message: `Employee promoted from ${currentLevel.level_name} to ${nextLevel.level_name}`,
        previousLevel: {
          level_id: currentLevel.level_id,
          level_name: currentLevel.level_name,
          level_order: currentLevel.level_order
        },
        newLevel: {
          level_id: nextLevel.level_id,
          level_name: nextLevel.level_name,
          level_order: nextLevel.level_order,
          min_salary: nextLevel.min_salary,
          max_salary: nextLevel.max_salary
        },
        employmentDetail: newDetails[0]
      };
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error promoting employee:', err);
      throw err;
    } finally {
      client.release();
    }
  }
};
