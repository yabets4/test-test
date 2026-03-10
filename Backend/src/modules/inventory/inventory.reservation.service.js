import pool from '../../../loaders/db.loader.js';
import { RawMaterialMovementModel } from './rawMaterialMovement/rawMaterialMovement.model.js';

/**
 * Service to manage inventory reservations for production projects.
 * Supports: Reserve (FIFO), Release, and Simulation (ATP checks).
 */
export const InventoryReservationService = {
    /**
     * Reserves materials for a project using FIFO across batches.
     */
    async reserve(companyId, projectId, bomComponents = [], projectQuantity = 1, client = pool) {
        for (const comp of bomComponents) {
            if (!comp.raw_material_id) continue;
            const required = parseFloat(comp.quantity || 1) * parseFloat(projectQuantity || 1);

            // FIFO pick active batches with free stock
            const batchQuery = `
                SELECT batch_id, (quantity_available - quantity_reserved) as free_stock
                FROM raw_material_batches
                WHERE company_id = $1 AND raw_material_id = $2
                  AND status = 'active' AND (quantity_available - quantity_reserved) > 0
                ORDER BY received_date ASC, created_at ASC
                FOR UPDATE
            `;
            const { rows: batches } = await client.query(batchQuery, [companyId, comp.raw_material_id]);

            let remaining = required;
            for (const batch of batches) {
                if (remaining <= 0) break;
                const reserveAmount = Math.min(parseFloat(batch.free_stock), remaining);

                // 1. Log movement (which updates batch quantity_reserved)
                await RawMaterialMovementModel.create(companyId, {
                    rawMaterialId: comp.raw_material_id,
                    batchId: batch.batch_id,
                    movementType: 'Reserve',
                    quantity: reserveAmount,
                    notes: `Reserved for Project ${projectId}`
                }, null, client);

                // 2. Insert into reservation ledger
                await client.query(
                    `INSERT INTO product_material_reservations (company_id, raw_material_id, batch_id, reference_type, reference_id, quantity)
                     VALUES ($1, $2, $3, 'PROJECT', $4, $5)`,
                    [companyId, comp.raw_material_id, batch.batch_id, projectId, reserveAmount]
                );

                remaining -= reserveAmount;
            }

            if (remaining > 0) {
                throw new Error(`Insufficient stock for material ${comp.raw_material_id} (${comp.name}) to satisfy project ${projectId}. Missing: ${remaining}`);
            }
        }
    },

    /**
     * Releases fixed reservations back to available stock.
     */
    async release(companyId, projectId, client = pool) {
        const { rows: reservations } = await client.query(
            `SELECT * FROM product_material_reservations 
             WHERE company_id = $1 AND reference_id = $2 AND status = 'Active'`,
            [companyId, projectId]
        );

        for (const res of reservations) {
            await RawMaterialMovementModel.create(companyId, {
                rawMaterialId: res.raw_material_id,
                batchId: res.batch_id,
                movementType: 'Release',
                quantity: res.quantity,
                notes: `Released from Project ${projectId}`
            }, null, client);
        }

        await client.query(
            `UPDATE product_material_reservations SET status = 'Released', released_at = NOW() 
             WHERE company_id = $1 AND reference_id = $2 AND status = 'Active'`,
            [companyId, projectId]
        );
    },

    /**
     * Simulates stock availability before a project is approved.
     */
    async simulate(companyId, bomComponents = [], projectQuantity = 1) {
        const shortfalls = [];
        for (const comp of bomComponents) {
            if (!comp.raw_material_id) continue;
            const required = parseFloat(comp.quantity || 1) * parseFloat(projectQuantity || 1);

            const { rows } = await pool.query(
                `SELECT COALESCE(SUM(quantity_available - quantity_reserved) FILTER (WHERE status = 'active'), 0) AS atp
                 FROM raw_material_batches
                 WHERE company_id = $1 AND raw_material_id = $2`,
                [companyId, comp.raw_material_id]
            );

            const atp = parseFloat(rows[0]?.atp || 0);
            if (atp < required) {
                shortfalls.push({
                    raw_material_id: comp.raw_material_id,
                    name: comp.name,
                    required,
                    atp,
                    deficit: required - atp
                });
            }
        }
        return { feasible: shortfalls.length === 0, shortfalls };
    }
};
