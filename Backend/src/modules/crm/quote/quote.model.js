import pool from "../../../loaders/db.loader.js";

export const QuoteModel = {

  async getInfo(companyId) {
    let rules = [];
    let materials = [];
    let opportunities = [];
    let paymentTerms = [];
    let deliveryTerms = [];
    let products = [];
    let taxSettings = null;

    // 1. Costing Rules (Product Module)
    try {
      const { CostingModel } = await import('../../product/costing/costing.model.js');
      rules = await CostingModel.findRules(companyId, { status: 'Active' });
    } catch (e) { console.warn('Costing module not available'); }

    // 2. Raw Materials (Inventory Module)
    try {
      const { RawMaterialsModel } = await import('../../inventory/raw material/rawMaterial.model.js');
      materials = await RawMaterialsModel.findAll(companyId);
    } catch (e) { console.warn('Inventory module not available'); }

    // 3. Opportunities (CRM Module - Core)
    try {
      const { OpportunityModel } = await import('../opportunity/opportunity.model.js');
      opportunities = await OpportunityModel.findAll(companyId);
    } catch (e) { console.warn('Opportunity module error', e); }

    // 4. Payment/Delivery Terms (CRM Terms Module)
    try {
      const { PaymentTermsModel, DeliveryTermsModel } = await import('../terms/terms.model.js');
      [paymentTerms, deliveryTerms] = await Promise.all([
        PaymentTermsModel.findAll(companyId),
        DeliveryTermsModel.findAll(companyId)
      ]);
    } catch (e) { console.warn('Terms module error', e); }

    // 5. Products (Product Module)
    try {
      const { ProductModel } = await import('../../product/product/product.model.js');
      products = await ProductModel.findAll(companyId);
    } catch (e) { console.warn('Product module not available'); }

    // 6. Tax (Finance Module)
    try {
      const { default: TaxModel } = await import('../../finance/tax/tax.model.js');
      taxSettings = await TaxModel.getSettings(companyId);
    } catch (e) { console.warn('Finance/Tax module not available'); }

    return {
      rules,
      materials: materials.map(m => ({
        id: m.raw_material_id,
        name: m.name,
        cost: m.cost_price,
        uom: m.uom
      })),
      opportunities: opportunities.map(o => ({
        value: o.opportunity_id,
        label: `${o.title} (${o.opportunity_id})`,
        customer_id: o.customer_id,
        lead_id: o.lead_id,
        customer_name: o.customer_name,
        service_requested: o.service_requested,
        items: o.items || []
      })),
      paymentTerms: paymentTerms.map(t => ({
        value: t.term_name,
        label: t.term_name
      })),
      deliveryTerms: deliveryTerms.map(t => ({
        value: t.term_code,
        label: `${t.term_code} - ${t.term_name}`
      })),
      products: products.map(p => ({
        value: p.product_id,
        label: `${p.product_name} - ${p.sku || 'No SKU'}`,
        name: p.product_name,
        price: p.price || 0,
        sku: p.sku
      })),
      taxSettings: taxSettings
    };
  },

  async findAll(companyId) {
    const { rows } = await pool.query(
      `SELECT q.*, 
        COALESCE(cp.name, l.name) as customer_name,
        o.title as opportunity_name 
       FROM quotes q
       LEFT JOIN customer_profiles cp ON q.company_id = cp.company_id AND q.customer_id = cp.customer_id
       LEFT JOIN leads l ON q.company_id = l.company_id AND q.lead_id = l.lead_id
       LEFT JOIN opportunities o ON q.company_id = o.company_id AND q.opportunity_id = o.opportunity_id
       WHERE q.company_id = $1 ORDER BY q.created_at DESC`,
      [companyId]
    );

    return rows;
  },

  /** Get one quote with nested items + attachments */
  async findById(companyId, quoteId) {
    // header
    const { rows: quoteRows } = await pool.query(
      `SELECT q.*, 
        COALESCE(cp.name, l.name) as customer_name,
        o.title as opportunity_name,
        -- Payment Terms Details
        pt.description as payment_terms_description,
        pt.days as payment_days,
        pt.late_fee_percentage,
        pt.grace_period_days,
        pt.dispute_window_days,
        (
          SELECT json_agg(m.* ORDER BY m.milestone_id) 
          FROM payment_term_milestones m 
          WHERE m.payment_term_id = pt.payment_term_id
        ) as payment_milestones,
        -- Delivery Terms Details
        dt.term_name as delivery_terms_name,
        dt.description as delivery_terms_description,
        dt.lead_time_days,
        dt.partial_delivery_allowed,
        dt.min_fill_rate_percentage,
        dt.delay_penalty_percentage,
        dt.claim_window_days
       FROM quotes q
       LEFT JOIN customer_profiles cp ON q.company_id = cp.company_id AND q.customer_id = cp.customer_id
       LEFT JOIN leads l ON q.company_id = l.company_id AND q.lead_id = l.lead_id
       LEFT JOIN opportunities o ON q.company_id = o.company_id AND q.opportunity_id = o.opportunity_id
       LEFT JOIN payment_terms pt ON q.company_id = pt.company_id AND q.payment_terms = pt.term_name
       LEFT JOIN delivery_terms dt ON q.company_id = dt.company_id AND q.delivery_terms = dt.term_code
       WHERE q.company_id = $1 AND q.quote_id = $2 LIMIT 1`,
      [companyId, quoteId]
    );
    if (!quoteRows.length) return null;
    const quote = quoteRows[0];

    // items
    const { rows: itemRows } = await pool.query(
      `SELECT * FROM quote_items WHERE company_id = $1 AND quote_id = $2 ORDER BY id`,
      [companyId, quoteId]
    );

    return { ...quote, items: itemRows };
  },

  /** Create a full quote with items in one transaction */
  async insert(companyId, data) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const nextNumRes = await client.query(
        `UPDATE companies
       SET next_quote_number = next_quote_number + 1
       WHERE company_id = $1
       RETURNING next_quote_number`,
        [companyId]
      );
      if (!nextNumRes.rows[0]) {
        throw new Error(`Company not found: ${companyId}`);
      }

      const nextNum = nextNumRes.rows[0].next_quote_number;
      const quote_id = `QUO-${String(nextNum).padStart(3, '0')}`;

      const { rows: quoteRows } = await client.query(
        `INSERT INTO quotes (
        company_id, lead_id, customer_id, opportunity_id, quote_id, service_inquired,
        discount_percent, tax_rate, expiration_date,
        internal_margin_percent, version, status,
        payment_terms, delivery_terms, warranty_information, legal_terms, coupon_code, coupon_discount_amount,
        estimated_labor_cost, estimated_overhead, estimated_overhead_units, estimated_material_cost, raw_materials_snapshot, estimated_profit_margin, total_amount
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,1,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)
      RETURNING *`,
        [
          companyId,
          data.lead_id || null,
          data.customer_id || (data.lead_id && data.lead_id.startsWith('CUS-') ? data.lead_id : null),
          data.opportunity_id || null,
          quote_id,
          data.service_inquired,
          data.discount_percent || 0,
          data.tax_rate || 15.0,
          data.expiration_date,
          data.internal_margin_percent || 0,
          data.status || 'Draft',
          data.payment_terms,
          data.delivery_terms,
          data.warranty_information || null,
          data.legal_terms || null,
          data.coupon_code || null,
          data.coupon_discount_amount || 0,
          data.estimated_labor_cost || null,
          data.estimated_overhead || null,
          data.estimated_overhead_units || null,
          data.estimated_material_cost || null,
          JSON.stringify(data.raw_materials_snapshot || []),
          data.estimated_profit_margin || null,
          data.total_amount || 0
        ]
      );
      const quote = quoteRows[0];

      const itemsWithIds = [];
      if (Array.isArray(data.items)) {
        for (const item of data.items) {
          const { rows: itemRows } = await client.query(
            `INSERT INTO quote_items (company_id, quote_id, product_id, sku, product_name, quantity, unit_price, description)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
           RETURNING *`,
            [
              companyId,
              quote_id,
              item.product_id || null,
              item.sku || null,
              item.product_name || item.name,
              item.quantity || 1,
              item.unit_price || 0,
              item.description || null,
            ]
          );
          itemsWithIds.push(itemRows[0]);
        }
      }

      await client.query('COMMIT');
      return { ...quote, items: itemsWithIds };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
  ,


  async update(companyId, quoteId, data) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Update the main quote table fields
      const quoteFields = [];
      const quoteValues = [];
      let i = 1;

      // Numeric fields that should convert empty strings to null or 0
      const numericFields = [
        'discount_percent', 'tax_rate', 'internal_margin_percent',
        'estimated_labor_cost',
        'estimated_overhead', 'estimated_overhead_units',
        'estimated_material_cost', 'estimated_profit_margin',
        'total_amount', 'coupon_discount_amount',
        'latitude', 'longitude', 'version'
      ];

      const idFields = ['lead_id', 'customer_id', 'opportunity_id'];

      for (const key in data) {
        if (['items', 'attachments', 'quote_id', 'company_id', 'import_lead_attachments'].includes(key)) continue;
        quoteFields.push(`${key} = $${i++}`);

        if (key === 'raw_materials_snapshot' && typeof data[key] === 'object') {
          quoteValues.push(JSON.stringify(data[key]));
        } else if (numericFields.includes(key) || idFields.includes(key)) {
          // Convert empty strings to null for numeric and ID fields
          const value = data[key];
          quoteValues.push(value === '' || value === null || value === undefined ? null : value);
        } else {
          quoteValues.push(data[key]);
        }
      }

      if (quoteFields.length > 0) {
        quoteValues.push(companyId, quoteId);
        await client.query(
          `UPDATE quotes
           SET ${quoteFields.join(', ')}, updated_at = NOW()
           WHERE company_id = $${i} AND quote_id = $${i + 1}`,
          quoteValues
        );
      }

      // 2. Handle quote items (delete and re-insert)
      if (Array.isArray(data.items)) {
        await client.query(
          `DELETE FROM quote_items WHERE company_id = $1 AND quote_id = $2`,
          [companyId, quoteId]
        );

        for (const item of data.items) {
          await client.query(
            `INSERT INTO quote_items (company_id, quote_id, product_id, sku, product_name, quantity, unit_price, description)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [
              companyId,
              quoteId,
              item.product_id || null,
              item.sku || null,
              item.product_name || item.name,
              item.quantity || 1,
              item.unit_price || item.price || 0,
              item.description || null
            ]
          );
        }
      }

      await client.query('COMMIT');
      return this.findById(companyId, quoteId);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async remove(companyId, quoteId) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query(
        `SELECT * FROM quotes WHERE company_id = $1 AND quote_id = $2`,
        [companyId, quoteId]
      );
      if (!rows.length) {
        await client.query('ROLLBACK');
        return null;
      }
      // all children cascade delete in DB
      await client.query(
        `DELETE FROM quotes WHERE company_id = $1 AND quote_id = $2`,
        [companyId, quoteId]
      );
      await client.query('COMMIT');
      return rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },
}