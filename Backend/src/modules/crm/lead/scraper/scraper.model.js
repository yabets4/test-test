import pool from '../../../../loaders/db.loader.js';

export async function createScrape(companyId, { url, content, ai_summary, emails, phones }) {
  const query = `
    INSERT INTO scraped_data (company_id, url, content, ai_summary, emails, phones)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *;
  `;
  const values = [companyId, url, content, ai_summary, emails, phones];
  const { rows } = await pool.query(query, values);
  return rows[0];
}

export async function getScrapes(companyId) {
  const { rows } = await pool.query(
    "SELECT * FROM scraped_data WHERE company_id = $1 ORDER BY created_at DESC",
    [companyId]
  );
  return rows;
}

export async function getScrapeById(companyId, id) {
  const { rows } = await pool.query(
    "SELECT * FROM scraped_data WHERE company_id = $1 AND id = $2",
    [companyId, id]
  );
  return rows[0];
}

export async function updateScrape(companyId, id, { url, content, ai_summary, emails, phones }) {
  const query = `
    UPDATE scraped_data
    SET url = $1, content = $2, ai_summary = $3, emails = $4, phones = $5, updated_at = NOW()
    WHERE company_id = $6 AND id = $7
    RETURNING *;
  `;
  const values = [url, content, ai_summary, emails, phones, companyId, id];
  const { rows } = await pool.query(query, values);
  return rows[0];
}

export async function deleteScrape(companyId, id) {
  const { rows } = await pool.query(
    "DELETE FROM scraped_data WHERE company_id = $1 AND id = $2 RETURNING *",
    [companyId, id]
  );
  return rows[0];
}
