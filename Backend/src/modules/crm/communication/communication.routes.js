import express from 'express';
import * as CommController from './communication.controller.js';

const router = express.Router();

// GET all communications for this company (global log)
router.get('/', CommController.getAllCommunications);

// GET communications for a specific entity (Lead, Customer, Opportunity, Quote)
router.get('/:entityType/:entityId', CommController.getCommunicationsByEntity);

// POST a new communication entry
router.post('/', CommController.createCommunication);

// DELETE a communication entry
router.delete('/:id', CommController.deleteCommunication);

export default router;
