CREATE TABLE categories (
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    category_id VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    PRIMARY KEY (company_id, category_id)
);

CREATE TABLE units_of_measure (
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    uom_id VARCHAR(50) NOT NULL,
    name VARCHAR(50) NOT NULL,
    PRIMARY KEY (company_id, uom_id)
);

-- 1. Material Definition (MDF, Aluminum, etc.)
CREATE TABLE raw_materials (
    company_id             VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    raw_material_id        VARCHAR(50) NOT NULL,
    name                   VARCHAR(255) NOT NULL,
    category_id            VARCHAR(50),      
    uom_id                 VARCHAR(50),           
    uom                    VARCHAR(50), -- Legacy string support
    minimum_stock          NUMERIC(14,4) DEFAULT 0,
    reorder_point          NUMERIC(14,4) DEFAULT 0,
    reorder_quantity       NUMERIC(14,4) DEFAULT 0,
    supplier_id            VARCHAR(50),      
    last_consumption_at    TIMESTAMP,
    inventory_notes        TEXT,
    stock_integrity_status VARCHAR(50) DEFAULT 'Balanced',
    created_at             TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, raw_material_id),
    FOREIGN KEY (company_id, category_id) REFERENCES categories(company_id, category_id),
    FOREIGN KEY (company_id, uom_id) REFERENCES units_of_measure(company_id, uom_id)
);

-- 2. Material Variants (18mm, Grade A, Color Red)
CREATE TABLE raw_material_variants (
    company_id       VARCHAR(20) NOT NULL,
    variant_id       VARCHAR(50) NOT NULL,   
    raw_material_id  VARCHAR(50) NOT NULL,
    name             VARCHAR(100) NOT NULL,  -- e.g. "18mm", "Grade A"
    thickness        NUMERIC(10,2),
    grade            VARCHAR(50),
    color            VARCHAR(50),
    density          NUMERIC(10,2),
    width            NUMERIC(10,2),
    height           NUMERIC(10,2),
    notes            TEXT,
    created_at       TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (company_id, variant_id),
    FOREIGN KEY (company_id, raw_material_id)
        REFERENCES raw_materials(company_id, raw_material_id) ON DELETE CASCADE
);

-- 3. Physical Stock Batches (FIFO Lots)
CREATE TABLE raw_material_batches (
    company_id         VARCHAR(20)   NOT NULL,
    batch_id           VARCHAR(50)   NOT NULL,
    raw_material_id    VARCHAR(50)   NOT NULL,
    variant_id         VARCHAR(50),              
    supplier_id        VARCHAR(50),
    location_id        INTEGER       REFERENCES locations(id),
    quantity_received  NUMERIC(14,4) NOT NULL,
    quantity_available NUMERIC(14,4) NOT NULL DEFAULT 0,
    quantity_reserved  NUMERIC(14,4) NOT NULL DEFAULT 0,
    unit_cost          NUMERIC(14,4) NOT NULL,
    received_date      DATE          NOT NULL DEFAULT CURRENT_DATE,
    expiry_date        DATE,
    lot_number         VARCHAR(100),
    purchase_order_ref VARCHAR(100),
    status             VARCHAR(20)   NOT NULL DEFAULT 'active', -- active, depleted, recalled, quarantine
    notes              TEXT,
    created_at         TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (company_id, batch_id),
    FOREIGN KEY (company_id, raw_material_id)
        REFERENCES raw_materials(company_id, raw_material_id) ON DELETE CASCADE,
    FOREIGN KEY (company_id, variant_id)
        REFERENCES raw_material_variants(company_id, variant_id) ON DELETE SET NULL
);

CREATE TABLE raw_materials_profile (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    raw_material_id VARCHAR(50) NOT NULL,
    description TEXT,
    specifications TEXT,
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id, raw_material_id)
        REFERENCES raw_materials(company_id, raw_material_id)
        ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_raw_materials_integrity ON raw_materials(company_id, stock_integrity_status);
CREATE INDEX IF NOT EXISTS idx_batches_fifo ON raw_material_batches(company_id, raw_material_id, received_date);
CREATE INDEX IF NOT EXISTS idx_batches_active ON raw_material_batches(company_id, status);

-- Partial index for blazing fast FIFO selection
CREATE INDEX IF NOT EXISTS idx_batches_active_fifo
    ON raw_material_batches(company_id, raw_material_id, received_date)
    WHERE status = 'active' AND quantity_available > 0;
