import { MarketingService } from "./marketing.service.js";
import { ok, badRequest } from "../../utils/apiResponse.js";

export async function getMarketingStats(req, res) {
    try {
        const { companyID } = req.auth;
        const stats = await MarketingService.getStats(companyID);
        return ok(res, stats);
    } catch (err) {
        return badRequest(res, err.message);
    }
}
