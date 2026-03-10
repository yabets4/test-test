import pool from '../../loaders/db.loader.js';

export const getProducts = async (companyId, { category, search, page = 1, limit = 20 }) => {
  const offset = (page - 1) * limit;
  let query = `
    SELECT 
      p.*,
      pp.image_url,
      pp.media
    FROM products p
    LEFT JOIN product_profile pp ON p.product_id = pp.product_id AND p.company_id = pp.company_id
    WHERE p.company_id = $1 AND p.status = 'Active'
  `;
  const params = [companyId];
  let paramIndex = 2;

  if (category) {
    query += ` AND (p.category_id = $${paramIndex} OR p.category = $${paramIndex})`;
    params.push(category);
    paramIndex++;
  }

  if (search) {
    query += ` AND (p.product_name ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`;
    params.push(`%${search}%`);
    paramIndex++;
  }

  query += ` ORDER BY p.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  params.push(limit, offset);

  const result = await pool.query(query, params);
  return result.rows;
};

export const getProductById = async (companyId, productId) => {
  const query = `
    SELECT 
      p.*,
      pp.image_url,
      pp.media,
      pp.specifications,
      pp.description as long_description,
      (
        SELECT json_agg(json_build_object(
          'design_id', d.design_id,
          'design_name', d.design_name,
          'image_url', d.image_url,
          'image_urls', d.image_urls
        ))
        FROM designs d
        WHERE d.company_id = p.company_id AND d.product_id = p.product_id
      ) as designs
    FROM products p
    LEFT JOIN product_profile pp ON p.product_id = pp.product_id AND p.company_id = pp.company_id
    WHERE p.company_id = $1 AND p.product_id = $2
  `;
  const result = await pool.query(query, [companyId, productId]);
  return result.rows[0];
};

export const getCompanyInfo = async (companyId) => {
  const query = `
      SELECT company_name, company_logo 
      FROM company_profiles 
      WHERE company_id = $1
      ORDER BY id DESC
      LIMIT 1
    `;
  const result = await pool.query(query, [companyId]);
  return result.rows[0];
};

export const getProfile = async (companyId, customerId) => {
  const query = `
      SELECT name, email, phone as primary_phone, shipping_address as address, customer_type
      FROM customer_profiles
      WHERE company_id = $1 AND customer_id = $2
    `;
  const result = await pool.query(query, [companyId, customerId]);
  return result.rows[0];
};

import { LeadsModel } from "../crm/lead/lead.model.js";

export const createQuoteRequest = async (companyId, customerId, data) => {
  // 1. Get customer info from profile
  const profile = await getProfile(companyId, customerId);
  if (!profile) throw new Error("Customer profile not found");

  // 2. Prepare data for LeadsModel
  const leadData = {
    lead_type: profile.customer_type || 'Individual',
    name: profile.name,
    primary_phone: profile.primary_phone,
    email: profile.email || '',
    address: profile.address || '',
    billing_address: profile.address || '', // Added as model expects it
    shipping_address: profile.address || '', // Added as model expects it
    lead_source: 'Customer Portal',
    service_requested: data.service_requested,
    notes: data.notes,
    status: 'New',
    priority: 'Medium',
    assigned_to: 'LED-000' // Default or system id? Model needs it.
  };

  // 3. Create lead via LeadsModel
  return await LeadsModel.insert(companyId, leadData);
};

export default {
  getProducts,
  getProductById,
  getCompanyInfo,
  getProfile,
  createQuoteRequest
};
