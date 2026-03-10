import pool from "../../../loaders/db.loader.js";

export const LeadsModel = {
  // --- Helper to fetch attachments for multiple lead_ids ---
  async _fetchAttachments(companyId, leadIds) {
    if (!leadIds.length) return {};
    const result = await pool.query(
      `SELECT * FROM crm_attachments 
       WHERE company_id = $1 AND entity_type = 'Lead' AND entity_id = ANY($2::text[])
       ORDER BY created_at DESC`,
      [companyId, leadIds]
    );
    const map = {};
    result.rows.forEach(row => {
      if (!map[row.entity_id]) map[row.entity_id] = [];
      map[row.entity_id].push(row);
    });
    return map;
  },

  async findAll(companyId) {
    const result = await pool.query(
      `
      SELECT 
        l.lead_id,
        l.company_id,
        l.lead_type,
        l.name,
        l.primary_phone,
        l.email,
        l.billing_address,
        l.shipping_address,
        l.latitude,
        l.longitude,
        l.contact_person_name,
        l.contact_person_number,
        l.contact_person_job,
        l.created_at,
        COALESCE(CONCAT(e.name, ' (', ed_latest.job_title, ')'), lp.assigned_to) as assigned_to,
        lp.lead_source,
        lp.referred_by,
        lp.status,
        lp.priority,
        lp.service_requested,
        lp.notes,
        lp.lead_score,
        lp.created_at as profile_created_at,
        lp.updated_at as profile_updated_at
      FROM leads l
      LEFT JOIN leads_profile lp 
        ON l.company_id = lp.company_id AND l.lead_id = lp.lead_id
      LEFT JOIN employees e
        ON lp.company_id = e.company_id AND lp.assigned_to = e.employee_id
      LEFT JOIN (
        SELECT DISTINCT ON (company_id, employee_id) company_id, employee_id, job_title
        FROM employee_employment_details
        ORDER BY company_id, employee_id, effective_from DESC, id DESC
      ) ed_latest 
        ON e.company_id = ed_latest.company_id AND e.employee_id = ed_latest.employee_id
      WHERE l.company_id = $1
      ORDER BY l.created_at DESC
      `,
      [companyId]
    );

    return result.rows;
  },

  async getInfo(companyId) {
    const client = await pool.connect();
    try {
      let employees = { rows: [] };
      let products = { rows: [] };

      try {
        employees = await client.query(
          `SELECT DISTINCT ON (e.employee_id)
             CONCAT(e.name, ' (', ed.job_title, ')') as value,
             CONCAT(e.name, ' (', ed.job_title, ')') as label
           FROM employees e
           LEFT JOIN employee_employment_details ed 
             ON e.company_id = ed.company_id AND e.employee_id = ed.employee_id
           WHERE e.company_id = $1 AND e.status = 'active'
           ORDER BY e.employee_id, e.name ASC`,
          [companyId]
        );
      } catch (e) { console.warn('HRM/Employees table not available'); }

      try {
        products = await client.query(
          `SELECT product_id as value, product_name as label, sku FROM products 
           WHERE company_id = $1 AND status = 'Active'
           ORDER BY product_name ASC`,
          [companyId]
        );
      } catch (e) { console.warn('Products table not available'); }

      return {
        employees: employees.rows,
        products: products.rows,
      };
    } finally {
      client.release();
    }
  },

  // --- Fetch single lead ---
  async findById(companyId, leadId) {
    const result = await pool.query(
      `
      SELECT 
        l.*,
        lp.*,
        COALESCE(CONCAT(e.name, ' (', ed_latest.job_title, ')'), lp.assigned_to) as assigned_to,
        h.score_breakdown
      FROM leads l
      LEFT JOIN leads_profile lp 
        ON l.company_id = lp.company_id AND l.lead_id = lp.lead_id
      LEFT JOIN employees e
        ON lp.company_id = e.company_id AND lp.assigned_to = e.employee_id
      LEFT JOIN (
        SELECT DISTINCT ON (company_id, employee_id) company_id, employee_id, job_title
        FROM employee_employment_details
        ORDER BY company_id, employee_id, effective_from DESC, id DESC
      ) ed_latest 
        ON e.company_id = ed_latest.company_id AND e.employee_id = ed_latest.employee_id
      LEFT JOIN (
        SELECT DISTINCT ON (company_id, lead_id) company_id, lead_id, score_breakdown
        FROM lead_scoring_history
        ORDER BY company_id, lead_id, created_at DESC
      ) h ON l.company_id = h.company_id AND l.lead_id = h.lead_id
      WHERE l.company_id = $1 AND l.lead_id = $2
      LIMIT 1
      `,
      [companyId, leadId]
    );

    return result.rows[0] || null;
  },

  // --- Insert lead ---
  async insert(companyId, data) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // Check if phone already exists for this company
      const exists = await client.query(
        `SELECT 1 FROM leads 
         WHERE company_id = $1 AND primary_phone = $2`,
        [companyId, data.primary_phone]
      );

      if (exists.rowCount > 0) {
        await client.query("ROLLBACK");
        return null; // phone exists, do not create lead
      }

      // Increment next_lead_number
      const nextNumRes = await client.query(
        `UPDATE companies
         SET next_lead_number = next_lead_number + 1
         WHERE company_id = $1
         RETURNING next_lead_number`,
        [companyId]
      );

      const lead_id = `LEAD-${String(nextNumRes.rows[0].next_lead_number).padStart(2, "0")}`;

      // Insert into leads
      const leadRes = await client.query(
        `INSERT INTO leads (
          company_id, lead_id, lead_type, name, primary_phone, email, billing_address, shipping_address, latitude, longitude,
          contact_person_name, contact_person_number, contact_person_job
        )
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
         RETURNING *`,
        [
          companyId,
          lead_id,
          data.lead_type,
          data.name,
          data.primary_phone,
          data.email,
          data.billing_address,
          data.shipping_address,
          data.latitude,
          data.longitude,
          data.contact_person_name,
          data.contact_person_number,
          data.contact_person_job
        ]
      );
      const lead = leadRes.rows[0];

      // Insert profile
      const profileRes = await client.query(
        `INSERT INTO leads_profile (
          company_id, lead_id, assigned_to, lead_source, referred_by,
          status, priority, service_requested, notes
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        RETURNING *`,
        [
          companyId,
          lead_id,
          data.assigned_to,
          data.lead_source,
          data.referred_by,
          data.status || "New",
          data.priority || "Medium",
          data.service_requested,
          data.notes || null,
        ]
      );

      await client.query("COMMIT");

      return { ...lead, latest_profile: profileRes.rows[0] };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  // --- Update lead ---
  async update(companyId, leadId, data) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // Update lead core info
      await client.query(
        `UPDATE leads
         SET
           lead_type = COALESCE($1, lead_type),
           name = COALESCE($2, name),
           primary_phone = COALESCE($3, primary_phone),
           email = COALESCE($4, email),
           billing_address = COALESCE($5, billing_address),
           shipping_address = COALESCE($6, shipping_address),
           latitude = COALESCE($7, latitude),
           longitude = COALESCE($8, longitude),
           contact_person_name = COALESCE($9, contact_person_name),
           contact_person_number = COALESCE($10, contact_person_number),
           contact_person_job = COALESCE($11, contact_person_job)
         WHERE company_id = $12 AND lead_id = $13`,
        [
          data.lead_type,
          data.name,
          data.primary_phone,
          data.email,
          data.billing_address,
          data.shipping_address,
          data.latitude,
          data.longitude,
          data.contact_person_name,
          data.contact_person_number,
          data.contact_person_job,
          companyId,
          leadId,
        ]
      );

      // Update lead profile
      const profileRes = await client.query(
        `UPDATE leads_profile
         SET
           assigned_to = COALESCE($1, assigned_to),
           lead_source = COALESCE($2, lead_source),
           referred_by = COALESCE($3, referred_by),
           status = COALESCE($4, status),
           priority = COALESCE($5, priority),
           service_requested = COALESCE($6, service_requested),
           notes = COALESCE($7, notes),
           updated_at = CURRENT_TIMESTAMP
         WHERE company_id = $8 AND lead_id = $9
         RETURNING *`,
        [
          data.assigned_to,
          data.lead_source,
          data.referred_by,
          data.status,
          data.priority,
          data.service_requested,
          data.notes,
          companyId,
          leadId,
        ]
      );

      await client.query("COMMIT");

      return profileRes.rows[0];
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  // --- Delete lead ---
  async remove(companyId, leadId) {
    const result = await pool.query(
      `DELETE FROM leads
       WHERE company_id = $1 AND lead_id = $2
       RETURNING *`,
      [companyId, leadId]
    );
    return result.rows[0];
  }
};
