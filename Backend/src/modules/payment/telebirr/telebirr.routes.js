import { Router } from 'express';
import telebirrService from './telebirr.service.js';
import { ok, badRequest } from '../../../utils/apiResponse.js';
import { CheckCompanyStatus, CheckModuleAccess } from '../../../middleware/checkTierLimit.middleware.js';
import { requestCounter } from '../../../middleware/requestCounter.middleware.js';

const router = Router();

router.post('/create/order', CheckCompanyStatus, requestCounter, CheckModuleAccess('payment', 'telebirr'), async (req, res) => {
    try {
        const { title, amount } = req.body;

        if (!amount) {
            return badRequest(res, "Amount is required");
        }

        const rawRequest = await telebirrService.createOrder(title || "Service Payment", amount);
        return ok(res, { rawRequest });
    } catch (error) {
        console.error("Telebirr Create Order Error:", error);
        return badRequest(res, "Failed to initiate payment: " + error.message);
    }
});

export default router;
