import pool from '../src/loaders/db.loader.js';

async function verifyFlow() {
    const client = await pool.connect();
    try {
        console.log('Starting CRM Architecture Verification...');
        await client.query('BEGIN');

        const { rows: companyRows } = await client.query('SELECT company_id FROM companies LIMIT 1');
        if (companyRows.length === 0) throw new Error('No company found for testing');
        const companyId = companyRows[0].company_id;

        // 1. Create a Customer
        console.log('1. Creating Customer...');
        const cusId = `CUS-${Date.now().toString().slice(-6)}`;
        await client.query(
            `INSERT INTO customers (company_id, customer_id) VALUES ($1, $2)`,
            [companyId, cusId]
        );
        await client.query(
            `INSERT INTO customer_profiles (
        company_id, customer_id, name, customer_type,
        billing_address, shipping_address, email, phone
      ) VALUES ($1, $2, 'Test Customer', 'Individual', '123 Test St', '123 Test St', 'test@example.com', '555-0100')`,
            [companyId, cusId]
        );
        console.log('   Customer created:', cusId);

        // 2. Create Opportunity
        console.log('2. Creating Opportunity...');
        const { rows: oppRows } = await client.query(
            `INSERT INTO opportunities (company_id, opportunity_id, customer_id, name, stage)
       VALUES ($1, $2, $3, 'Test Opp', 'Prospecting') RETURNING *`,
            [companyId, `OPP-${Date.now().toString().slice(-6)}`, cusId]
        );
        const opp = oppRows[0];
        console.log('   Opportunity created:', opp.opportunity_id);

        // 3. Create Quote linked to Opp & Cus
        console.log('3. Creating Quote...');
        const { rows: quoteRows } = await client.query(
            `INSERT INTO quotes (company_id, quote_id, customer_id, opportunity_id, status, service_inquired, expiration_date, payment_terms, delivery_terms)
       VALUES ($1, $2, $3, $4, 'Draft', 'Test Service', NOW() + INTERVAL '30 days', 'Net 30', 'EXW') RETURNING *`,
            [companyId, `QUO-${Date.now().toString().slice(-6)}`, cusId, opp.opportunity_id]
        );
        const quote = quoteRows[0];
        console.log('   Quote created:', quote.quote_id);

        // 4. Create Order linked to Cus & Quote
        console.log('4. Creating Order...');
        const { rows: orderRows } = await client.query(
            `INSERT INTO orders (company_id, order_id, customer_id, quote_id, status)
       VALUES ($1, $2, $3, $4, 'Pending') RETURNING *`,
            [companyId, `ORD-${Date.now().toString().slice(-6)}`, cusId, quote.quote_id]
        );
        const order = orderRows[0];
        console.log('   Order created:', order.order_id);

        // Verification Checks
        if (quote.customer_id !== cusId) throw new Error('Quote Customer ID mismatch');
        if (quote.opportunity_id !== opp.opportunity_id) throw new Error('Quote Opportunity ID mismatch');
        if (order.customer_id !== cusId) throw new Error('Order Customer ID mismatch');
        if (order.quote_id !== quote.quote_id) throw new Error('Order Quote ID mismatch');

        console.log('VERIFICATION SUCCESSFUL: All links are correct.');

        await client.query('ROLLBACK'); // Rollback so we don't pollute DB
        console.log('Test data rolled back.');

    } catch (err) {
        console.error('Verification FAILED:', err);
        await client.query('ROLLBACK');
        process.exit(1);
    } finally {
        client.release();
        process.exit(0);
    }
}

verifyFlow();
