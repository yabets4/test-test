import pool from '../../../loaders/db.loader.js';
import { appConfig } from '../../../config/index.js';
import jwt from 'jsonwebtoken';

export const AuthService = {
    async login(companyId, email, password) {
        // 1. Find customer by email and companyId
        const query = `
            SELECT c.company_id, c.customer_id, c.password_hash, cp.name, cp.customer_type, cp.email
            FROM customer_profiles cp
            JOIN customers c ON cp.company_id = c.company_id AND cp.customer_id = c.customer_id
            WHERE cp.email = $1 AND cp.company_id = $2
            LIMIT 1
        `;
        const { rows } = await pool.query(query, [email, companyId]);
        const customer = rows[0];

        if (!customer) {
            throw new Error('Invalid credentials');
        }

        // 2. Validate Password (simple check for now as per existing logic, todo: bcrypt)
        // In production this should be: await bcrypt.compare(password, customer.password_hash)
        if (customer.password_hash !== password) {
            throw new Error('Invalid credentials');
        }

        // 3. Generate Token
        const token = jwt.sign(
            {
                sub: customer.customer_id,
                company_id: customer.company_id,
                role: 'customer',
                customer_type: customer.customer_type,
            },
            appConfig.jwtSecret,
            { expiresIn: '24h' }
        );

        return {
            token,
            customer: {
                id: customer.customer_id,
                name: customer.name,
                email: customer.email,
                type: customer.customer_type
            }
        };
    },

    async register(companyId, data) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            const { email, password, name, phone, address, type } = data;

            // 1. Check if email already exists
            const checkQuery = `SELECT 1 FROM customer_profiles WHERE company_id = $1 AND email = $2`;
            const checkRes = await client.query(checkQuery, [companyId, email]);
            if (checkRes.rowCount > 0) {
                throw new Error('Email already registered');
            }

            // 2. Generate Customer ID
            const nextNumRes = await client.query(
                `UPDATE companies
                 SET next_customer_number = COALESCE(next_customer_number, 0) + 1
                 WHERE company_id = $1
                 RETURNING next_customer_number`,
                [companyId]
            );
            const nextNum = nextNumRes.rows[0].next_customer_number;
            const customerId = `CUS-${String(nextNum).padStart(2, "0")}`;

            // 3. Insert into customers (with password)
            await client.query(
                `INSERT INTO customers (company_id, customer_id, password_hash, status)
                 VALUES ($1, $2, $3, 'Active')`,
                [companyId, customerId, password] // Todo: hash password
            );

            // 4. Insert into customer_profiles
            await client.query(
                `INSERT INTO customer_profiles (
                    company_id, customer_id, email, name, phone, billing_address, customer_type, created_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
                [companyId, customerId, email, name, phone, address, type || 'Individual']
            );

            // 5. Create Lead (Optional but good for CRM tracking)
            // We can reuse LeadsService logic or just insert bare minimum here. 
            // For E-Commerce, the Customer entity is usually enough, but the CRM expects Leads for some flows.
            // Let's rely on the fact that existing CustomerModel doesn't auto-create leads unless converting.
            // But usually we want a Lead record too? 
            // Integrating: let's just create a Lead record so CRM users see the "New Signup".

            // Generate Lead ID
            const nextLeadRes = await client.query(
                `UPDATE companies
                 SET next_lead_number = COALESCE(next_lead_number, 0) + 1
                 WHERE company_id = $1
                 RETURNING next_lead_number`,
                [companyId]
            );
            const nextLeadNum = nextLeadRes.rows[0].next_lead_number;
            const leadId = `LED-${String(nextLeadNum).padStart(3, "0")}`;

            await client.query(
                `INSERT INTO leads (company_id, lead_id, customer_id, lead_type, status, source, created_at)
                 VALUES ($1, $2, $3, $4, 'New', 'Website', NOW())`,
                [companyId, leadId, customerId, type || 'Individual']
            );
            await client.query(
                `INSERT INTO leads_profile (company_id, lead_id, name, email, primary_phone, address, created_at)
                 VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
                [companyId, leadId, name, email, phone, address]
            );

            await client.query('COMMIT');

            // Auto-login after register
            return this.login(companyId, email, password);

        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    }
};
