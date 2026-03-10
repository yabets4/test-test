-- 1. Reservation Ledger (Traceable Project Scoped Reservations)
CREATE TABLE IF NOT EXISTS product_material_reservations (
    id              BIGSERIAL PRIMARY KEY,
    company_id      VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    raw_material_id VARCHAR(50) NOT NULL,
    batch_id        VARCHAR(50) NOT NULL,     -- which batch was reserved (FIFO)
    reference_type  VARCHAR(30) NOT NULL,     -- 'PROJECT'
    reference_id    VARCHAR(64) NOT NULL,     -- project_id
    quantity        NUMERIC(14,4) NOT NULL,
    reserved_at     TIMESTAMP DEFAULT NOW(),
    released_at     TIMESTAMP,
    status          VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Released', 'Consumed', 'Issued')),
    FOREIGN KEY (company_id, raw_material_id) REFERENCES raw_materials(company_id, raw_material_id),
    FOREIGN KEY (company_id, batch_id) REFERENCES raw_material_batches(company_id, batch_id) ON DELETE CASCADE
);

-- 2. State Machine: Add 'issued' column to batch for WIP tracking
ALTER TABLE raw_material_batches ADD COLUMN IF NOT EXISTS quantity_issued NUMERIC(14,4) NOT NULL DEFAULT 0;

-- 3. Optimization Indexes
CREATE INDEX IF NOT EXISTS idx_batch_reservations ON product_material_reservations(company_id, raw_material_id, status);
CREATE INDEX IF NOT EXISTS idx_ref_reservations ON product_material_reservations(company_id, reference_type, reference_id);
