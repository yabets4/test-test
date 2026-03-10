import pool from "../../../loaders/db.loader.js";
import { CRMModel } from '../../crm/crm.model.js';
import { FinanceModel } from '../../finance/finance.model.js';
import { PricingService } from '../../product/costing/pricing.service.js';
import ToolsModel from "../../inventory/tools/tools.model.js";
import { InventoryReservationService } from "../../inventory/inventory.reservation.service.js";
import { BOMModel } from "../../product/bom/bom.model.js";
import dbHelpers from "../../../utils/db.helpers.js";

export const ProjectModel = {

	async create(companyId, data) {
		const client = await pool.connect();
		try {
			await client.query('BEGIN');

			// 1. Get and increment the next project number
			const { rows: companyRows } = await client.query(
				`UPDATE companies SET next_project_number = next_project_number + 1 WHERE company_id = $1 RETURNING next_project_number`,
				[companyId]
			);
			const projectNumber = companyRows[0].next_project_number;
			const project_id = `PRJ-${String(projectNumber).padStart(3, '0')}`;

			// 2. Validate Manager and QC responsible
			const warnings = [];
			let safeManagerId = null;
			if (data.manager_id) {
				if (await dbHelpers.userExists(client, companyId, data.manager_id)) {
					safeManagerId = data.manager_id;
				} else {
					warnings.push(`Manager ID '${data.manager_id}' not found \u2014 set to null`);
				}
			}

			let safeQcId = null;
			if (data.qc_responsible_employee_id) {
				if (await dbHelpers.employeeExists(client, companyId, data.qc_responsible_employee_id)) {
					safeQcId = data.qc_responsible_employee_id;
				} else {
					warnings.push(`QC Responsible ID '${data.qc_responsible_employee_id}' not found \u2014 set to null`);
				}
			}

			let bomVersion = data.bill_of_materials_version || null;
			let bomId = data.bom_id || null;

			if (bomId && !bomVersion) {
				const { rows: bomRows } = await client.query('SELECT version FROM boms WHERE company_id = $1 AND bom_id = $2', [companyId, bomId]);
				if (bomRows.length > 0) {
					bomVersion = bomRows[0].version;
				}
			}

			// 3. Create main project
			const projectQuery = `
				INSERT INTO projects (
					company_id, project_id, name, type, lead_id, customer_id, linked_sales_order_id, 
					manager_id, department, description, status, start_date, due_date, priority_level, 
					production_location, site_address, site_latitude, site_longitude, 
					linked_showroom_or_project_site, linked_design_file_template_id, linked_products, 
					bom_id, bill_of_materials_version, custom_requirements_uploads, role_or_skill_tags, 
					required_tool_types, tool_quantity_reservation_window, trigger_material_request, 
					budget, estimated_labor_cost, estimated_overhead, estimated_profit_margin, 
					payment_received_deposit_status, qc_checkpoints, qc_responsible_employee_id, 
					known_risks_warnings, notes_instructions, customer_comments, 
					design_approval_needed, approval_chain, progress,
					labor_rule_id, overhead_rule_id
				) VALUES (
					$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, 
					$19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, 
					$35, $36, $37, $38, $39, $40, $41, $42
				) RETURNING *;
			`;

			const projectValues = [
				companyId, project_id, data.name, data.type || null, data.lead_id || null, data.customer_id || null, data.linked_sales_order_id || null,
				safeManagerId, data.department || null, data.description || null, data.status || 'planned',
				data.start_date || null, data.due_date || null, data.priority_level || null,
				data.production_location || null, data.site_address || null, data.site_latitude || null, data.site_longitude || null,
				data.linked_showroom_or_project_site || null, data.linked_design_file_template_id || null,
				data.linked_products ? JSON.stringify(data.linked_products) : null,
				bomId, bomVersion, data.custom_requirements_uploads || null, data.role_or_skill_tags || null,
				data.required_tool_types || null, data.tool_quantity_reservation_window || null, data.trigger_material_request || false,
				data.budget || 0, data.estimated_labor_cost || 0, data.estimated_overhead || 0, data.estimated_profit_margin || null,
				data.payment_received_deposit_status || null, data.qc_checkpoints || null, safeQcId,
				data.known_risks_warnings || null, data.notes_instructions || null, data.customer_comments || null,
				data.design_approval_needed || false, data.approval_chain || null, data.progress || 0,
				data.labor_rule_id || null, data.overhead_rule_id || null
			];

			const { rows: projectRows } = await client.query(projectQuery, projectValues);
			const newProject = projectRows[0];

			if (data.tasks && data.tasks.length > 0) {
				for (const task of data.tasks) {
					let safeAssigneeId = null;
					if (task.assignee_id) {
						if (await dbHelpers.userExists(client, companyId, task.assignee_id)) {
							safeAssigneeId = task.assignee_id;
						} else {
							warnings.push(`Task Assignee ID '${task.assignee_id}' for task '${task.name}' not found \u2014 set to null`);
						}
					}
					const { rows: tRows } = await client.query(`
						INSERT INTO project_tasks (
							company_id, project_id, name, description, status, priority, assignee_id, 
							start_date, due_date, progress, qc_required, labor_hours, material_costs, 
							materials_used, tools_used, dependencies, difficulty_multiplier, completed_at
						) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
						RETURNING id
					`, [
						companyId, project_id, task.name, task.description || null, task.status || 'Not Started',
						task.priority || 'Medium', safeAssigneeId, task.start_date || null, task.due_date || null,
						task.progress || 0, task.qc_required || false, task.labor_hours || 0, task.material_costs || 0,
						task.materials_used ? JSON.stringify(task.materials_used) : null,
						task.tools_used ? JSON.stringify(task.tools_used) : null,
						task.dependencies ? JSON.stringify(task.dependencies) : null,
						task.difficulty_multiplier || 1.0,
						(task.progress === 100 || task.status === 'Completed') ? (task.completed_at || new Date()) : null
					]);
					const newTaskId = `TSK-${String(tRows[0].id).padStart(6, '0')}`;
					await client.query('UPDATE project_tasks SET task_id = $1 WHERE id = $2', [newTaskId, tRows[0].id]);
				}
			}

			// 5. Team Members
			if (data.projectTeamMembers && data.projectTeamMembers.length > 0) {
				for (const member of data.projectTeamMembers) {
					let empId = member.employee_id || member.employeeId;
					if (empId) {
						if (await dbHelpers.employeeExists(client, companyId, empId)) {
							await client.query(
								`INSERT INTO project_team_members (company_id, project_id, employee_id, role_or_skill_tags) VALUES ($1, $2, $3, $4)`,
								[companyId, project_id, empId, member.role_or_skill_tags || member.roleOrSkillTags || null]
							);
						} else {
							warnings.push(`Team Member Employee ID '${empId}' not found \u2014 skipped`);
						}
					}
				}
			}

			// 6. Tool Assignments
			if (data.toolAssignments && data.toolAssignments.length > 0) {
				for (const tool of data.toolAssignments) {
					const assignments = tool.assignments || [tool];
					for (const assign of assignments) {
						let empId = assign.assigned_employee_id || assign.assignedEmployeeId;
						let safeEmployeeId = null;
						if (empId) {
							if (await dbHelpers.employeeExists(client, companyId, empId)) {
								safeEmployeeId = empId;
							} else {
								warnings.push(`Tool Assigned Employee ID '${empId}' not found \u2014 set to null`);
							}
						}
						await client.query(
							`INSERT INTO project_tool_assignments (
								company_id, project_id, tool_id, assigned_employee_id, start_date, end_date, start_time, end_time, status, notes
							) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
							[
								companyId, project_id, tool.tool_id || tool.toolId, safeEmployeeId,
								assign.start_date || assign.startDate || null, assign.end_date || assign.endDate || null,
								assign.start_time || assign.startTime || null, assign.end_time || assign.endTime || null,
								assign.status || 'Assigned', assign.notes || null
							]
						);
					}
				}
			}

			// 7. Files
			if (data.uploadedFiles && data.uploadedFiles.length > 0) {
				for (const file of data.uploadedFiles) {
					await client.query(
						`INSERT INTO project_files (company_id, project_id, file_name, file_url) VALUES ($1, $2, $3, $4)`,
						[companyId, project_id, file.name || file.file_name, file.url || file.file_url || null]
					);
				}
			}

			// 8. CRM Sync: Log project creation
			const entityId = data.customer_id || data.lead_id;
			if (entityId) {
				const entityType = data.customer_id ? 'Customer' : 'Lead';
				await client.query(`
					INSERT INTO communication_history (company_id, entity_type, entity_id, type, summary, details, created_by)
					VALUES ($1, $2, $3, 'Project', $4, $5, $6)
				`, [
					companyId, entityType, entityId,
					`Project created: ${newProject.name}`,
					`Project ID: ${newProject.project_id}, Status: ${newProject.status}`,
					safeManagerId
				]);
			}

			// 9. Material Reservation (Upgrade 1)
			if (bomId && (data.status === 'Approved' || data.status === 'planned')) {
				try {
					const bom = await BOMModel.findById(companyId, bomId);
					if (bom && bom.components) {
						await InventoryReservationService.reserve(client, companyId, project_id, bom.components, data.quantity || 1);
					}
				} catch (reserveErr) {
					warnings.push(`Material Reservation Warning: ${reserveErr.message}`);
					// Non-fatal for lead/sales but potentially blocking for production
				}
			}

			if (warnings.length > 0) newProject.warnings = warnings;
			await client.query('COMMIT');
			return newProject;
		} catch (error) {
			await client.query('ROLLBACK');
			console.error('Error creating project:', error);
			throw error;
		} finally {
			client.release();
		}
	},

	async findAll(companyId) {
		const query = `
			SELECT p.*, up.name as manager_name,
			       c.name as customer_name,
			       l.name as lead_name
			FROM projects p
			LEFT JOIN user_profiles up ON p.company_id = up.company_id AND p.manager_id = up.user_id
			LEFT JOIN customer_profiles c ON p.company_id = c.company_id AND p.customer_id = c.customer_id
			LEFT JOIN leads l ON p.company_id = l.company_id AND p.lead_id = l.lead_id
			WHERE p.company_id = $1 
			ORDER BY p.created_at DESC
		`;
		const { rows } = await pool.query(query, [companyId]);
		return rows;
	},

	async findById(companyId, projectId) {
		const query = `
			SELECT p.*, up.name as manager_name,
			       cp.name as customer_name, cp.phone as customer_phone, cp.shipping_address as customer_address,
			       l.name as lead_name, l.primary_phone as lead_phone, l.shipping_address as lead_address
			FROM projects p
			LEFT JOIN user_profiles up ON p.company_id = up.company_id AND p.manager_id = up.user_id
			LEFT JOIN customer_profiles cp ON p.company_id = cp.company_id AND p.customer_id = cp.customer_id
			LEFT JOIN leads l ON p.company_id = l.company_id AND p.lead_id = l.lead_id
			WHERE p.company_id = $1 AND p.project_id = $2
		`;
		const { rows: projectRows } = await pool.query(query, [companyId, projectId]);
		if (projectRows.length === 0) return null;

		const project = projectRows[0];

		const [tasks, team, tools, files] = await Promise.all([
			pool.query('SELECT * FROM project_tasks WHERE company_id = $1 AND project_id = $2 ORDER BY id', [companyId, projectId]),
			pool.query(`
				SELECT ptm.*, e.name, d.name as department_name
				FROM project_team_members ptm
				JOIN employees e ON ptm.company_id = e.company_id AND ptm.employee_id = e.employee_id
				LEFT JOIN (
					SELECT ed.company_id, ed.employee_id, dep.name 
					FROM employee_employment_details ed
					JOIN departments dep ON ed.company_id = dep.company_id AND ed.department_id = dep.department_id
					WHERE dep.company_id = $1
				) d ON ptm.company_id = d.company_id AND ptm.employee_id = d.employee_id
				WHERE ptm.company_id = $1 AND ptm.project_id = $2
			`, [companyId, projectId]),
			pool.query(`
				SELECT pta.*, tm.name as tool_name, tm.serial_number
				FROM project_tool_assignments pta
				JOIN tools_machinery tm ON pta.tool_id = tm.id
				WHERE pta.company_id = $1 AND pta.project_id = $2
			`, [companyId, projectId]),
			pool.query('SELECT * FROM project_files WHERE company_id = $1 AND project_id = $2', [companyId, projectId])
		]);

		project.tasks = tasks.rows;
		project.projectTeamMembers = team.rows;
		project.toolAssignments = tools.rows;
		project.uploadedFiles = files.rows;

		return project;
	},

	async update(companyId, projectId, data) {
		const client = await pool.connect();
		try {
			await client.query('BEGIN');

			const warnings = [];
			let safeManagerId = null;
			if (data.manager_id) {
				if (await dbHelpers.userExists(client, companyId, data.manager_id)) {
					safeManagerId = data.manager_id;
				} else {
					warnings.push(`Manager ID '${data.manager_id}' not found \u2014 set to null`);
				}
			}

			let safeQcId = null;
			if (data.qc_responsible_employee_id) {
				if (await dbHelpers.employeeExists(client, companyId, data.qc_responsible_employee_id)) {
					safeQcId = data.qc_responsible_employee_id;
				} else {
					warnings.push(`QC Responsible ID '${data.qc_responsible_employee_id}' not found \u2014 set to null`);
				}
			}

			const { rows: oldRes } = await client.query('SELECT status, bom_id, quantity FROM projects WHERE company_id = $1 AND project_id = $2', [companyId, projectId]);
			if (oldRes.length === 0) throw new Error('Project not found');
			const projectOldStatus = oldRes[0].status;
			const oldBomId = oldRes[0].bom_id;
			const oldQty = oldRes[0].quantity;

			// Upgrade 7: Stock Simulation before Approval
			if (data.status === 'Approved' && projectOldStatus !== 'Approved') {
				const bomId = data.bom_id || oldBomId;
				if (bomId) {
					const bom = await BOMModel.findById(companyId, bomId);
					const sim = await InventoryReservationService.simulate(companyId, bom.components, data.quantity || oldQty || 1);
					if (!sim.feasible) {
						// We don't throw error to allow partial saves, but we add a critical warning
						warnings.push(`CRITICAL: Cannot satisfy material requirements for Approval. Deficit: ${sim.shortfalls.map(s => `${s.name}: ${s.deficit.toFixed(2)}`).join(', ')}`);
						// Revert status to old if forced? For now, just warn but allow saving in Draft.
						if (data.status === 'Approved') data.status = projectOldStatus;
					} else if (projectOldStatus === 'Draft' || projectOldStatus === 'planned') {
						// If we moving to Approved, ensure reservation is locked
						await InventoryReservationService.reserve(client, companyId, projectId, bom.components, data.quantity || oldQty || 1);
					}
				}
			}

			const updateQuery = `
				UPDATE projects SET
					name = $3, type = $4, lead_id = $5, customer_id = $6, linked_sales_order_id = $7,
					manager_id = $8, department = $9, description = $10, status = $11,
					start_date = $12, due_date = $13, priority_level = $14,
					production_location = $15, site_address = $16, site_latitude = $17, site_longitude = $18,
					linked_showroom_or_project_site = $19, linked_design_file_template_id = $20, 
					linked_products = $21, bill_of_materials_version = $22, custom_requirements_uploads = $23, 
					role_or_skill_tags = $24, required_tool_types = $25, tool_quantity_reservation_window = $26, 
					trigger_material_request = $27, budget = $28, estimated_labor_cost = $29, 
					estimated_overhead = $30, estimated_profit_margin = $31, payment_received_deposit_status = $32, 
					qc_checkpoints = $33, qc_responsible_employee_id = $34, known_risks_warnings = $35, 
					notes_instructions = $36, customer_comments = $37, design_approval_needed = $38, 
					approval_chain = $39, progress = $40,
					labor_rule_id = $41, overhead_rule_id = $42,
					updated_at = NOW()
				WHERE company_id = $1 AND project_id = $2
				RETURNING *;
			`;

			const values = [
				companyId, projectId, data.name, data.type || null, data.lead_id || null, data.customer_id || null, data.linked_sales_order_id || null,
				safeManagerId, data.department || null, data.description || null, data.status || 'planned',
				data.start_date || null, data.due_date || null, data.priority_level || null,
				data.production_location || null, data.site_address || null, data.site_latitude || null, data.site_longitude || null,
				data.linked_showroom_or_project_site || null, data.linked_design_file_template_id || null,
				data.linked_products ? JSON.stringify(data.linked_products) : null,
				data.bill_of_materials_version || null, data.custom_requirements_uploads || null, data.role_or_skill_tags || null,
				data.required_tool_types || null, data.tool_quantity_reservation_window || null, data.trigger_material_request || false,
				data.budget || 0, data.estimated_labor_cost || 0, data.estimated_overhead || 0, data.estimated_profit_margin || null,
				data.payment_received_deposit_status || null, data.qc_checkpoints || null, safeQcId,
				data.known_risks_warnings || null, data.notes_instructions || null, data.customer_comments || null,
				data.design_approval_needed || false, data.approval_chain || null, data.progress || 0,
				data.labor_rule_id || null, data.overhead_rule_id || null
			];

			const { rows } = await client.query(updateQuery, values);
			if (rows.length === 0) throw new Error('Project not found');
			const updatedProject = rows[0];

			// 4. Tasks (UPSERT)
			if (data.tasks) {
				const existingTaskIds = data.tasks.map(t => t.task_id).filter(id => id);
				if (existingTaskIds.length > 0) {
					const placeholders = existingTaskIds.map((_, i) => `$${i + 3}`).join(', ');
					await client.query(`DELETE FROM project_tasks WHERE company_id = $1 AND project_id = $2 AND task_id NOT IN (${placeholders})`, [companyId, projectId, ...existingTaskIds]);
				} else {
					await client.query(`DELETE FROM project_tasks WHERE company_id = $1 AND project_id = $2`, [companyId, projectId]);
				}

				for (const task of data.tasks) {
					let safeAssigneeId = null;
					if (task.assignee_id) {
						if (await dbHelpers.userExists(client, companyId, task.assignee_id)) {
							safeAssigneeId = task.assignee_id;
						} else {
							warnings.push(`Task Assignee ID '${task.assignee_id}' for task '${task.name}' not found \u2014 set to null`);
						}
					}

					let completedAt = (task.progress === 100 || task.status === 'Completed') ? (task.completed_at || new Date()) : null;

					if (task.task_id) {
						await client.query(`
							UPDATE project_tasks SET
								name = $4, description = $5, status = $6, priority = $7, assignee_id = $8,
								start_date = $9, due_date = $10, progress = $11, qc_required = $12,
								labor_hours = $13, material_costs = $14, materials_used = $15, tools_used = $16,
								dependencies = $17, difficulty_multiplier = $18, completed_at = COALESCE(completed_at, $19),
								updated_at = NOW()
							WHERE company_id = $1 AND project_id = $2 AND task_id = $3
						`, [
							companyId, projectId, task.task_id,
							task.name, task.description || null, task.status || 'Not Started', task.priority || 'Medium',
							safeAssigneeId, task.start_date || null, task.due_date || null, task.progress || 0,
							task.qc_required || false, task.labor_hours || 0, task.material_costs || 0,
							task.materials_used ? JSON.stringify(task.materials_used) : null,
							task.tools_used ? JSON.stringify(task.tools_used) : null,
							task.dependencies ? JSON.stringify(task.dependencies) : null,
							task.difficulty_multiplier || 1.0, completedAt
						]);
					} else {
						const { rows: tRows } = await client.query(`
							INSERT INTO project_tasks (
								company_id, project_id, name, description, status, priority, assignee_id, 
								start_date, due_date, progress, qc_required, labor_hours, material_costs, 
								materials_used, tools_used, dependencies, difficulty_multiplier, completed_at
							) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
							RETURNING id
						`, [
							companyId, projectId, task.name, task.description || null, task.status || 'Not Started',
							task.priority || 'Medium', safeAssigneeId, task.start_date || null, task.due_date || null,
							task.progress || 0, task.qc_required || false, task.labor_hours || 0, task.material_costs || 0,
							task.materials_used ? JSON.stringify(task.materials_used) : null,
							task.tools_used ? JSON.stringify(task.tools_used) : null,
							task.dependencies ? JSON.stringify(task.dependencies) : null,
							task.difficulty_multiplier || 1.0, completedAt
						]);
						const newTaskId = `TSK-${String(tRows[0].id).padStart(6, '0')}`;
						await client.query('UPDATE project_tasks SET task_id = $1 WHERE id = $2', [newTaskId, tRows[0].id]);
					}
				}
			}

			// 5. Team Members
			if (data.projectTeamMembers) {
				const employeeIds = data.projectTeamMembers.map(m => m.employee_id || m.employeeId).filter(id => id);
				if (employeeIds.length > 0) {
					const placeholders = employeeIds.map((_, i) => `$${i + 3}`).join(', ');
					await client.query(`DELETE FROM project_team_members WHERE company_id = $1 AND project_id = $2 AND employee_id NOT IN (${placeholders})`, [companyId, projectId, ...employeeIds]);
				} else {
					await client.query(`DELETE FROM project_team_members WHERE company_id = $1 AND project_id = $2`, [companyId, projectId]);
				}

				for (const member of data.projectTeamMembers) {
					let empId = member.employee_id || member.employeeId;
					if (empId) {
						if (await dbHelpers.employeeExists(client, companyId, empId)) {
							const { rowCount } = await client.query(`UPDATE project_team_members SET role_or_skill_tags = $4 WHERE company_id = $1 AND project_id = $2 AND employee_id = $3`, [companyId, projectId, empId, member.role_or_skill_tags || member.roleOrSkillTags || null]);
							if (rowCount === 0) {
								await client.query(`INSERT INTO project_team_members (company_id, project_id, employee_id, role_or_skill_tags) VALUES ($1, $2, $3, $4)`, [companyId, projectId, empId, member.role_or_skill_tags || member.roleOrSkillTags || null]);
							}
						} else {
							warnings.push(`Team Member Employee ID '${empId}' not found \u2014 skipped`);
						}
					}
				}
			}

			// 6. Tool Assignments
			if (data.toolAssignments) {
				const assignmentIds = [];
				for (const tool of data.toolAssignments) {
					const assignments = tool.assignments || [tool];
					for (const assign of assignments) {
						if (assign.id) assignmentIds.push(assign.id);
					}
				}
				if (assignmentIds.length > 0) {
					const placeholders = assignmentIds.map((_, i) => `$${i + 3}`).join(', ');
					await client.query(`DELETE FROM project_tool_assignments WHERE company_id = $1 AND project_id = $2 AND id NOT IN (${placeholders})`, [companyId, projectId, ...assignmentIds]);
				} else {
					await client.query(`DELETE FROM project_tool_assignments WHERE company_id = $1 AND project_id = $2`, [companyId, projectId]);
				}

				for (const tool of data.toolAssignments) {
					const assignments = tool.assignments || [tool];
					for (const assign of assignments) {
						let empId = assign.assigned_employee_id || assign.assignedEmployeeId;
						let safeEmployeeId = null;
						if (empId) {
							if (await dbHelpers.employeeExists(client, companyId, empId)) {
								safeEmployeeId = empId;
							} else {
								warnings.push(`Tool Assigned Employee ID '${empId}' not found \u2014 set to null`);
							}
						}

						if (assign.id) {
							await client.query(`
								UPDATE project_tool_assignments SET
									tool_id = $4, assigned_employee_id = $5, start_date = $6, end_date = $7, 
									start_time = $8, end_time = $9, status = $10, notes = $11
								WHERE company_id = $1 AND project_id = $2 AND id = $3
							`, [
								companyId, projectId, assign.id, tool.tool_id || tool.toolId, safeEmployeeId,
								assign.start_date || assign.startDate || null, assign.end_date || assign.endDate || null,
								assign.start_time || assign.startTime || null, assign.end_time || assign.endTime || null,
								assign.status || 'Assigned', assign.notes || null
							]);
						} else {
							await client.query(`
								INSERT INTO project_tool_assignments (
									company_id, project_id, tool_id, assigned_employee_id, start_date, end_date, start_time, end_time, status, notes
								) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
							`, [
								companyId, projectId, tool.tool_id || tool.toolId, safeEmployeeId,
								assign.start_date || assign.startDate || null, assign.end_date || assign.endDate || null,
								assign.start_time || assign.startTime || null, assign.end_time || assign.endTime || null,
								assign.status || 'Assigned', assign.notes || null
							]);
						}
					}
				}
			}

			// 7. Files
			if (data.uploadedFiles) {
				const fileIds = data.uploadedFiles.map(f => f.id).filter(id => id);
				if (fileIds.length > 0) {
					const placeholders = fileIds.map((_, i) => `$${i + 3}`).join(', ');
					await client.query(`DELETE FROM project_files WHERE company_id = $1 AND project_id = $2 AND id NOT IN (${placeholders})`, [companyId, projectId, ...fileIds]);
				} else {
					await client.query(`DELETE FROM project_files WHERE company_id = $1 AND project_id = $2`, [companyId, projectId]);
				}

				for (const file of data.uploadedFiles) {
					if (file.id) {
						await client.query(`
							UPDATE project_files SET file_name = $4, file_url = $5 WHERE company_id = $1 AND project_id = $2 AND id = $3
						`, [companyId, projectId, file.id, file.name || file.file_name, file.url || file.file_url || null]);
					} else {
						await client.query(`
							INSERT INTO project_files (company_id, project_id, file_name, file_url) VALUES ($1, $2, $3, $4)
						`, [companyId, projectId, file.name || file.file_name, file.url || file.file_url || null]);
					}
				}
			}

			if (warnings.length > 0) updatedProject.warnings = warnings;

			// 8. CRM Sync: Update Sales Order status if project completed and Create Final Invoice
			if (data.status === 'Completed' && updatedProject.linked_sales_order_id) {
				await client.query(
					`UPDATE orders SET status = 'Fulfilled' WHERE company_id = $1 AND (order_id = $2 OR CAST(id AS VARCHAR) = $2)`,
					[companyId, updatedProject.linked_sales_order_id]
				);

				// Create an AR Invoice for this project automatically if one doesn't exist
				const { rows: invoiceRows } = await client.query(
					`SELECT 1 FROM ar_invoices WHERE company_id = $1 AND description LIKE $2 LIMIT 1`,
					[companyId, `%${projectId}%`]
				);

				if (invoiceRows.length === 0 && updatedProject.linked_sales_order_id) {
					const { rows: orderRows } = await client.query(`SELECT customer_id FROM orders WHERE company_id = $1 AND (order_id = $2 OR CAST(id AS VARCHAR) = $2)`, [companyId, updatedProject.linked_sales_order_id]);
					const customerId = orderRows[0]?.customer_id || data.customer_id || null;

					// Use a safe wrapper to avoid circular dependency
					const nextRes = await client.query(`UPDATE companies SET next_ar_invoice_number = next_ar_invoice_number + 1 WHERE company_id = $1 RETURNING next_ar_invoice_number`, [companyId]);
					const nextNum = nextRes.rows[0]?.next_ar_invoice_number || Date.now();
					const invoice_id = `ARINV-${String(nextNum).padStart(6, '0')}`;

					const totalBilling = Number(updatedProject.actual_labor_cost || 0) + Number(updatedProject.actual_material_cost || 0) + Number(updatedProject.actual_overhead_cost || 0);

					await client.query(
						`INSERT INTO ar_invoices (company_id, invoice_id, customer_id, invoice_date, due_date, description, total_amount, status, created_at, updated_at)
						VALUES ($1,$2,$3,NOW(),NOW() + INTERVAL '30 days',$4,$5,'Draft',NOW(),NOW())`,
						[companyId, invoice_id, customerId, `Auto-generated invoice for completed project ${projectId}`, totalBilling]
					);
				}
			}

			// 9. Sync Project Actuals (Financials)
			await ProjectModel.syncProjectActuals(client, companyId, projectId);

			// 10. AI Audit Log for Status Change
			if (data.status && data.status !== projectOldStatus) {
				await client.query(
					`INSERT INTO financial_ai_logs (company_id, event_type, context_snapshot, recommendation_text)
					 VALUES ($1, $2, $3, $4)`,
					[
						companyId,
						'project_status_change',
						JSON.stringify({ projectId, fromStatus: projectOldStatus, toStatus: data.status, budget: updatedProject.budget, actualCost: Number(updatedProject.actual_labor_cost || 0) + Number(updatedProject.actual_material_cost || 0) + Number(updatedProject.actual_overhead_cost || 0) }),
						`Project ${projectId} moved from ${projectOldStatus} to ${data.status}.`
					]
				);
			}

			await client.query('COMMIT');
			return updatedProject;
		} catch (error) {
			await client.query('ROLLBACK');
			throw error;
		} finally {
			client.release();
		}
	},

	async remove(companyId, projectId) {
		const client = await pool.connect();
		try {
			await client.query('BEGIN');

			// Upgrade 1: Auto-release reserved materials before deleting
			await InventoryReservationService.release(companyId, projectId, client);

			const { rowCount } = await client.query(
				'DELETE FROM projects WHERE company_id = $1 AND project_id = $2',
				[companyId, projectId]
			);

			await client.query('COMMIT');
			return rowCount > 0;
		} catch (error) {
			await client.query('ROLLBACK');
			throw error;
		} finally {
			client.release();
		}
	},

	async getInfo(companyId) {
		const [employees, locations, orders, departments, costingRules, products, boms, designs, tools] = await Promise.all([
			pool.query(`
				SELECT DISTINCT ON (e.employee_id) e.*, ed.department_id, d.name as department_name 
				FROM employees e 
				LEFT JOIN employee_employment_details ed ON e.company_id = ed.company_id AND e.employee_id = ed.employee_id
				LEFT JOIN departments d ON ed.company_id = d.company_id AND ed.department_id = d.department_id
				WHERE e.company_id = $1
				ORDER BY e.employee_id, ed.id DESC
			`, [companyId]),
			pool.query(`SELECT * FROM locations WHERE company_id = $1`, [companyId]),
			pool.query(`SELECT o.*, l.name as customer_name FROM orders o LEFT JOIN leads l ON o.company_id = l.company_id AND o.lead_id = l.lead_id WHERE o.company_id = $1`, [companyId]),
			pool.query(`SELECT * FROM departments WHERE company_id = $1`, [companyId]),
			pool.query(`SELECT * FROM product_costing_rules WHERE company_id = $1 AND status = 'Active'`, [companyId]),
			pool.query(`SELECT * FROM products WHERE company_id = $1 AND status = 'Active'`, [companyId]),
			pool.query(`
				SELECT b.*, p.product_name as "productName", p.product_type as "productType" 
				FROM boms b 
				LEFT JOIN products p ON b.company_id = p.company_id AND b.product_id = p.product_id
				WHERE b.company_id = $1
			`, [companyId]),
			pool.query(`
				SELECT d.*, p.product_name as "productName", p.product_type as "productType" 
				FROM designs d 
				LEFT JOIN products p ON d.company_id = p.company_id AND d.product_id = p.product_id
				WHERE d.company_id = $1
			`, [companyId]),
			ToolsModel.findAll(companyId)
		]);

		return [
			employees.rows,
			locations.rows,
			orders.rows,
			departments.rows,
			costingRules.rows,
			products.rows,
			boms.rows,
			designs.rows,
			tools
		];
	},

	async getOrderDetails(companyId, orderId) {
		const orderQuery = `
			SELECT o.*, l.lead_id, l.name as lead_name, l.shipping_address as lead_address,
			       l.latitude as lead_lat, l.longitude as lead_long,
			       cp.customer_id, cp.name as customer_name, cp.shipping_address as customer_address,
			       cp.latitude as customer_lat, cp.longitude as customer_long,
			       q.estimated_labor_cost, q.estimated_overhead, q.estimated_material_cost, q.estimated_profit_margin,
			       (SELECT COALESCE(SUM(amount), 0) FROM ar_payments WHERE company_id = o.company_id AND (order_id = o.order_id OR order_id = CAST(o.id AS VARCHAR))) as total_paid
			FROM orders o
			LEFT JOIN leads l ON o.company_id = l.company_id AND o.lead_id = l.lead_id
			LEFT JOIN customer_profiles cp ON o.company_id = cp.company_id AND o.customer_id = cp.customer_id
			LEFT JOIN quotes q ON o.company_id = q.company_id AND o.quote_id = q.quote_id
			WHERE o.company_id = $1 AND (o.order_id = $2 OR CAST(o.id AS VARCHAR) = $2)
		`;
		const { rows: orderRows } = await pool.query(orderQuery, [companyId, orderId]);
		if (orderRows.length === 0) return null;

		const order = orderRows[0];
		const { rows: items } = await pool.query('SELECT * FROM order_items WHERE company_id = $1 AND order_id = $2', [companyId, order.order_id]);
		order.items = items;

		return order;
	},

	async reserveMaterials(client, companyId, projectId, bomId) {
		const alerts = [];
		try {
			// 1. Get BOM components
			const { rows: components } = await client.query(
				'SELECT * FROM bom_components WHERE company_id = $1 AND bom_id = $2',
				[companyId, bomId]
			);

			if (components.length === 0) return alerts;

			for (const comp of components) {
				// 2. Find matching raw material (try ID then Name)
				const { rows: materials } = await client.query(
					`SELECT * FROM raw_materials WHERE company_id = $1 AND (raw_material_id = $2 OR LOWER(name) = LOWER($3)) LIMIT 1 FOR UPDATE`,
					[companyId, comp.component_id, comp.name]
				);

				if (materials.length > 0) {
					const rm = materials[0];
					const requiredQty = Number(comp.quantity);

					// 3. Increment total_reserved (safely)
					try {
						await client.query('SAVEPOINT material_reservation');
						await client.query(
							`UPDATE raw_materials SET total_reserved = COALESCE(total_reserved, 0) + $1 WHERE company_id = $2 AND raw_material_id = $3`,
							[requiredQty, companyId, rm.raw_material_id]
						);
						await client.query('RELEASE SAVEPOINT material_reservation');
					} catch (e) {
						await client.query('ROLLBACK TO SAVEPOINT material_reservation');
						console.warn(`Could not update total_reserved for ${rm.raw_material_id}. Column might be missing.`);
					}

					// 4. Check for low stock alert
					const availableStock = Number(rm.current_stock) - (Number(rm.total_reserved) + requiredQty);
					if (availableStock < Number(rm.minimum_stock) || availableStock < 0) {
						alerts.push(`Low Stock: ${rm.name} (${rm.raw_material_id}). Only ${availableStock} units potentially available after this reservation (Min: ${rm.minimum_stock}).`);
					}
				} else {
					alerts.push(`Missing Material: ${comp.name} (${comp.component_id}) not found in raw materials catalog.`);
				}
			}
		} catch (error) {
			console.error('Error reserving materials:', error);
			alerts.push(`Failed to complete material reservation: ${error.message}`);
		}
		return alerts;
	},

	async consumeMaterials(client, companyId, projectId, materials) {
		for (const mat of materials) {
			const { rows: rmRows } = await client.query(
				`SELECT * FROM raw_materials WHERE company_id = $1 AND (raw_material_id = $2 OR LOWER(name) = LOWER($3)) LIMIT 1`,
				[companyId, mat.raw_material_id || mat.id, mat.name]
			);
			if (rmRows.length > 0) {
				const rm = rmRows[0];
				const qty = Number(mat.quantity || mat.qty || 0);
				// Deduct from current_stock and total_reserved
				await client.query(
					`UPDATE raw_materials 
					 SET current_stock = current_stock - $1,
					     total_reserved = GREATEST(0, total_reserved - $1)
					 WHERE company_id = $2 AND raw_material_id = $3`,
					[qty, companyId, rm.raw_material_id]
				);
			}
		}
	},

	async syncProjectActuals(client, companyId, projectId) {
		// 1. Fetch project financial context
		const { rows: projectRows } = await client.query(
			'SELECT estimated_labor_cost, labor_rule_id, estimated_overhead, overhead_rule_id FROM projects WHERE company_id = $1 AND project_id = $2',
			[companyId, projectId]
		);
		if (projectRows.length === 0) return;
		const project = projectRows[0];

		// 2. Fetch costing rule for penalties
		let penalties = { delay: 0, qc: 0 };
		if (project.labor_rule_id) {
			const { rows: ruleRows } = await client.query(
				'SELECT delay_penalty_per_day, qc_failure_penalty FROM product_costing_rules WHERE company_id = $1 AND rule_id = $2',
				[companyId, project.labor_rule_id]
			);
			if (ruleRows.length > 0) {
				penalties.delay = Number(ruleRows[0].delay_penalty_per_day || 0);
				penalties.qc = Number(ruleRows[0].qc_failure_penalty || 0);
			}
		}

		// 3. Fetch all tasks for this project
		const { rows: tasks } = await client.query(
			'SELECT id, labor_hours, difficulty_multiplier, due_date, completed_at, qc_result, material_costs, weight, progress FROM project_tasks WHERE company_id = $1 AND project_id = $2',
			[companyId, projectId]
		);

		// 4. Calculate Total Normalized Effort
		const totalEffort = tasks.reduce((sum, t) => sum + (Number(t.labor_hours || 0) * Number(t.difficulty_multiplier || 1.0)), 0);
		const laborPool = Number(project.estimated_labor_cost || 0);

		let totalActualLaborCost = 0;
		let totalActualMaterialCost = 0;
		let projectTotalDaysLate = 0;
		let projectTotalQCFailures = 0;

		// 5. Distribute pool and apply internal penalties per task
		for (const task of tasks) {
			totalActualMaterialCost += Number(task.material_costs || 0);
			const taskEffort = Number(task.labor_hours || 0) * Number(task.difficulty_multiplier || 1.0);

			// Base Share (Proportional to effort)
			let share = totalEffort > 0 ? (taskEffort / totalEffort) * laborPool : 0;
			let internalPenalty = 0;

			// Apply Penalties (Internal deduction)
			if (task.completed_at && task.due_date) {
				const completed = new Date(task.completed_at);
				const due = new Date(task.due_date);
				if (completed > due) {
					const daysLate = Math.ceil((completed.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
					internalPenalty += (daysLate * penalties.delay);
					projectTotalDaysLate += daysLate;
				}
			}

			if (task.qc_result === 'Fail') {
				internalPenalty += penalties.qc;
				projectTotalQCFailures++;
			}

			// Individual final share cannot be negative
			const finalIncentive = Math.max(0, share - internalPenalty);
			totalActualLaborCost += finalIncentive;

			// Update task with calculated incentive/penalty
			await client.query(
				'UPDATE project_tasks SET incentive = $1, penalty = $2 WHERE id = $3',
				[finalIncentive, internalPenalty, task.id]
			);
		}

		// 6. Calculate Actual Overhead
		const { rows: overheadRows } = await client.query(
			`SELECT SUM(amount) as total_overhead FROM project_expenses WHERE company_id = $1 AND project_id = $2`,
			[companyId, projectId]
		);
		let actualOverhead = Number(overheadRows[0]?.total_overhead || 0);

		// Apply Company-Level Penalties (Extracted to PricingService)
		const companyPenalties = await PricingService.calculatePenalties(companyId, {
			days_overdue: projectTotalDaysLate,
			qc_failures: projectTotalQCFailures
		});

		// Penalty affects the project's bottom line as an added overhead cost
		if (companyPenalties.total_penalty > 0) {
			actualOverhead += companyPenalties.total_penalty;
		}

		// 7. Calculate Project Progress
		let newProgress = 0;
		if (tasks.length > 0) {
			const weightedProgress = tasks.reduce((sum, task) => {
				return sum + (Number(task.weight || 0) * Number(task.progress || 0) / 100);
			}, 0);
			newProgress = Math.min(100, Math.max(0, weightedProgress));
		}

		// 8. Calculate Profit Margin
		let profitMargin = null;
		let totalCost = totalActualLaborCost + totalActualMaterialCost + actualOverhead;
		if (project.budget > 0) {
			profitMargin = ((project.budget - totalCost) / project.budget) * 100;
		}

		// 9. Update Project Totals
		await client.query(
			`UPDATE projects SET 
				actual_labor_cost = $1,
				actual_material_cost = $2,
				actual_overhead_cost = $3,
				actual_profit_margin = $4,
				progress = $5
			 WHERE company_id = $6 AND project_id = $7`,
			[totalActualLaborCost, totalActualMaterialCost, actualOverhead, profitMargin, newProgress, companyId, projectId]
		);
	}
};
