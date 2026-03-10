import MappingModel from './mapping.model.js';
import pool from '../../../loaders/db.loader.js';
import { ok, created, notFound, internal } from '../../../utils/apiResponse.js';

export async function getMappings(req, res) {
    try {
        const { companyID } = req.auth;
        const resDb = await pool.query(`SELECT * FROM journal_mappings WHERE company_id = $1 ORDER BY event_type`, [companyID]);
        return ok(res, resDb.rows);
    } catch (err) {
        console.error('[MappingController] getMappings error:', err);
        return internal(res, err.message || 'Error fetching mappings');
    }
}

export async function createMapping(req, res) {
    try {
        const { companyID } = req.auth;
        const payload = { ...req.body };
        const row = await MappingModel.insert(companyID, payload);
        return created(res, row);
    } catch (err) {
        console.error('[MappingController] createMapping error:', err);
        return internal(res, err.message || 'Error creating mapping');
    }
}

export async function removeMapping(req, res) {
    try {
        const { companyID } = req.auth;
        const { eventType } = req.params;
        await pool.query(`DELETE FROM journal_mappings WHERE company_id = $1 AND event_type = $2`, [companyID, eventType]);
        return ok(res, { message: 'Mapping deleted' });
    } catch (err) {
        console.error('[MappingController] removeMapping error:', err);
        return internal(res, err.message || 'Error deleting mapping');
    }
}

export default {
    getMappings,
    createMapping,
    removeMapping,
};
