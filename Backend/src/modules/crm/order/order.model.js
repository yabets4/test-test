import pool from "../../../loaders/db.loader.js";

export const OrderModel = {
  async getLeadsWithQuotes(companyId) {
    try {
      // 1. Fetch all potential ordering entities (Leads and Customers)
      const entitiesQuery = `
        SELECT 
          lead_id as id,
          customer_id as converted_to,
          'Lead' as type,
          name,
          billing_address as address,
          email,
          primary_phone as phone
        FROM leads
        WHERE company_id = $1
        UNION ALL
        SELECT 
          customer_id as id,
          NULL as converted_to,
          'Customer' as type,
          name,
          billing_address as address,
          email,
          phone
        FROM customer_profiles
        WHERE company_id = $1
        ORDER BY name ASC
      `;
      const { rows: entities } = await pool.query(entitiesQuery, [companyId]);

      // 2. Fetch all relevant quotes for the company (Accepted only), joining with opportunities for context
      const quotesQuery = `
        SELECT q.*, o.title as opportunity_name 
        FROM quotes q
        LEFT JOIN opportunities o ON q.company_id = o.company_id AND q.opportunity_id = o.opportunity_id
        WHERE q.company_id = $1 
          AND (q.lead_id IS NOT NULL OR q.customer_id IS NOT NULL) 
          AND q.status IN ('Accepted', 'Approved') 
        ORDER BY q.created_at DESC
      `;
      const { rows: quotes } = await pool.query(quotesQuery, [companyId]);

      // 3. Fetch all quote items for the company
      const quoteItemsQuery = `
        SELECT * 
        FROM quote_items 
        WHERE company_id = $1
      `;
      const { rows: quoteItems } = await pool.query(quoteItemsQuery, [companyId]);

      // 4. Create a map of items by quote_id
      const itemsByQuote = quoteItems.reduce((acc, item) => {
        if (!acc[item.quote_id]) {
          acc[item.quote_id] = [];
        }
        acc[item.quote_id].push(item);
        return acc;
      }, {});

      // 5. Create a map of quotes (with their items) by entity ID
      // Improved logic: If a quote has a customer_id, it is primarily tied to that.
      // If a lead has been converted, it will have a customer_id in the 'leads' table.
      const quotesByEntity = quotes.reduce((acc, quote) => {
        // Map to ALL available IDs to ensure selection works from both Lead and Customer perspectives
        const ids = [quote.customer_id, quote.lead_id].filter(Boolean);

        ids.forEach(entityId => {
          if (!acc[entityId]) acc[entityId] = [];

          // Only attach items if not already attached
          if (!quote.items) {
            quote.items = itemsByQuote[quote.quote_id] || [];
          }
          acc[entityId].push(quote);
        });
        return acc;
      }, {});

      // 6. Combine entities with their quotes, handling lead->customer conversion mapping
      const leads = entities.filter(e => e.type === 'Lead');

      return entities.map(entity => {
        let entityQuotes = [...(quotesByEntity[entity.id] || [])];

        // If it's a customer, also check all leads to see if any were converted to THIS customer
        if (entity.type === 'Customer') {
          // Match by explicit conversion ID OR by unique identifiers (email/phone)
          const matchingLeads = leads.filter(l =>
            l.converted_to === entity.id ||
            (l.email && l.email === entity.email) ||
            (l.phone && l.phone === entity.phone)
          );

          matchingLeads.forEach(ml => {
            const leadQuotes = quotesByEntity[ml.id] || [];
            // Merge quotes that aren't already there (by quote_id)
            leadQuotes.forEach(lq => {
              if (!entityQuotes.find(eq => eq.quote_id === lq.quote_id)) {
                entityQuotes.push(lq);
              }
            });
          });
        }

        return {
          ...entity,
          quotes: entityQuotes
        };
      });
    } catch (error) {
      console.error('Error fetching leads with quotes:', error);
      throw new Error('Could not fetch leads with quotes');
    }
  },

  /**
   * Creates a new sales order and its associated items in a transaction.
   * @param {string} companyId - The ID of the company.
   * @param {object} data - The order data.
   * @returns {Promise<object>} The newly created order with its items.
   */
  async create(companyId, data) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Get and increment the next order number
      const { rows: companyRows } = await client.query(
        `UPDATE companies SET next_order_number = next_order_number + 1 WHERE company_id = $1 RETURNING next_order_number`,
        [companyId]
      );
      const orderNumber = companyRows[0].next_order_number;
      const order_id = `ORD-${String(orderNumber).padStart(3, '0')}`;

      // 2. Create the main order record
      const orderQuery = `
          INSERT INTO orders (company_id, order_id, quote_id, opportunity_id, lead_id, customer_id, status, order_date, delivery_date, total_amount, notes)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *;
      `;
      const orderValues = [
        companyId,
        order_id,
        data.quote_id,
        data.opportunity_id || null,
        data.lead_id,
        data.customer_id || (data.lead_id && data.lead_id.startsWith('CUS-') ? data.lead_id : null),
        data.status || 'Pending',
        // support both camelCase and snake_case from the payload
        data.orderDate || data.order_date,
        (data.delivery_date ?? data.deliveryDate) || null,
        data.total_amount || data.totalAmount || 0,
        // persist either `notes` or `specialInstructions` from the payload
        data.notes ?? data.specialInstructions ?? null
      ];
      const { rows: orderRows } = await client.query(orderQuery, orderValues);
      const newOrder = orderRows[0];

      // 2.5. Create order attachments (if any)
      const createdAttachments = [];
      if (data.attachments && data.attachments.length > 0) {
        for (const att of data.attachments) {
          const attQuery = `
            INSERT INTO crm_attachments (company_id, entity_type, entity_id, file_url, description)
            VALUES ($1, 'Order', $2, $3, $4)
            RETURNING *;
          `;
          const attValues = [companyId, order_id, att.file_url, att.description || null];
          const { rows: attRows } = await client.query(attQuery, attValues);
          createdAttachments.push(attRows[0]);
        }
      }

      // 3. Create the order items
      const createdItems = [];
      if (data.orderItems && data.orderItems.length > 0) {
        for (const item of data.orderItems) {
          const itemQuery = `
            INSERT INTO order_items (company_id, order_id, quote_id, product_id, sku, product_name, quantity, unit_price, description)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *;
          `;
          const itemValues = [
            companyId, order_id, data.quote_id, item.productId || item.product_id || null, item.sku || null, item.name, item.quantity, item.unit_price, item.description || null
          ];
          const { rows: itemRows } = await client.query(itemQuery, itemValues);
          createdItems.push(itemRows[0]);
        }
      }

      await client.query('COMMIT');
      newOrder.items = createdItems;
      newOrder.attachments = createdAttachments;
      return newOrder;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error creating order:', error);
      throw new Error('Could not create order');
    } finally {
      client.release();
    }
  },

  /**
   * Fetches all orders for a company.
   * @param {string} companyId - The ID of the company.
   * @returns {Promise<Array>} A list of all orders.
   */
  async findAll(companyId) {
    // Fetch all orders and attach their order_items in a single follow-up query
    const query = `
      SELECT o.*,
      COALESCE(cp.name, l.name) as customer_name,
      opp.title as opportunity_name
      FROM orders o
      LEFT JOIN leads l ON o.company_id = l.company_id AND o.lead_id = l.lead_id
      LEFT JOIN customer_profiles cp ON o.company_id = cp.company_id AND o.customer_id = cp.customer_id
      LEFT JOIN opportunities opp ON o.company_id = opp.company_id AND o.opportunity_id = opp.opportunity_id
      WHERE o.company_id = $1 ORDER BY o.created_at DESC
    `;
    const { rows } = await pool.query(query, [companyId]);

    // Fetch all order items for this company and group them by order_id
    const { rows: itemRows } = await pool.query(
      'SELECT * FROM order_items WHERE company_id = $1 ORDER BY id',
      [companyId]
    );

    const itemsByOrder = itemRows.reduce((acc, item) => {
      if (!acc[item.order_id]) acc[item.order_id] = [];
      acc[item.order_id].push(item);
      return acc;
    }, {});

    // Fetch all order attachments for this company
    const { rows: attachmentRows } = await pool.query(
      "SELECT * FROM crm_attachments WHERE company_id = $1 AND entity_type = 'Order' ORDER BY id",
      [companyId]
    );

    const attachmentsByOrder = attachmentRows.reduce((acc, att) => {
      if (!acc[att.entity_id]) acc[att.entity_id] = [];
      acc[att.entity_id].push(att);
      return acc;
    }, {});

    // Attach items and attachments array (empty if none) to each order row
    return rows.map(order => ({
      ...order,
      items: itemsByOrder[order.order_id] || [],
      attachments: attachmentsByOrder[order.order_id] || []
    }));
  },


  async findById(companyId, orderId) {
    const query = `
      SELECT o.*,
      COALESCE(cp.name, l.name) as customer_name,
      opp.title as opportunity_name
      FROM orders o
      LEFT JOIN leads l ON o.company_id = l.company_id AND o.lead_id = l.lead_id
      LEFT JOIN customer_profiles cp ON o.company_id = cp.company_id AND o.customer_id = cp.customer_id
      LEFT JOIN opportunities opp ON o.company_id = opp.company_id AND o.opportunity_id = opp.opportunity_id
      WHERE o.company_id = $1 AND o.order_id = $2`;
    const { rows: orderRows } = await pool.query(query, [companyId, orderId]);
    if (orderRows.length === 0) {
      return null;
    }
    const order = orderRows[0];

    const { rows: itemRows } = await pool.query('SELECT * FROM order_items WHERE company_id = $1 AND order_id = $2 ORDER BY id', [companyId, orderId]);
    order.items = itemRows;

    const { rows: attachmentRows } = await pool.query(
      "SELECT * FROM crm_attachments WHERE company_id = $1 AND entity_type = 'Order' AND entity_id = $2 ORDER BY id",
      [companyId, orderId]
    );
    order.attachments = attachmentRows;

    // Fetch payments from finance module
    const { rows: paymentRows } = await pool.query(
      "SELECT id, amount, payment_date as date, method as payment_method, reference FROM ar_payments WHERE company_id = $1 AND order_id = $2 ORDER BY created_at DESC",
      [companyId, orderId]
    );
    order.payments = paymentRows;

    return order;
  },

  async update(companyId, orderId, data) {
    // Full update with transactional handling of items.
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const { status, delivery_date, total_amount, order_date, quote_id } = data;
      // Helper: convert empty string -> null to avoid invalid date/number input for Postgres
      const toNullIfEmpty = (v) => (v === '' ? null : v);

      // Only overwrite `notes` when the payload explicitly includes `notes` or `specialInstructions`.
      const hasNotesInPayload = Object.prototype.hasOwnProperty.call(data, 'notes') || Object.prototype.hasOwnProperty.call(data, 'specialInstructions');
      const notesParam = hasNotesInPayload ? (data.notes ?? data.specialInstructions ?? null) : null;
      // Support delivery_date provided as camelCase or snake_case and normalize empty string to null
      const deliveryDateRaw = (data.delivery_date ?? data.deliveryDate);
      const deliveryDateParam = toNullIfEmpty(deliveryDateRaw ?? null);
      // Support total amount provided as camelCase or snake_case and only overwrite when included
      const hasTotalInPayload = Object.prototype.hasOwnProperty.call(data, 'totalAmount') || Object.prototype.hasOwnProperty.call(data, 'total_amount');
      const totalAmountRaw = (data.totalAmount ?? data.total_amount);
      const totalAmountParam = hasTotalInPayload ? (toNullIfEmpty(totalAmountRaw) !== null ? Number(totalAmountRaw) : null) : null;

      const { rows } = await client.query(
        `UPDATE orders SET
    status = COALESCE($3, status),
      delivery_date = COALESCE($4, delivery_date),
      total_amount = COALESCE($5, total_amount),
      order_date = COALESCE($6, order_date),
      notes = COALESCE($7, notes),
      opportunity_id = COALESCE($8, opportunity_id),
      updated_at = NOW()
         WHERE company_id = $1 AND order_id = $2
    RETURNING * `,
        [
          companyId,
          orderId,
          status,
          deliveryDateParam,
          totalAmountParam,
          order_date,
          notesParam,
          data.opportunity_id
        ]
      );

      if (rows.length === 0) {
        await client.query('ROLLBACK');
        return null;
      }

      // 3. Reconcile order items if provided
      const incomingItems = data.items && data.items.length ? data.items : (data.orderItems || []);
      const createdItems = [];
      if (incomingItems && incomingItems.length > 0) {
        // Remove existing items for this order
        await client.query('DELETE FROM order_items WHERE company_id = $1 AND order_id = $2', [companyId, orderId]);

        for (const item of incomingItems) {
          const itemQuery = `
            INSERT INTO order_items(company_id, order_id, quote_id, product_id, sku, product_name, quantity, unit_price, description)
    VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *;
    `;
          const itemValues = [
            companyId,
            orderId,
            item.quote_id || quote_id || data.quote_id || null,
            item.productId || item.product_id || null,
            item.sku || null,
            item.product_name || item.name || item.item || null,
            item.quantity ?? item.qty ?? 1,
            item.unit_price ?? item.price ?? 0,
            item.description || null,
          ];
          const { rows: itemRows } = await client.query(itemQuery, itemValues);
          createdItems.push(itemRows[0]);
        }
      }

      // 4. Handle order attachments (delete and re-insert or sync)
      const createdAttachments = [];
      if (data.attachments) {
        await client.query("DELETE FROM crm_attachments WHERE company_id = $1 AND entity_type = 'Order' AND entity_id = $2", [companyId, orderId]);
        if (data.attachments.length > 0) {
          for (const att of data.attachments) {
            const attQuery = `
              INSERT INTO crm_attachments(company_id, entity_type, entity_id, file_url, description)
    VALUES($1, 'Order', $2, $3, $4)
    RETURNING *;
    `;
            const attValues = [companyId, orderId, att.file_url, att.description || null];
            const { rows: attRows } = await client.query(attQuery, attValues);
            createdAttachments.push(attRows[0]);
          }
        }
      }

      await client.query('COMMIT');

      // Build updated order object (include items & attachments)
      const updatedOrder = rows[0];
      updatedOrder.items = createdItems.length ? createdItems : (await (async () => {
        const { rows: itemRows } = await pool.query('SELECT * FROM order_items WHERE company_id = $1 AND order_id = $2 ORDER BY id', [companyId, orderId]);
        return itemRows;
      })());
      updatedOrder.attachments = createdAttachments.length ? createdAttachments : (await (async () => {
        const { rows: attRows } = await pool.query("SELECT * FROM crm_attachments WHERE company_id = $1 AND entity_type = 'Order' AND entity_id = $2 ORDER BY id", [companyId, orderId]);
        return attRows;
      })());

      return updatedOrder;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error updating order with items:', error);
      throw new Error('Could not update order');
    } finally {
      client.release();
    }
  },

  async remove(companyId, orderId) {
    const { rowCount } = await pool.query(
      'DELETE FROM orders WHERE company_id = $1 AND order_id = $2',
      [companyId, orderId]
    );
    return rowCount > 0;
  }
};