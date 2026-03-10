import express from 'express';
import * as items from '../controllers/itemsController.js';

const router = express.Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));

router.get('/items', items.getAll);
router.post('/items', items.create);
router.get('/items/:id', items.getById);
router.put('/items/:id', items.update);
router.delete('/items/:id', items.remove);

export default router;
