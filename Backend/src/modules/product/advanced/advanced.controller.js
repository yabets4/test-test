import AdvancedService from './advanced.service.js';
import pool from '../../../loaders/db.loader.js';
import { ok, created, noContent } from '../../../utils/apiResponse.js';
import { RawMaterialMovementModel } from '../../inventory/rawMaterialMovement/rawMaterialMovement.model.js';
import { PricingService } from '../costing/pricing.service.js';
import { FinishedProductModel } from '../../inventory/Finished Product/finishedProduct.model.js';
import TransactionManager from '../../finance/transaction.manager.js';
import { SmartReorderService } from '../../inventory/smart.reorder.service.js';

const service = new AdvancedService();

export default class AdvancedController {
    // Nesting Jobs
    static async listJobs(req, res, next) {
        try {
            const jobs = await service.listJobs(req.auth.companyID);
            return ok(res, jobs);
        } catch (e) {
            next(e);
        }
    }

    static async createJob(req, res, next) {
        try {
            const job = await service.createJob(req.auth.companyID, req.body);
            return created(res, job);
        } catch (e) {
            next(e);
        }
    }

    static async updateJobStatus(req, res, next) {
        try {
            const companyId = req.auth.companyID;
            const jobId = req.params.jobId;
            const newStatus = req.body.status;
            const user = req.user;

            // Fetch job info before update
            const oldJob = await service.getJobById(companyId, jobId);
            const job = await service.updateJobStatus(companyId, jobId, newStatus);

            // UPGRADE 3: State Machine - Issue (Reserved -> Issued)
            if (newStatus === 'Processing' || newStatus === 'In Progress') {
                if (oldJob.status === 'Optimized' || oldJob.status === 'Draft' || oldJob.status === 'Completed') { // completed to re-process check?
                    // In a real ERP, we'd pick the specific reserved batch. 
                    // For now, satisfy from any active reservation for this material/project.
                    const layouts = await service.listLayoutsByJob(companyId, jobId);
                    const sheetsPlanned = layouts?.length || 1;

                    // We need a specific batchId from reservations. 
                    const { rows: resRows } = await pool.query(
                        `SELECT batch_id, quantity FROM product_material_reservations 
                          WHERE company_id = $1 AND reference_id = $2 AND raw_material_id = $3 AND status = 'Active'
                          LIMIT 1`,
                        [companyId, job.project_id || job.job_id, job.material_id]
                    );

                    const batchId = resRows[0]?.batch_id;
                    if (batchId) {
                        await RawMaterialMovementModel.create(companyId, {
                            rawMaterialId: job.material_id,
                            batchId: batchId,
                            movementType: 'Issue',
                            quantity: sheetsPlanned,
                            notes: `Issued for Nesting Job ${jobId}`
                        }, user);
                    }
                }
            }

            // UPGRADE 3 & 4: Consume & Margin Recalc
            if (newStatus === 'Completed') {
                const layouts = await service.listLayoutsByJob(companyId, jobId);
                const sheetsUsed = layouts?.length || 0;

                if (sheetsUsed > 0 && job.material_id) {
                    const movement = await RawMaterialMovementModel.create(companyId, {
                        rawMaterialId: job.material_id,
                        movementType: 'Consume', // This performs FIFO Across Issued/Available
                        quantity: sheetsUsed,
                        notes: `Consumed by Nesting Job ${jobId}`
                    }, user);

                    // Upgrade 4: Recalculate Project Margin
                    const actualMaterialCost = Array.isArray(movement) ? movement.reduce((t, m) => t + (m.movement_unit_cost * m.quantity), 0) : (movement.movement_unit_cost * movement.quantity);

                    if (job.project_id) {
                        try {
                            await pool.query(
                                `UPDATE projects SET actual_material_cost = COALESCE(actual_material_cost, 0) + $1 WHERE company_id = $2 AND project_id = $3`,
                                [actualMaterialCost, companyId, job.project_id]
                            );
                            await PricingService.recalculateProjectActualMargin(companyId, job.project_id);
                        } catch (recalcErr) {
                            console.error('Margin Re-calc failed:', recalcErr);
                        }
                    }

                    // Upgrade 6: Finished Goods Creation & Finance Entry
                    if (job.product_id) {
                        const partsCount = job.parts?.reduce((t, p) => t + (p.quantity_to_nest || 0), 0) || 1;
                        const fg = await FinishedProductModel.insert(companyId, {
                            product_id: job.product_id,
                            quantity: partsCount,
                            status: 'Available',
                            notes: `Produced via Nesting Job ${jobId}`,
                            cost_price: actualMaterialCost / partsCount // Prorate cost per unit
                        });

                        // Post Finance Entry
                        await TransactionManager.handleEvent(companyId, 'FINISHED_GOODS_PRODUCTION', {
                            finished_product_id: fg.finished_product_id,
                            product_id: job.product_id,
                            quantity: partsCount,
                            amount: actualMaterialCost, // Actual material value (Material -> FG WIP)
                            date: new Date()
                        }, user);
                    }

                    // Upgrade 8: Smart Reorder Scan (Async)
                    SmartReorderService.scan(companyId).catch(err => console.error("Smart Reorder failed:", err));
                }
            }

            return ok(res, job);
        } catch (e) {
            next(e);
        }
    }

    // Nesting Layouts
    static async listLayoutsByJob(req, res, next) {
        try {
            const layouts = await service.listLayoutsByJob(req.auth.companyID, req.params.jobId);
            return ok(res, layouts);
        } catch (e) {
            next(e);
        }
    }

    static async createLayout(req, res, next) {
        try {
            const layout = await service.createLayout(req.auth.companyID, req.body);
            return created(res, layout);
        } catch (e) {
            next(e);
        }
    }

    static async updateLayoutStatus(req, res, next) {
        try {
            const layout = await service.updateLayoutStatus(req.auth.companyID, req.params.layoutId, req.body.status);
            return ok(res, layout);
        } catch (e) {
            next(e);
        }
    }

    // Offcuts
    static async listOffcuts(req, res, next) {
        try {
            const filters = {
                materialId: req.query.materialId,
                status: req.query.status
            };
            const offcuts = await service.listOffcuts(req.auth.companyID, filters);
            return ok(res, offcuts);
        } catch (e) {
            next(e);
        }
    }

    static async createOffcut(req, res, next) {
        try {
            const offcut = await service.createOffcut(req.auth.companyID, req.body);
            return created(res, offcut);
        } catch (e) {
            next(e);
        }
    }

    static async updateOffcut(req, res, next) {
        try {
            const offcut = await service.updateOffcut(req.auth.companyID, req.params.offcutId, req.body);
            return ok(res, offcut);
        } catch (e) {
            next(e);
        }
    }

    static async deleteOffcut(req, res, next) {
        try {
            await service.deleteOffcut(req.auth.companyID, req.params.offcutId);
            return noContent(res);
        } catch (e) {
            next(e);
        }
    }

    static async listMaterials(req, res, next) {
        try {
            const materials = await service.listNestingMaterials(req.auth.companyID);
            return ok(res, materials);
        } catch (e) {
            next(e);
        }
    }

    static async listParts(req, res, next) {
        try {
            const parts = await service.listNestingParts(req.auth.companyID);
            return ok(res, parts);
        } catch (e) {
            next(e);
        }
    }
}
