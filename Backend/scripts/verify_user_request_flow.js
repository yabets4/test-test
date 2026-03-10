import pool from '../src/loaders/db.loader.js';
import { LeadsModel } from '../src/modules/crm/lead/lead.model.js';
import { CustomersModel } from '../src/modules/crm/customer/customer.model.js';
import { OpportunityModel } from '../src/modules/crm/opportunity/opportunity.model.js';
import { QuoteModel } from '../src/modules/crm/quote/quote.model.js';
import { OrderModel } from '../src/modules/crm/order/order.model.js';

async function testFlow() {
    const client = await pool.connect();
    try {
        const companyId = 'comp-006';
        const userId = 'USR-02';

        console.log(`Starting Flow for Company: ${companyId}, User: ${userId}`);

        // 0. Ensure Company Exists
        console.log('0. Checking Company...');
        const checkComp = await client.query('SELECT 1 FROM companies WHERE company_id = $1', [companyId]);
        if (checkComp.rowCount === 0) {
            console.log('   Company not found, creating dummy company...');
            await client.query(`
                INSERT INTO companies (company_id, company_name, phone_number, plan, next_lead_number, next_customer_number, next_quote_number, next_order_number, next_opportunity_number) 
                VALUES ($1, 'Test Company 006', '123123', 'Pro', 1, 1, 1, 1, 1)
            `, [companyId]);
        }

        // Force update counters to avoid collision from previous runs
        await client.query(`
            UPDATE companies 
            SET next_lead_number = GREATEST(next_lead_number, 100),
                next_customer_number = GREATEST(next_customer_number, 100),
                next_opportunity_number = GREATEST(next_opportunity_number, 100),
                next_quote_number = GREATEST(next_quote_number, 100),
                next_order_number = GREATEST(next_order_number, 100)
            WHERE company_id = $1
        `, [companyId]);

        // 1. Create Lead
        const rnd = Math.floor(Math.random() * 10000);
        const phone = `0911${String(rnd).padStart(4, '0')}00`; // Randomize phone to avoid unique constraint
        console.log(`1. Creating Lead (Phone: ${phone})...`);

        const newLead = await LeadsModel.insert(companyId, {
            lead_type: 'Individual',
            name: `Flow Test Lead ${rnd}`,
            primary_phone: phone,
            email: `flow${rnd}@test.com`,
            assigned_to: userId,
            lead_source: 'Website',
            status: 'New',
            priority: 'High',
            service_requested: 'Full ERP Verification'
        });

        if (!newLead) throw new Error("Lead creation failed");
        console.log('   Lead Created:', newLead.lead_id);


        // 2. Convert to Customer
        console.log('2. Creating Customer (Converting)...');
        const newCustomer = await CustomersModel.insert(companyId, {
            name: `Flow Test Customer ${rnd}`,
            customer_type: 'Individual',
            email: `flow${rnd}@test.com`,
            phone: phone,
            billing_address: 'Addis Ababa',
            shipping_address: 'Addis Ababa',
            lead_id: newLead.lead_id // Pass Lead ID to convert
        });
        console.log('   Customer Created:', newCustomer.customer_id);

        // 3. Create Opportunity
        console.log('3. Creating Opportunity...');
        const opp = await OpportunityModel.create(companyId, {
            customer_id: newCustomer.customer_id,
            name: `Big Deal ${rnd}`,
            lead_source: 'Referral',
            stage: 'Qualification',
            probability: 50,
            expected_value: 100000,
            currency: 'ETB',
            expected_close_date: new Date(Date.now() + 86400000).toISOString().split('T')[0]
        });
        console.log('   Opportunity Created:', opp.opportunity_id);

        // 4. Create Quote
        console.log('4. Creating Quote...');
        const quote = await QuoteModel.insert(companyId, {
            lead_id: newLead.lead_id, // Link to original Lead
            customer_id: newCustomer.customer_id,
            opportunity_id: opp.opportunity_id,
            service_inquired: 'Implementation',
            status: 'Draft',
            expiration_date: new Date(Date.now() + 86400000 * 30),
            payment_terms: '50/50',
            delivery_terms: 'Remote',
            items: [
                { name: 'Setup Fee', quantity: 1, unit_price: 50000, description: 'Initial Setup', sku: 'SKU-SETUP', product_id: 'PROD-SETUP-001' },
                { name: 'License', quantity: 10, unit_price: 5000, description: 'Per User', sku: 'SKU-LIC', product_id: 'PROD-LIC-002' }
            ]
        });
        console.log(`   Quote Created: ${quote.quote_id}`);
        console.log('   Quote Items:', JSON.stringify(quote.items.map(i => ({
            name: i.product_name || i.name,
            sku: i.sku,
            product_id: i.product_id,
            qty: i.quantity,
            price: i.unit_price
        })), null, 2));

        // 5. Create Order
        console.log('5. Creating Order...');
        const orderData = {
            quote_id: quote.quote_id,
            lead_id: newLead.lead_id, // Link to original Lead
            customer_id: newCustomer.customer_id,
            status: 'Pending',
            orderDate: new Date(),
            totalAmount: 100000,
            orderItems: quote.items.map(item => ({
                name: item.product_name || item.name,
                quantity: item.quantity,
                unit_price: item.unit_price,
                productId: item.product_id,
                sku: item.sku
            }))
        };

        const order = await OrderModel.create(companyId, orderData);
        console.log(`   Order Created: ${order.order_id}`);
        console.log('   Order Items:', JSON.stringify(order.items.map(i => ({
            name: i.product_name,
            sku: i.sku,
            product_id: i.product_id || i.productId,
            qty: i.quantity
        })), null, 2));

        console.log('--- FLOW VERIFICATION SUCCESSFUL ---');

    } catch (e) {
        console.error("FLOW FAILED:", e);
        process.exit(1);
    } finally {
        client.release();
        process.exit(0);
    }
}

testFlow();
