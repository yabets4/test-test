CREATE TABLE IF NOT EXISTS assets (
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    asset_id VARCHAR(50) NOT NULL,                     -- e.g., ASSET-LATHE-001
    asset_name VARCHAR(255) NOT NULL,                 -- e.g., Industrial Lathe
    category VARCHAR(50) NOT NULL,                 
    location VARCHAR(50) NOT NULL,                 
    serial_number VARCHAR(100) NOT NULL,               
    status VARCHAR(50) NOT NULL,                   
    assigned_to VARCHAR(50),                       -- references employees table (optional)
    acquisition_date DATE NOT NULL,
    acquisition_value NUMERIC(14,2) NOT NULL,
    current_value NUMERIC(14,2),
    depreciation_method VARCHAR(50) NOT NULL,
    useful_life_years INT NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, asset_id)
);

CREATE INDEX IF NOT EXISTS idx_assets_company_status ON assets(company_id, status);
CREATE INDEX IF NOT EXISTS idx_assets_company_date ON assets(company_id, acquisition_date);
