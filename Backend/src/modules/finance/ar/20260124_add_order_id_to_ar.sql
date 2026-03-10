-- Add order_id to AR tables for integration with CRM Sales Orders
ALTER TABLE ar_invoices ADD COLUMN order_id VARCHAR(32);
ALTER TABLE ar_payments ADD COLUMN order_id VARCHAR(32);

-- Also add helpful indexes
CREATE INDEX idx_ar_invoices_order_id ON ar_invoices(order_id);
CREATE INDEX idx_ar_payments_order_id ON ar_payments(order_id);
