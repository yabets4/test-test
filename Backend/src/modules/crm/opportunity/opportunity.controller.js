import { OpportunityService } from './opportunity.service.js';
import { createOpportunitySchema, updateOpportunitySchema } from './opportunity.validation.js';

export const OpportunityController = {
    async getAll(req, res) {
        try {
            const { companyID } = req.auth;
            const opportunities = await OpportunityService.getAllOpportunities(companyID);
            res.json(opportunities);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error fetching opportunities' });
        }
    },

    async getById(req, res) {
        try {
            const { companyID } = req.auth;
            const opportunity = await OpportunityService.getOpportunityById(companyID, req.params.id);
            if (!opportunity) return res.status(404).json({ message: 'Opportunity not found' });
            res.json(opportunity);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error fetching opportunity' });
        }
    },

    async create(req, res) {
        try {
            const { companyID } = req.auth;
            const { error, value } = createOpportunitySchema.validate(req.body);
            if (error) return res.status(400).json({ message: error.details[0].message });

            const opportunity = await OpportunityService.createOpportunity(companyID, value);
            res.status(201).json(opportunity);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error creating opportunity' });
        }
    },

    async update(req, res) {
        try {
            const { companyID } = req.auth;
            const { error, value } = updateOpportunitySchema.validate(req.body);
            if (error) return res.status(400).json({ message: error.details[0].message });

            const opportunity = await OpportunityService.updateOpportunity(companyID, req.params.id, value);
            res.json(opportunity);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error updating opportunity' });
        }
    },

    async delete(req, res) {
        try {
            const { companyID } = req.auth;
            await OpportunityService.deleteOpportunity(companyID, req.params.id);
            res.json({ message: 'Opportunity deleted' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error deleting opportunity' });
        }
    },

    async info(req, res) {
        try {
            const { companyID } = req.auth;
            const info = await OpportunityService.getOpportunityInfo(companyID);
            res.json(info);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error fetching opportunity info' });
        }
    }
};

