import pool from '../../loaders/db.loader.js';

export const InventoryService = {
    // Cross-module integration methods
    async verifyGRNLine(companyId, grnId, itemId) {
        // If the table doesn't exist yet in the schema, this will fail safely.
        // In a full implementation, this calls the relevant Inventory Model.
        const res = await pool.query(
            `SELECT * FROM goods_received_lines WHERE company_id = $1 AND grn_id = $2 AND item_id = $3 LIMIT 1`,
            [companyId, grnId, itemId]
        );
        return res.rows[0] || null;
    }
};

export default InventoryService;
