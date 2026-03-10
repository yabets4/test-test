import { Router } from "express";
import {
    getSegments,
    getSegment,
    createSegment,
    updateSegment,
    deleteSegment,
    getSegmentMembers,
    refreshSegment
} from "./segment.controller.js";
import permission from "../../../middleware/permission.middleware.js";

const r = Router();

const canRead = permission(['marketing.segments.read', 'marketing.segments.manage']);
const canManage = permission('marketing.segments.manage');

r.get("/", canRead, getSegments);
r.get("/:id", canRead, getSegment);
r.post("/", canManage, createSegment);
r.put("/:id", canManage, updateSegment);
r.delete("/:id", canManage, deleteSegment);

r.get("/:id/members", canRead, getSegmentMembers);
r.post("/:id/refresh", canManage, refreshSegment);

export default r;
