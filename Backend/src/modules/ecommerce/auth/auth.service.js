import pool from '../../../loaders/db.loader.js';
import { appConfig } from '../../../config/index.js';
import jwt from 'jsonwebtoken';

export const AuthService = {
    async login(companyId, email, password) {
        // 1. Find LEAD by email and companyId (Not Customer yet, or Customer is linked)
        // We auth against LEADS now.
        const query = `
            SELECT l.company_id, l.lead_id, l.password_hash, l.name, l.lead_type as type, l.customer_id
            FROM leads l
            JOIN leads_profile lp ON l.company_id = lp.company_id AND l.lead_id = lp.lead_id
            WHERE l.email = $1 AND l.company_id = $2
            LIMIT 1
        `;
        const { rows } = await pool.query(query, [email, companyId]);
        const lead = rows[0];

        if (!lead) {
            throw new Error('Invalid credentials'); // User not found
        }

        // 2. Validate Password
        if (lead.password_hash !== password) {
            throw new Error('Invalid credentials');
        }

        // 3. Generate Token
        // Role is 'lead' initially. If customer_id exists, they effectively have 'customer' privileges too?
        // Let's stick to 'customer' role in token if we want them to access portal, 
        // OR change portal to accept 'lead'.
        // User request: "User will became a customer if he make orders".
        // So initially just a Lead.

        const token = jwt.sign(
            {
                sub: lead.lead_id, // Subject is Lead ID now
                company_id: lead.company_id,
                role: 'lead', // New role? Or treat as customer for portal access?
                // The portal routes check for auth. If we change role to 'lead', we ensure middlewares accept it.
                // Assuming middlewares check for valid token.
                customer_id: lead.customer_id, // Null if no order yet
                type: lead.type,
            },
            appConfig.jwtSecret,
            { expiresIn: '24h' }
        );

        return {
            token,
            user: {
                id: lead.lead_id,
                name: lead.name,
                email: email,
                type: lead.type,
                is_customer: !!lead.customer_id
            }
        };
    },

    async register(companyId, data) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            const { email, password, name, phone, address, type } = data;

            // 1. Check if email already exists in LEADs
            const checkQuery = `SELECT 1 FROM leads WHERE company_id = $1 AND email = $2`;
            const checkRes = await client.query(checkQuery, [companyId, email]);
            if (checkRes.rowCount > 0) {
                throw new Error('Email already registered');
            }

            // 2. Generate Lead ID
            const nextLeadRes = await client.query(
                `UPDATE companies
                 SET next_lead_number = COALESCE(next_lead_number, 0) + 1
                 WHERE company_id = $1
                 RETURNING next_lead_number`,
                [companyId]
            );
            const nextLeadNum = nextLeadRes.rows[0].next_lead_number;
            const leadId = `LED-${String(nextLeadNum).padStart(3, "0")}`;

            // 3. Insert into leads (with password)
            await client.query(
                `INSERT INTO leads (company_id, lead_id, customer_id, lead_type, name, email, primary_phone, created_at, password_hash)
                 VALUES ($1, $2, NULL, $3, $4, $5, $6, NOW(), $7)`,
                [companyId, leadId, type || 'Individual', name, email, phone, password]
            );

            // 4. Insert into leads_profile
            await client.query(
                `INSERT INTO leads_profile (
                    company_id, lead_id, 
                    service_requested, lead_source, assigned_to, status, created_at
                ) VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
                [
                    companyId, leadId,
                    'E-Commerce Signup', 'ecommerce', 'unassigned', 'New'
                ]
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
