import TermsModel from './terms.model.js';

// ==================== PAYMENT TERMS ====================

export async function getAllPaymentTerms(req, res) {
    try {
        const { companyID } = req.auth;
        const activeOnly = req.query.active === 'true';

        const terms = await TermsModel.getAllPaymentTerms(companyID, activeOnly);

        res.json({
            success: true,
            data: terms
        });
    } catch (error) {
        console.error('Error fetching payment terms:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch payment terms',
            error: error.message
        });
    }
}

export async function getPaymentTermById(req, res) {
    try {
        const { id } = req.params;
        const { companyID } = req.auth;

        const term = await TermsModel.getPaymentTermById(id, companyID);

        if (!term) {
            return res.status(404).json({
                success: false,
                message: 'Payment term not found'
            });
        }

        res.json({
            success: true,
            data: term
        });
    } catch (error) {
        console.error('Error fetching payment term:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch payment term',
            error: error.message
        });
    }
}

export async function createPaymentTerm(req, res) {
    try {
        const { companyID, userID } = req.auth;

        const term = await TermsModel.createPaymentTerm(req.body, companyID, userID);

        res.status(201).json({
            success: true,
            message: 'Payment term created successfully',
            data: term
        });
    } catch (error) {
        console.error('Error creating payment term:', error);

        if (error.code === '23505') { // Unique violation
            return res.status(400).json({
                success: false,
                message: 'A payment term with this name already exists'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Failed to create payment term',
            error: error.message
        });
    }
}

export async function updatePaymentTerm(req, res) {
    try {
        const { id } = req.params;
        const { companyID, userID } = req.auth;

        const term = await TermsModel.updatePaymentTerm(id, req.body, companyID, userID);

        if (!term) {
            return res.status(404).json({
                success: false,
                message: 'Payment term not found'
            });
        }

        res.json({
            success: true,
            message: 'Payment term updated successfully',
            data: term
        });
    } catch (error) {
        console.error('Error updating payment term:', error);

        if (error.code === '23505') { // Unique violation
            return res.status(400).json({
                success: false,
                message: 'A payment term with this name already exists'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Failed to update payment term',
            error: error.message
        });
    }
}

export async function deletePaymentTerm(req, res) {
    try {
        const { id } = req.params;
        const { companyID } = req.auth;

        const term = await TermsModel.deletePaymentTerm(id, companyID);

        if (!term) {
            return res.status(404).json({
                success: false,
                message: 'Payment term not found'
            });
        }

        res.json({
            success: true,
            message: 'Payment term deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting payment term:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete payment term',
            error: error.message
        });
    }
}

// ==================== DELIVERY TERMS ====================

export async function getAllDeliveryTerms(req, res) {
    try {
        const { companyID } = req.auth;
        const activeOnly = req.query.active === 'true';

        const terms = await TermsModel.getAllDeliveryTerms(companyID, activeOnly);

        res.json({
            success: true,
            data: terms
        });
    } catch (error) {
        console.error('Error fetching delivery terms:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch delivery terms',
            error: error.message
        });
    }
}

export async function getDeliveryTermById(req, res) {
    try {
        const { id } = req.params;
        const { companyID } = req.auth;

        const term = await TermsModel.getDeliveryTermById(id, companyID);

        if (!term) {
            return res.status(404).json({
                success: false,
                message: 'Delivery term not found'
            });
        }

        res.json({
            success: true,
            data: term
        });
    } catch (error) {
        console.error('Error fetching delivery term:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch delivery term',
            error: error.message
        });
    }
}

export async function createDeliveryTerm(req, res) {
    try {
        const { companyID, userID } = req.auth;

        const term = await TermsModel.createDeliveryTerm(req.body, companyID, userID);

        res.status(201).json({
            success: true,
            message: 'Delivery term created successfully',
            data: term
        });
    } catch (error) {
        console.error('Error creating delivery term:', error);

        if (error.code === '23505') { // Unique violation
            return res.status(400).json({
                success: false,
                message: 'A delivery term with this code already exists'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Failed to create delivery term',
            error: error.message
        });
    }
}

export async function updateDeliveryTerm(req, res) {
    try {
        const { id } = req.params;
        const { companyID, userID } = req.auth;

        const term = await TermsModel.updateDeliveryTerm(id, req.body, companyID, userID);

        if (!term) {
            return res.status(404).json({
                success: false,
                message: 'Delivery term not found'
            });
        }

        res.json({
            success: true,
            message: 'Delivery term updated successfully',
            data: term
        });
    } catch (error) {
        console.error('Error updating delivery term:', error);

        if (error.code === '23505') { // Unique violation
            return res.status(400).json({
                success: false,
                message: 'A delivery term with this code already exists'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Failed to update delivery term',
            error: error.message
        });
    }
}

export async function deleteDeliveryTerm(req, res) {
    try {
        const { id } = req.params;
        const { companyID } = req.auth;

        const term = await TermsModel.deleteDeliveryTerm(id, companyID);

        if (!term) {
            return res.status(404).json({
                success: false,
                message: 'Delivery term not found'
            });
        }

        res.json({
            success: true,
            message: 'Delivery term deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting delivery term:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete delivery term',
            error: error.message
        });
    }
}
