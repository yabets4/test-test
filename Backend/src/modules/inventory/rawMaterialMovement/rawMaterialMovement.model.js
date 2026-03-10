import pool from '../../../loaders/db.loader.js';
import TransactionManager from '../../finance/transaction.manager.js';

export const RawMaterialMovementModel = {
  async findAll(companyId) {
    const result = await pool.query(
      `SELECT * FROM raw_material_movements 
       WHERE company_id = $1 
       ORDER BY movement_date DESC, created_at DESC`,
      [companyId]
    );
    return result.rows;
  },

  async findById(companyId, movementId) {
    const result = await pool.query(
      `SELECT * FROM raw_material_movements 
       WHERE company_id = $1 AND movement_id = $2`,
      [companyId, movementId]
    );
    return result.rows[0];
  },

  async findByRawMaterialId(companyId, rawMaterialId) {
    const result = await pool.query(
      `SELECT * FROM raw_material_movements 
       WHERE company_id = $1 AND raw_material_id = $2 
       ORDER BY movement_date DESC, created_at DESC`,
      [companyId, rawMaterialId]
    );
    return result.rows;
  },

  async getLookupData(companyId) {
    const [rawMaterials, suppliers, locations] = await Promise.all([
      pool.query(`SELECT raw_material_id, name FROM raw_materials WHERE company_id = $1 ORDER BY name ASC`, [companyId]),
      pool.query(`SELECT supplier_id, name FROM suppliers WHERE company_id = $1 ORDER BY name ASC`, [companyId]),
      pool.query(`SELECT id, name FROM locations WHERE company_id = $1 ORDER BY name ASC`, [companyId])
    ]);

    return {
      rawMaterials: rawMaterials.rows,
      suppliers: suppliers.rows,
      locations: locations.rows
    };
  },

  async create(companyId, data, user) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const {
        rawMaterialId,
        movementType,
        quantity,
        movementDate,
        batchId: requestedBatchId, // Optional override
        responsiblePerson,
        notes
      } = data;

      // --- NEW STATE MACHINE ACTIONS ---
      if (movementType === 'Reserve') {
        const batchId = requestedBatchId;
        if (!batchId) throw new Error("Batch ID is required for Reserve.");
        await client.query(
          `UPDATE raw_material_batches SET quantity_reserved = quantity_reserved + $1 
           WHERE company_id = $2 AND batch_id = $3`,
          [quantity, companyId, batchId]
        );
      }
      else if (movementType === 'Issue') {
        const batchId = requestedBatchId;
        if (!batchId) throw new Error("Batch ID is required for Issue.");
        await client.query(
          `UPDATE raw_material_batches 
           SET quantity_reserved = quantity_reserved - $1, quantity_issued = quantity_issued + $1
           WHERE company_id = $2 AND batch_id = $3`,
          [quantity, companyId, batchId]
        );
      }
      else if (movementType === 'Release') {
        const batchId = requestedBatchId;
        if (!batchId) throw new Error("Batch ID is required for Release.");
        await client.query(
          `UPDATE raw_material_batches SET quantity_reserved = quantity_reserved - $1 
           WHERE company_id = $2 AND batch_id = $3`,
          [quantity, companyId, batchId]
        );
      }
      // ACTION: Outbound / Consume (FIFO Consumption)
      else if (movementType === 'Outbound' || movementType === 'Consume' || (movementType === 'Adjustment' && data.adjustmentType === 'Decrease')) {
        // 1. Lock ALL candidate rows for the RM atomically
        const batchQuery = `
          SELECT batch_id, quantity_available, quantity_issued, unit_cost
          FROM raw_material_batches
          WHERE company_id = $1 AND raw_material_id = $2
            AND status = 'active' AND quantity_available > 0
          ${requestedBatchId ? 'AND batch_id = $3' : ''}
          ORDER BY received_date ASC, created_at ASC
          FOR UPDATE
        `;
        const params = requestedBatchId ? [companyId, rawMaterialId, requestedBatchId] : [companyId, rawMaterialId];
        const { rows: candidateBatches } = await client.query(batchQuery, params);

        let remainingToDeduct = parseFloat(quantity);
        const totalAvailable = candidateBatches.reduce((acc, b) => acc + parseFloat(b.quantity_available), 0);

        if (totalAvailable < remainingToDeduct) {
          throw new Error(`Insufficient total stock: requested ${remainingToDeduct}, only ${totalAvailable} available.`);
        }

        // 2. Deduct FIFO
        for (const batch of candidateBatches) {
          if (remainingToDeduct <= 0) break;

          const avail = parseFloat(batch.quantity_available);
          const deduct = Math.min(avail, remainingToDeduct);
          const issued = parseFloat(batch.quantity_issued || 0);
          const issuedDeduct = Math.min(issued, deduct); // Deduct from issued first if possible
          const batchCost = parseFloat(batch.unit_cost);

          // Update batch table directly (replacing trigger dependency if possible, or complementing)
          await client.query(
            `UPDATE raw_material_batches 
             SET quantity_available = quantity_available - $1,
                 quantity_issued = quantity_issued - $2
             WHERE company_id = $3 AND batch_id = $4`,
            [deduct, issuedDeduct, companyId, batch.batch_id]
          );

          // Insert specific movement for this batch
          const mvRes = await client.query(
            `INSERT INTO raw_material_movements (
              company_id, raw_material_id, batch_id, movement_type, quantity, movement_date,
              movement_unit_cost, adjustment_type, adjustment_reason, notes, responsible_person
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
            RETURNING *`,
            [
              companyId, rawMaterialId, batch.batch_id, movementType, deduct, movementDate || new Date(),
              batchCost, data.adjustmentType || null, data.adjustmentReason || null, notes || null, responsiblePerson || null
            ]
          );

          totalCOGS += (deduct * batchCost);
          remainingToDeduct -= deduct;
          createdMovements.push(mvRes.rows[0]);
        }

        // 3. Finance Posting (Consumption)
        if ((movementType === 'Outbound' || movementType === 'Consume') && totalCOGS > 0) {
          await TransactionManager.handleEvent(companyId, 'RM_CONSUMPTION', {
            movement_id: createdMovements[0].movement_id,
            amount: totalCOGS,
            material_id: rawMaterialId,
            date: movementDate
          }, user, client);
        }

      } else {
        // ACTION: Inbound or Increase (Must have batch_id)
        if (!requestedBatchId) throw new Error("Batch ID is required for Inbound or Adjustment Increase movements.");

        const mvRes = await client.query(
          `INSERT INTO raw_material_movements (
            company_id, raw_material_id, batch_id, movement_type, quantity, movement_date,
            adjustment_type, adjustment_reason, notes, responsible_person
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
          RETURNING *`,
          [
            companyId, rawMaterialId, requestedBatchId, movementType, quantity, movementDate || new Date(),
            data.adjustmentType || null, data.adjustmentReason || null, notes || null, responsiblePerson || null
          ]
        );
        createdMovements.push(mvRes.rows[0]);

        // Update batch available
        await client.query(
          `UPDATE raw_material_batches SET quantity_available = quantity_available + $1 WHERE company_id = $2 AND batch_id = $3`,
          [quantity, companyId, requestedBatchId]
        );
      }

      // If we did a Reserve/Issue/Release but didn't push to createdMovements yet:
      if (['Reserve', 'Issue', 'Release'].includes(movementType) && createdMovements.length === 0) {
        const mvRes = await client.query(
          `INSERT INTO raw_material_movements (
              company_id, raw_material_id, batch_id, movement_type, quantity, movement_date,
              notes, responsible_person
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *`,
          [companyId, rawMaterialId, requestedBatchId, movementType, quantity, movementDate || new Date(), notes || null, responsiblePerson || null]
        );
        createdMovements.push(mvRes.rows[0]);
      }

      await client.query('COMMIT');
      return createdMovements.length > 1 ? createdMovements : createdMovements[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async delete(companyId, movementId, user) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const mvRes = await client.query(
        `SELECT * FROM raw_material_movements WHERE company_id = $1 AND movement_id = $2`,
        [companyId, movementId]
      );
      const movement = mvRes.rows[0];
      if (!movement) throw new Error("Movement not found");

      // Lock batch
      await client.query(
        `SELECT quantity_available FROM raw_material_batches 
         WHERE company_id = $1 AND batch_id = $2 FOR UPDATE`,
        [companyId, movement.batch_id]
      );

      // Reverse in movement table (trigger will revert batch quantity)
      const deleted = await client.query(
        `DELETE FROM raw_material_movements 
         WHERE company_id = $1 AND movement_id = $2
         RETURNING *`,
        [companyId, movementId]
      );

      // Finance Reversal
      if (movement.movement_type === 'Outbound') {
        // Find journal ref if any, or use RM_CONSUMPTION_REVERSAL logic
        try {
          await TransactionManager.reverseTransaction(companyId, 'INVENTORY', movementId, 'Movement deleted', user, client);
        } catch (e) {
          console.warn("Finance reversal failed (maybe no journal existed?):", e.message);
        }
      }

      await client.query('COMMIT');
      return deleted.rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
};
