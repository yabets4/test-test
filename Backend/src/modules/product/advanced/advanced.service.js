import { AdvancedModel } from './advanced.model.js';
import NestingEngine from './nesting.engine.js';

export default class AdvancedService {
    // Nesting Jobs
    async listJobs(companyId) {
        return await AdvancedModel.findJobs(companyId);
    }

    async createJob(companyId, data) {
        return await AdvancedModel.createJob(companyId, data);
    }

    async getJobById(companyId, jobId) {
        return await AdvancedModel.getJob(companyId, jobId);
    }

    async updateJobStatus(companyId, jobId, status) {
        if (status === 'Optimizing') {
            // 1. Fetch Job Parts & Material
            const jobParts = await AdvancedModel.getJobParts(companyId, jobId);
            const job = await AdvancedModel.getJob(companyId, jobId);
            const material = await AdvancedModel.getMaterial(companyId, job.material_id);

            // 2. Run Optimization
            console.log(`[Nesting] Starting optimization for Job: ${jobId}`);
            console.log(`[Nesting] Material:`, material);
            console.log(`[Nesting] Parts to pack:`, jobParts);

            const engine = new NestingEngine();
            const layouts = engine.pack(jobParts, material);

            console.log(`[Nesting] Optimization complete. Layouts generated: ${layouts.length}`);
            layouts.forEach((l, i) => console.log(`[Nesting] Layout ${i + 1} Yield: ${l.yield_percentage}%`));

            // 3. Save Layouts
            for (const layout of layouts) {
                // Merge parts and offcuts for visualization and persistence
                const combinedVisuals = [...layout.visual_parts, ...layout.offcuts];

                await AdvancedModel.createLayout(companyId, {
                    job_id: jobId,
                    ...layout,
                    visual_parts: combinedVisuals,
                    status: 'Draft'
                });
            }

            // 4. Auto-Complete Job
            return await AdvancedModel.updateJobStatus(companyId, jobId, 'Completed');
        }
        return await AdvancedModel.updateJobStatus(companyId, jobId, status);
    }

    // Nesting Layouts
    async listLayoutsByJob(companyId, jobId) {
        return await AdvancedModel.findLayoutsByJob(companyId, jobId);
    }

    async createLayout(companyId, data) {
        return await AdvancedModel.createLayout(companyId, data);
    }

    async updateLayoutStatus(companyId, layoutId, status) {
        // If approving, harvest offcuts and save to inventory
        if (status === 'Approved') {
            const layout = await AdvancedModel.getLayout(companyId, layoutId);
            if (layout && layout.visual_parts) {
                const offcuts = layout.visual_parts.filter(p => p.type === 'offcut');

                // Fetch job to get material ID? Layout doesn't have it, but Job does.
                // Optim: We can assume/fetch.
                // We need material_id for the offcut record.
                const job = await AdvancedModel.getJob(companyId, layout.job_id);

                for (const offcut of offcuts) {
                    await AdvancedModel.createOffcut(companyId, {
                        material_id: job.material_id, // Inherit from job
                        width: offcut.width,
                        height: offcut.height,
                        unit: 'mm', // Defaulting to mm as per engine
                        origin_job_id: layout.job_id,
                        area: offcut.area
                    });
                }
            }
        }
        return await AdvancedModel.updateLayoutStatus(companyId, layoutId, status);
    }

    // Offcuts
    async listOffcuts(companyId, filters) {
        return await AdvancedModel.findOffcuts(companyId, filters);
    }

    async createOffcut(companyId, data) {
        return await AdvancedModel.createOffcut(companyId, data);
    }

    async updateOffcut(companyId, offcutId, data) {
        return await AdvancedModel.updateOffcut(companyId, offcutId, data);
    }

    async deleteOffcut(companyId, offcutId) {
        return await AdvancedModel.deleteOffcut(companyId, offcutId);
    }

    async listNestingMaterials(companyId) {
        return await AdvancedModel.findNestingMaterials(companyId);
    }

    async listNestingParts(companyId) {
        return await AdvancedModel.findNestingParts(companyId);
    }
}
