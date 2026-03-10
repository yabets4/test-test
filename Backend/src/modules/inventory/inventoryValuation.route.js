import { Router } from 'express';
import { InventoryValuationModel } from './inventoryValuation.model.js';

const router = Router();

// GET /api/inventory/valuation/live
router.get('/live', async (req, res) => {
    try {
        const companyId = req.user.company_id;
        const valuation = await InventoryValuationModel.calculateLiveValuation(companyId);
        res.json(valuation);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/inventory/valuation/snapshot
router.post('/snapshot', async (req, res) => {
    try {
        const companyId = req.user.company_id;

        // 1. Calculate live valuation
        const live = await InventoryValuationModel.calculateLiveValuation(companyId);

        // 2. Persist to snapshot table
        const snapshot = await InventoryValuationModel.saveSnapshot(companyId, live);

        res.json({ message: 'Valuation snapshot saved', snapshot });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/inventory/valuation/history
router.get('/history', async (req, res) => {
    try {
        const companyId = req.user.company_id;
        const limit = req.query.limit || 30;
        const history = await InventoryValuationModel.getHistory(companyId, limit);
        res.json(history);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
