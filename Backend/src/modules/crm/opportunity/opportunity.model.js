import pool from '../../../loaders/db.loader.js';

export const OpportunityModel = {
    async findAll(companyId) {
        const query = `
      SELECT 
        o.*, 
        COALESCE(cp.name, l.name) as customer_name,
        COALESCE(CONCAT(e.name, ' (', ed_latest.job_title, ')'), o.assigned_to) as assigned_to_label
      FROM opportunities o
      LEFT JOIN customers cup ON o.company_id = cup.company_id AND o.customer_id = cup.customer_id
      LEFT JOIN customer_profiles cp ON cup.company_id = cp.company_id AND cup.customer_id = cp.customer_id
      LEFT JOIN leads l ON o.company_id = l.company_id AND o.lead_id = l.lead_id
      LEFT JOIN employees e ON o.company_id = e.company_id AND o.assigned_to = e.employee_id
      LEFT JOIN (
        SELECT DISTINCT ON (company_id, employee_id) company_id, employee_id, job_title
        FROM employee_employment_details
        ORDER BY company_id, employee_id, effective_from DESC, id DESC
      ) ed_latest ON e.company_id = ed_latest.company_id AND e.employee_id = ed_latest.employee_id
      WHERE o.company_id = $1
      ORDER BY o.created_at DESC
    `;
        const { rows } = await pool.query(query, [companyId]);
        return rows;
    },

    async findById(companyId, opportunityId) {
        const query = `
      SELECT 
        o.*, 
        COALESCE(cp.name, l.name) as customer_name,
        COALESCE(cp.email, l.email) as customer_email,
        COALESCE(cp.phone, l.primary_phone) as customer_phone,
        COALESCE(CONCAT(e.name, ' (', ed_latest.job_title, ')'), o.assigned_to) as assigned_to_label
      FROM opportunities o
      LEFT JOIN customers cup ON o.company_id = cup.company_id AND o.customer_id = cup.customer_id
      LEFT JOIN customer_profiles cp ON cup.company_id = cp.company_id AND cup.customer_id = cp.customer_id
      LEFT JOIN leads l ON o.company_id = l.company_id AND o.lead_id = l.lead_id
      LEFT JOIN employees e ON o.company_id = e.company_id AND o.assigned_to = e.employee_id
      LEFT JOIN (
        SELECT DISTINCT ON (company_id, employee_id) company_id, employee_id, job_title
        FROM employee_employment_details
        ORDER BY company_id, employee_id, effective_from DESC, id DESC
      ) ed_latest ON e.company_id = ed_latest.company_id AND e.employee_id = ed_latest.employee_id
      WHERE o.company_id = $1 AND o.opportunity_id = $2
    `;
        const { rows } = await pool.query(query, [companyId, opportunityId]);
        return rows[0] || null;
    },

    async create(companyId, data) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            const nextNumRes = await client.query(
                `UPDATE companies
         SET next_opportunity_number = COALESCE(next_opportunity_number, 0) + 1
         WHERE company_id = $1
         RETURNING next_opportunity_number`,
                [companyId]
            );
            const nextNum = nextNumRes.rows[0].next_opportunity_number;
            const opportunityId = `OPP-${String(nextNum).padStart(3, '0')}`;

            const query = `
        INSERT INTO opportunities (
          company_id, opportunity_id, title, customer_id, lead_id, assigned_to, 
          service_requested, expected_close_date, notes, items, status, probability, expected_revenue
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING *
      `;
            const values = [
                companyId,
                opportunityId,
                data.title,
                data.customer_id || null,
                data.lead_id || null,
                data.assigned_to,
                data.service_requested,
                data.expected_close_date,
                data.notes,
                JSON.stringify(data.items || []),
                data.status || 'Open',
                data.probability || 0,
                data.expected_revenue || 0
            ];

            const { rows } = await client.query(query, values);
            await client.query('COMMIT');
            return rows[0];
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    },

    async update(companyId, opportunityId, data) {
        const fields = [];
        const values = [];
        let i = 1;

        const updateableFields = [
            'title', 'customer_id', 'lead_id', 'assigned_to',
            'service_requested', 'expected_close_date', 'notes', 'items', 'status', 'probability', 'expected_revenue'
        ];

        for (const key of updateableFields) {
            if (data[key] !== undefined) {
                fields.push(`${key} = $${i++}`);
                values.push(key === 'items' ? JSON.stringify(data[key]) : data[key]);
            }
        }

        if (fields.length === 0) return this.findById(companyId, opportunityId);

        values.push(companyId, opportunityId);
        const query = `
      UPDATE opportunities
      SET ${fields.join(', ')}, updated_at = NOW()
      WHERE company_id = $${i} AND opportunity_id = $${i + 1}
      RETURNING *
    `;

        const { rows } = await pool.query(query, values);
        return rows[0];
    },

    async remove(companyId, opportunityId) {
        const query = `DELETE FROM opportunities WHERE company_id = $1 AND opportunity_id = $2 RETURNING *`;
        const { rows } = await pool.query(query, [companyId, opportunityId]);
        return rows[0];
    },

    async getInfo(companyId) {
        let employees = [];
        let products = [];
        let customers = [];
        let leads = [];

        // Fetch active employees (consultants)
        try {
            const employeesRes = await pool.query(
                `SELECT 
          e.employee_id as value,
          CONCAT(e.name, ' (', ed_latest.job_title, ')') as label
         FROM employees e
         JOIN (
           SELECT DISTINCT ON (company_id, employee_id) company_id, employee_id, job_title
           FROM employee_employment_details
           ORDER BY company_id, employee_id, effective_from DESC, id DESC
         ) ed_latest ON e.company_id = ed_latest.company_id AND e.employee_id = ed_latest.employee_id
         WHERE e.company_id = $1 AND e.status = 'active'`,
                [companyId]
            );
            employees = employeesRes.rows;
        } catch (e) { console.warn('HRM/Employees not available'); }

        try {
            const productsRes = await pool.query(
                `SELECT product_id as value, product_name as label FROM products WHERE company_id = $1 AND status = 'Active'`,
                [companyId]
            );
            products = productsRes.rows;
        } catch (e) { console.warn('Products not available'); }

        // Fetch customers
        try {
            const customersRes = await pool.query(
                `SELECT 
          c.customer_id as value,
          cp.name as label
         FROM customers c
         JOIN customer_profiles cp ON c.company_id = cp.company_id AND c.customer_id = cp.customer_id
         WHERE c.company_id = $1`,
                [companyId]
            );
            customers = customersRes.rows;
        } catch (e) { console.warn('Customers not available'); }

        // Fetch leads (only qualified or new, excluding those already converted to customers)
        try {
            const leadsRes = await pool.query(
                `SELECT 
          l.lead_id as value,
          l.name as label
         FROM leads l
         JOIN leads_profile lp ON l.company_id = lp.company_id AND l.lead_id = lp.lead_id
         WHERE l.company_id = $1 
           AND lp.status NOT IN ('Closed', 'Converted')
           AND l.customer_id IS NULL`,
                [companyId]
            );
            leads = leadsRes.rows;
        } catch (e) { console.warn('Leads not available'); }

        return {
            employees,
            products,
            customers,
            leads
        };
    }
};
