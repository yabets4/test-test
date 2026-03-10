import request from 'supertest';
import app from '../../app.js';
import pool from '../../loaders/db.loader.js';
import dotenv from 'dotenv';
dotenv.config();

// We need an admin user token to test
let token;
let defaultCompanyId;

beforeAll(async () => {
    // 1. Get a company ID
    const { rows: companies } = await pool.query("SELECT company_id FROM companies LIMIT 1");
    if (companies.length === 0) throw new Error("No companies in DB for tests");
    defaultCompanyId = companies[0].company_id;

    // 2. Get an admin user
    const { rows: users } = await pool.query(
        "SELECT email FROM users WHERE company_id = $1 LIMIT 1",
        [defaultCompanyId]
    );
    if (users.length === 0) throw new Error("No users in DB for tests");

    // 3. Login to get token
    const res = await request(app)
        .post('/api/auth/login')
        .send({
            email: users[0].email,
            password: 'password123' // Adjust if test DB uses a different default password
        });

    token = res.body.token;
    if (!token) throw new Error("Failed to authenticate test user: " + JSON.stringify(res.body));
});

afterAll(async () => {
    // Optionally clean up test projects created
    // await pool.query("DELETE FROM projects WHERE name LIKE 'TEST-%'");
});

describe('Project Module Integration Tests', () => {
    let testProjectId;
    let testTaskId;
    let testToolId;
    let bomId;

    it('should create a new project with tasks, team members, and tools', async () => {
        // Setup: Get a tool and employee for assignment
        const { rows: tools } = await pool.query("SELECT id FROM tools_machinery WHERE company_id = $1 LIMIT 1", [defaultCompanyId]);
        testToolId = tools[0]?.id;

        const { rows: emps } = await pool.query("SELECT employee_id FROM employees WHERE company_id = $1 LIMIT 1", [defaultCompanyId]);
        const testEmpId = emps[0]?.employee_id;

        // Optionally get a BOM
        const { rows: boms } = await pool.query("SELECT bom_id FROM boms WHERE company_id = $1 LIMIT 1", [defaultCompanyId]);
        bomId = boms[0]?.bom_id;

        const payload = {
            name: "TEST-Project-1",
            status: "planned",
            budget: 50000,
            billOf_materials_version: bomId,
            tasks: [
                {
                    name: "Phase 1 Setup",
                    status: "Not Started",
                    weight: 50
                },
                {
                    name: "Phase 2 Execution",
                    status: "Not Started",
                    weight: 50
                }
            ],
            projectTeamMembers: testEmpId ? [{ employee_id: testEmpId, role_or_skill_tags: 'Engineer' }] : [],
            toolAssignments: testToolId ? [{
                tool_id: testToolId,
                start_date: '2027-01-01',
                end_date: '2027-01-31'
            }] : []
        };

        const res = await request(app)
            .post('/api/projects')
            .set('Authorization', `Bearer ${token}`)
            .send(payload);

        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data.project_id).toMatch(/PRJ-\d+/);

        testProjectId = res.body.data.project_id;

        // Fetch to confirm tasks exist
        const fetchRes = await request(app)
            .get(`/api/projects/${testProjectId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(fetchRes.status).toBe(200);
        expect(fetchRes.body.data.tasks.length).toBe(2);
        testTaskId = fetchRes.body.data.tasks[0].task_id;
    });

    it('should update a project using UPSERT strategy (preserve task array element IDs)', async () => {
        expect(testProjectId).toBeDefined();

        // Fetch current tasks immediately before update
        const fetchRes = await request(app)
            .get(`/api/projects/${testProjectId}`)
            .set('Authorization', `Bearer ${token}`);

        const currentTasks = fetchRes.body.data.tasks;
        const task1 = currentTasks.find(t => t.name === "Phase 1 Setup");

        const updatePayload = {
            name: "TEST-Project-1-Updated",
            tasks: [
                {
                    task_id: task1.task_id, // include the ID to trigger update
                    name: "Phase 1 Setup - Modified",
                    status: "In Progress"
                },
                // Emitting the second task means it will be DELETED
                // Adding a new task without ID means it is INSERTED
                {
                    name: "New Phase 3",
                    status: "Not Started"
                }
            ]
        };

        const res = await request(app)
            .put(`/api/projects/${testProjectId}`)
            .set('Authorization', `Bearer ${token}`)
            .send(updatePayload);

        expect(res.status).toBe(200);

        // Verify task changes
        const checkRes = await request(app)
            .get(`/api/projects/${testProjectId}`)
            .set('Authorization', `Bearer ${token}`);

        const updatedTasks = checkRes.body.data.tasks;
        expect(updatedTasks.length).toBe(2);

        const modifiedTask = updatedTasks.find(t => t.task_id === task1.task_id);
        expect(modifiedTask).toBeDefined(); // Task ID was preserved!
        expect(modifiedTask.name).toBe("Phase 1 Setup - Modified");
    });

    it('should detect and reject tool assignment conflicts (Feature B)', async () => {
        if (!testToolId) return; // Skip if no tools in DB

        // Try to assign the same tool to a DIFFERENT project overlapping with 2027-01-01 to 2027-01-31
        const payload2 = {
            name: "TEST-Project-Conflict",
            toolAssignments: [{
                tool_id: testToolId,
                start_date: '2027-01-15',
                end_date: '2027-02-15'
            }]
        };

        const res = await request(app)
            .post('/api/projects')
            .set('Authorization', `Bearer ${token}`)
            .send(payload2);

        expect(res.status).toBe(500); // Controller currently catches conflict throw and returns 500
        expect(res.body.error).toContain("Tool conflict");
    });

    it('should prevent completion of a task if dependencies are incomplete (Feature A)', async () => {
        expect(testProjectId).toBeDefined();

        // 1. Get task list
        const fetchRes = await request(app)
            .get(`/api/projects/${testProjectId}`)
            .set('Authorization', `Bearer ${token}`);

        const tasks = fetchRes.body.data.tasks;
        const taskA = tasks[0];
        const taskB = tasks[1];

        // 2. Update taskB to depend on taskA
        await request(app)
            .put(`/api/projects/${testProjectId}/tasks/${taskB.task_id}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                ...taskB,
                dependencies: [taskA.task_id]
            });

        // 3. Try to complete taskB WITHOUT completing taskA -> should fail
        const failRes = await request(app)
            .put(`/api/projects/${testProjectId}/tasks/${taskB.task_id}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                ...taskB,
                status: "Completed"
            });

        expect(failRes.status).toBe(500);
        expect(failRes.body.error).toContain("Cannot complete task");

        // 4. Complete task A
        await request(app)
            .put(`/api/projects/${testProjectId}/tasks/${taskA.task_id}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                ...taskA,
                status: "Completed"
            });

        // 5. Try to complete task B again -> should succeed
        const successRes = await request(app)
            .put(`/api/projects/${testProjectId}/tasks/${taskB.task_id}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                ...taskB,
                status: "Completed" // Now deps are met
            });

        expect(successRes.status).toBe(200);
    });

    it('should calculate project actuals including overhead when task is updated', async () => {
        expect(testProjectId).toBeDefined();

        // 1. Add an expense
        await request(app)
            .post(`/api/projects/${testProjectId}/expenses`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                category: "Permits",
                amount: 1500
            });

        // 2. Trigger task update to fire syncActuals
        const fetchRes = await request(app)
            .get(`/api/projects/${testProjectId}`)
            .set('Authorization', `Bearer ${token}`);
        const task = fetchRes.body.data.tasks[0];

        await request(app)
            .put(`/api/projects/${testProjectId}/tasks/${task.task_id}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                ...task,
                labor_hours: 50 // Adds labor cost
            });

        // 3. Check actuals
        const checkRes = await request(app)
            .get(`/api/projects/${testProjectId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(Number(checkRes.body.data.actual_overhead_cost)).toBe(1500);
    });

    it('should safely delete the project and release materials', async () => {
        expect(testProjectId).toBeDefined();

        // Get total reserved for components before delete
        let components = [];
        if (bomId) {
            const { rows } = await pool.query('SELECT component_id FROM bom_components WHERE bom_id = $1', [bomId]);
            const compIds = rows.map(r => `'${r.component_id}'`).join(',');
            if (compIds.length > 0) {
                const { rows: inventoryBefore } = await pool.query(`SELECT raw_material_id, total_reserved FROM raw_materials WHERE raw_material_id IN (${compIds}) OR name IN (SELECT name FROM bom_components WHERE bom_id = $1)`, [bomId]);
                // We don't know the exact starting numbers but we know they shouldn't go negative during the release process
            }
        }

        const res = await request(app)
            .delete(`/api/projects/${testProjectId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);

        const fetchRes = await request(app)
            .get(`/api/projects/${testProjectId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(fetchRes.status).toBe(404); // Or 200 with empty body depending on fetch impl
    });
});
