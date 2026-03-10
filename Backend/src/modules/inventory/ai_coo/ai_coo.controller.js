import { AiCooModel } from './ai_coo.model.js';
import { AiCooStrategyGenerator } from './generators/ai_coo_strategy.generator.js';
import pool from '../../../loaders/db.loader.js';

export const getDashboardStats = async (req, res) => {
    try {
        const stats = await AiCooModel.getDashboardStats(req.user.company_id);
        res.json(stats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getRecommendations = async (req, res) => {
    try {
        const recommendations = await AiCooModel.getRecommendations(req.user.company_id);
        res.json(recommendations);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

import { v4 as uuidv4 } from 'uuid';

export const refreshCooRecommendations = async (req, res) => {
    const client = await pool.connect();
    try {
        const companyId = req.user.company_id;
        const batchId = uuidv4();

        // 1. Generate live recommendations (AI call outside trans to avoid long-running locks)
        const recommendations = await AiCooStrategyGenerator.generateStrategicRecommendations(companyId);

        // 2. Atomic swap
        await client.query('BEGIN');

        // Insert new ones with batchId
        for (const rec of recommendations) {
            await client.query(`
                INSERT INTO ai_coo_recommendations (
                    company_id, category, priority, title, description, 
                    action_type, impact_financial, batch_id
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            `, [
                companyId, rec.category, rec.priority, rec.title,
                rec.description, rec.action_type, rec.impact_financial || 0,
                batchId
            ]);
        }

        // Delete old unresolved ones that are NOT part of this current batch
        await client.query(`
            DELETE FROM ai_coo_recommendations 
            WHERE company_id = $1 AND is_resolved = FALSE AND (batch_id IS NULL OR batch_id != $2)
        `, [companyId, batchId]);

        await client.query('COMMIT');
        res.json({ message: 'AI Scan complete', count: recommendations.length });

    } catch (err) {
        if (client) await client.query('ROLLBACK');
        res.status(500).json({ error: err.message });
    } finally {
        client.release();
    }
};

export const resolveRecommendation = async (req, res) => {
    try {
        const resolved = await AiCooModel.resolveRecommendation(req.user.company_id, req.params.id);
        res.json(resolved);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
