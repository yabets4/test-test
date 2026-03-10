import { Router } from "express";
import metaRoutes from "./meta/meta.routes.js";
import tiktokRoutes from "./tiktok/tiktok.routes.js";

const r = Router();

r.use("/meta", metaRoutes);
r.use("/tiktok", tiktokRoutes);

export default r;
