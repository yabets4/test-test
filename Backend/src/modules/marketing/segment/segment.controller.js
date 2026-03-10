import { SegmentService } from "./segment.service.js";
import { ok, badRequest, notFound } from "../../../utils/apiResponse.js";

export async function getSegments(req, res) {
    try {
        const { companyID } = req.auth;
        const segments = await SegmentService.list(companyID);
        return ok(res, segments);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function getSegment(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const segment = await SegmentService.get(companyID, id);
        if (!segment) return notFound(res, "Segment not found");
        return ok(res, segment);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function createSegment(req, res) {
    try {
        const { companyID } = req.auth;
        const segment = await SegmentService.create(companyID, req.body);
        return ok(res, segment);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function updateSegment(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const updated = await SegmentService.update(companyID, id, req.body);
        if (!updated) return notFound(res, "Segment not found");
        return ok(res, updated);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function deleteSegment(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const deleted = await SegmentService.delete(companyID, id);
        if (!deleted) return notFound(res, "Segment not found");
        return ok(res, { message: "Segment deleted" });
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function getSegmentMembers(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const members = await SegmentService.getMembers(companyID, id);
        return ok(res, members);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function refreshSegment(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        await SegmentService.refreshDynamicSegment(companyID, id);
        return ok(res, { message: "Segment refreshed" });
    } catch (err) {
        return badRequest(res, err.message);
    }
}
