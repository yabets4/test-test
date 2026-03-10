import pool from '../../../loaders/db.loader.js';
import TransactionManager from '../../finance/transaction.manager.js';
import crypto from 'crypto';
import { PricingService } from '../../product/costing/pricing.service.js';

export const RawMaterialsModel = {
  async findAll(companyId) {
    const result = await pool.query(
      `
      SELECT 
        rm.company_id,
        rm.raw_material_id,
        rm.name,
        rm.category_id,
        rm.uom,
        rm.uom_id,
        rm.minimum_stock,
        rm.reorder_point,
        rm.reorder_quantity,
        rm.supplier_id,
        rm.created_at,
        rm.stock_integrity_status,
        rm.last_consumption_at,
        rm.inventory_notes,
        rmp.description,
        rmp.specifications,
        rmp.image_url,
        rmp.updated_at,
        COALESCE(SUM(rb.quantity_available) FILTER (WHERE rb.status = 'active'), 0) AS current_stock,
        COALESCE(SUM(rb.quantity_available - rb.quantity_reserved) FILTER (WHERE rb.status = 'active'), 0) AS free_stock,
        CASE 
          WHEN SUM(rb.quantity_available) FILTER (WHERE rb.status = 'active') > 0 
          THEN SUM(rb.quantity_available * rb.unit_cost) FILTER (WHERE rb.status = 'active') / SUM(rb.quantity_available) FILTER (WHERE rb.status = 'active')
          ELSE 0 
        END AS avg_cost
      FROM raw_materials rm
      LEFT JOIN raw_materials_profile rmp 
        ON rm.company_id = rmp.company_id AND rm.raw_material_id = rmp.raw_material_id
      LEFT JOIN raw_material_batches rb
        ON rm.company_id = rb.company_id AND rm.raw_material_id = rb.raw_material_id
      WHERE rm.company_id = $1
      GROUP BY 
        rm.company_id, rm.raw_material_id, rm.name, rm.category_id, rm.uom, rm.uom_id, 
        rm.minimum_stock, rm.reorder_point, rm.reorder_quantity, rm.supplier_id, 
        rm.created_at, rm.stock_integrity_status, rm.last_consumption_at, rm.inventory_notes,
        rmp.description, rmp.specifications, rmp.image_url, rmp.updated_at
      ORDER BY rm.created_at DESC
      `,
      [companyId]
    );
    return result.rows;
  },

  async findAllLocation(companyId) {
    // Standard lookup lists
    const [locations, categories, suppliers, uoms] = await Promise.all([
      pool.query(`SELECT id AS location_id, name FROM locations WHERE company_id = $1 ORDER BY name ASC`, [companyId]),
      pool.query(`SELECT category_id, name FROM categories WHERE company_id = $1 ORDER BY name ASC`, [companyId]),
      pool.query(`SELECT supplier_id, name FROM suppliers WHERE company_id = $1 ORDER BY name ASC`, [companyId]),
      pool.query(`SELECT uom_id, name FROM units_of_measure WHERE company_id = $1 ORDER BY name ASC`, [companyId])
    ]);

    return {
      locations: locations.rows,
      categories: categories.rows,
      suppliers: suppliers.rows,
      uoms: uoms.rows
    };
  },

  async findById(companyId, rawMaterialId) {
    const rmResult = await pool.query(
      `
      SELECT 
        rm.*,
        rmp.description, rmp.specifications, rmp.image_url, rmp.updated_at,
        COALESCE(SUM(rb.quantity_available) FILTER (WHERE rb.status = 'active'), 0) AS current_stock,
        COALESCE(SUM(rb.quantity_available - rb.quantity_reserved) FILTER (WHERE rb.status = 'active'), 0) AS free_stock
      FROM raw_materials rm
      LEFT JOIN raw_materials_profile rmp ON rm.company_id = rmp.company_id AND rm.raw_material_id = rmp.raw_material_id
      LEFT JOIN raw_material_batches rb ON rm.company_id = rb.company_id AND rm.raw_material_id = rb.raw_material_id
      WHERE rm.company_id = $1 AND rm.raw_material_id = $2
      GROUP BY 
        rm.company_id, rm.raw_material_id, rm.name, rm.category_id, rm.uom_id, rm.uom,
        rm.minimum_stock, rm.reorder_point, rm.reorder_quantity, rm.supplier_id,
        rm.last_consumption_at, rm.inventory_notes, rm.stock_integrity_status, rm.created_at,
        rmp.description, rmp.specifications, rmp.image_url, rmp.updated_at
      `,
      [companyId, rawMaterialId]
    );

    const rawMaterial = rmResult.rows[0];
    if (!rawMaterial) return null;

    // Fetch variants
    const variantResult = await pool.query(
      `SELECT * FROM raw_material_variants 
       WHERE company_id = $1 AND raw_material_id = $2 
       ORDER BY created_at ASC`,
      [companyId, rawMaterialId]
    );
    rawMaterial.variants = variantResult.rows;

    // Fetch batches
    const batchResult = await pool.query(
      `SELECT * FROM raw_material_batches 
       WHERE company_id = $1 AND raw_material_id = $2 
       ORDER BY received_date DESC`,
      [companyId, rawMaterialId]
    );
    rawMaterial.batches = batchResult.rows;

    // Fetch movements
    const mvResult = await pool.query(
      `SELECT * FROM raw_material_movements 
       WHERE company_id = $1 AND raw_material_id = $2 
       ORDER BY movement_date DESC, created_at DESC`,
      [companyId, rawMaterialId]
    );
    rawMaterial.movements = mvResult.rows;

    return rawMaterial;
  },

  async insert(companyId, data) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const raw_material_id = `RM-${crypto.randomUUID()}`;

      const rmRes = await client.query(
        `INSERT INTO raw_materials (
          company_id, raw_material_id, name, category_id, uom_id, uom,
          minimum_stock, reorder_point, reorder_quantity, supplier_id
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
        RETURNING *`,
        [
          companyId, raw_material_id, data.name, data.category_id,
          data.uom_id || null, data.uom || null,
          data.minimum_stock || 0, data.reorder_point || 0, data.reorder_quantity || 0,
          data.supplier_id || null
        ]
      );

      await client.query(
        `INSERT INTO raw_materials_profile (company_id, raw_material_id, description, specifications, image_url)
         VALUES ($1,$2,$3,$4,$5)`,
        [companyId, raw_material_id, data.description || null, data.specifications || null, data.image_url || null]
      );

      await client.query("COMMIT");
      return rmRes.rows[0];
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  async update(companyId, rawMaterialId, data) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const rmRes = await client.query(
        `UPDATE raw_materials SET
          name = $1, category_id = $2, uom_id = $3, uom = $4,
          minimum_stock = $5, reorder_point = $6, reorder_quantity = $7, supplier_id = $8
        WHERE company_id = $9 AND raw_material_id = $10 RETURNING *`,
        [
          data.name, data.category_id, data.uom_id || null, data.uom || null,
          data.minimum_stock || 0, data.reorder_point || 0, data.reorder_quantity || 0,
          data.supplier_id || null, companyId, rawMaterialId
        ]
      );

      await client.query(
        `UPDATE raw_materials_profile SET
          description = $1, specifications = $2, image_url = $3, updated_at = NOW()
        WHERE company_id = $4 AND raw_material_id = $5`,
        [data.description || null, data.specifications || null, data.image_url || null, companyId, rawMaterialId]
      );

      await client.query("COMMIT");
      return rmRes.rows[0];
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  async delete(companyId, rawMaterialId) {
    const res = await pool.query(
      `DELETE FROM raw_materials WHERE company_id = $1 AND raw_material_id = $2`,
      [companyId, rawMaterialId]
    );
    return res.rowCount > 0;
  },

  // ======= BATCH MANAGEMENT =======

  async receiveBatch(companyId, materialId, data, user) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // 1. Get next batch number
      const batch_id = `RMB-${crypto.randomUUID()}`;

      // 2. Insert Batch
      const batchRes = await client.query(
        `INSERT INTO raw_material_batches (
          company_id, batch_id, raw_material_id, variant_id, supplier_id, location_id,
          quantity_received, quantity_available, unit_cost, received_date, expiry_date, lot_number, notes
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
        RETURNING *`,
        [
          companyId, batch_id, materialId, data.variant_id || null, data.supplier_id || null, data.location_id || null,
          data.quantity, data.quantity, data.unit_cost, data.received_date || new Date(),
          data.expiry_date || null, data.lot_number || null, data.notes || null
        ]
      );

      // 3. Create Movement Record (Trigger will adjust batch qty)
      await client.query(
        `INSERT INTO raw_material_movements (
          company_id, raw_material_id, batch_id, movement_type, quantity, 
          movement_date, responsible_person, notes
        ) VALUES ($1,$2,$3,'Inbound',$4,$5,$6,$7)`,
        [companyId, materialId, batch_id, data.quantity, data.received_date || new Date(), user, data.notes]
      );

      // 4. Finance Posting (TransactionManager)
      const eventType = data.payment_type === 'cash' ? 'RM_BATCH_RECEIVE_CASH' : 'RM_BATCH_RECEIVE';

      await TransactionManager.handleEvent(companyId, eventType, {
        batch_id: batch_id,
        material_id: materialId,
        quantity: data.quantity,
        total_value: data.quantity * data.unit_cost,
        date: data.received_date || new Date()
      }, user, client);

      await client.query("COMMIT");

      // Upgrade 5: Trigger Auto-repricing Check (Async)
      PricingService.handleCostChange(companyId, materialId, data.unit_cost).catch(e => console.error("Auto-repricing failed:", e));

      return batchRes.rows[0];
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  async updateBatchStatus(companyId, batchId, status) {
    const res = await pool.query(
      `UPDATE raw_material_batches SET status = $1 WHERE company_id = $2 AND batch_id = $3 RETURNING *`,
      [status, companyId, batchId]
    );
    return res.rows[0];
  },

  // ======= VARIANT MANAGEMENT =======

  async getVariants(companyId, rawMaterialId) {
    const result = await pool.query(
      `SELECT * FROM raw_material_variants 
       WHERE company_id = $1 AND raw_material_id = $2 
       ORDER BY name ASC`,
      [companyId, rawMaterialId]
    );
    return result.rows;
  },

  async insertVariant(companyId, rawMaterialId, data) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const variant_id = `RMV-${crypto.randomUUID()}`;

      const res = await client.query(
        `INSERT INTO raw_material_variants (
          company_id, variant_id, raw_material_id, name, thickness, grade, color, density, width, height, notes
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
        [
          companyId, variant_id, rawMaterialId, data.name,
          data.thickness || null, data.grade || null, data.color || null,
          data.density || null, data.width || null, data.height || null, data.notes || null
        ]
      );

      await client.query("COMMIT");
      return res.rows[0];
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  async updateVariant(companyId, variantId, data) {
    const res = await pool.query(
      `UPDATE raw_material_variants SET
        name = $1, thickness = $2, grade = $3, color = $4, density = $5, width = $6, height = $7, notes = $8
      WHERE company_id = $9 AND variant_id = $10 RETURNING *`,
      [
        data.name, data.thickness || null, data.grade || null, data.color || null,
        data.density || null, data.width || null, data.height || null, data.notes || null,
        companyId, variantId
      ]
    );
    return res.rows[0];
  },

  async deleteVariant(companyId, variantId) {
    const res = await pool.query(
      `DELETE FROM raw_material_variants WHERE company_id = $1 AND variant_id = $2`,
      [companyId, variantId]
    );
    return res.rowCount > 0;
  }
};
