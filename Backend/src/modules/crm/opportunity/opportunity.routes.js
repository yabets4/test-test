import express from 'express';
import { OpportunityController } from './opportunity.controller.js';


const router = express.Router();


router.get('/', OpportunityController.getAll);
router.get('/info', OpportunityController.info);
router.get('/:id', OpportunityController.getById);
router.post('/', OpportunityController.create);
router.put('/:id', OpportunityController.update);
router.delete('/:id', OpportunityController.delete);

export default router;
