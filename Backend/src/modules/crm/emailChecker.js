import pool from '../../loaders/db.loader.js';

// Check whether an email exists in customers or leads for a company, optionally excluding a specific ID
export async function isEmailRegistered(companyId, email, excludeId = null) {
  if (!companyId) throw new Error('companyId is required');
  if (!email) return { exists: false };

  // Check customer profiles (case-insensitive)
  // If excludeId is a CUS-ID, skip this customer
  const custRes = await pool.query(
    `SELECT customer_id FROM customer_profiles 
     WHERE company_id = $1 AND lower(email) = lower($2) 
     AND ($3::text IS NULL OR customer_id != $3)
     LIMIT 1`,
    [companyId, email, excludeId]
  );
  if (custRes.rows && custRes.rows.length > 0) {
    return { exists: true, where: 'customer', id: custRes.rows[0].customer_id };
  }

  // Check leads (case-insensitive)
  // If excludeId is a LEAD-ID, skip this lead
  // If excludeId is a CUS-ID, skip any lead belonging to this customer
  const leadRes = await pool.query(
    `SELECT lead_id FROM leads 
     WHERE company_id = $1 AND lower(email) = lower($2) 
     AND ($3::text IS NULL OR (lead_id != $3 AND (customer_id IS NULL OR customer_id != $3)))
     LIMIT 1`,
    [companyId, email, excludeId]
  );
  if (leadRes.rows && leadRes.rows.length > 0) {
    return { exists: true, where: 'lead', id: leadRes.rows[0].lead_id };
  }

  return { exists: false };
}

export async function ensureEmailNotRegistered(companyId, email, excludeId = null) {
  const res = await isEmailRegistered(companyId, email, excludeId);
  if (res.exists) {
    const err = new Error(`Email already registered in ${res.where}`);
    err.code = 'ALREADY_EXISTS';
    err.existingId = res.id;
    throw err;
  }
  return true;
}
