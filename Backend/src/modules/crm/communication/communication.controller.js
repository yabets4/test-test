import { CommunicationModel } from './communication.model.js';

export const createCommunication = async (req, res, next) => {
    try {
        const { companyID } = req.auth;
        const { entity_type, entity_id, type, summary, details } = req.body;

        if (!entity_type || !entity_id || !summary) {
            return res.status(400).json({ error: 'entity_type, entity_id, and summary are required.' });
        }

        const communication = await CommunicationModel.create({
            company_id: companyID,
            entity_type,
            entity_id,
            type: type || 'Note',
            summary,
            details: details || null,
            created_by: req.auth.userId || null
        });
        res.status(201).json(communication);
    } catch (error) {
        next(error);
    }
};

export const getCommunicationsByEntity = async (req, res, next) => {
    try {
        const { companyID } = req.auth;
        const { entityType, entityId } = req.params;
        const communications = await CommunicationModel.findByEntity(companyID, entityType, entityId);
        res.status(200).json(communications);
    } catch (error) {
        next(error);
    }
};

export const getAllCommunications = async (req, res, next) => {
    try {
        const { companyID } = req.auth;
        const limit = parseInt(req.query.limit) || 50;
        const communications = await CommunicationModel.findAll(companyID, limit);
        res.status(200).json(communications);
    } catch (error) {
        next(error);
    }
};

export const deleteCommunication = async (req, res, next) => {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const deleted = await CommunicationModel.delete(companyID, id);
        if (!deleted) {
            return res.status(404).json({ error: 'Communication not found.' });
        }
        res.status(200).json({ message: 'Communication deleted successfully', deleted });
    } catch (error) {
        next(error);
    }
};
