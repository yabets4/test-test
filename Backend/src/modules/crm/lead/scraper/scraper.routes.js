import { Router } from "express";
import { ScraperController } from "./scraper.controller.js";
import permission from "../../../../middleware/permission.middleware.js";

const r = Router();

const canRead = permission(['leads.read.all', 'leads.read.own_only']);
const canCreate = permission('leads.create');
const canDelete = permission(['leads.delete.all', 'leads.delete.own_only']);

// Scraper routes
r.post("/", canCreate, ScraperController.create);
r.get("/", canRead, ScraperController.getAll);
r.get("/:id", canRead, ScraperController.getOne);
r.put("/:id", canCreate, ScraperController.update);
r.delete("/:id", canDelete, ScraperController.delete);

export default r;
