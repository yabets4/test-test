CREATE TABLE assets (
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    asset_id VARCHAR(50) NOT NULL,                     
    asset_name VARCHAR(255) NOT NULL,                 
    category VARCHAR(50) NOT NULL,                 
    location VARCHAR(50) NOT NULL,                 
    serial_number VARCHAR(100) NOT NULL,               
    status VARCHAR(50) NOT NULL,                   
    assigned_to VARCHAR(50),                       
    acquisition_date DATE NOT NULL,
    acquisition_value DECIMAL(12,2) NOT NULL,
    current_value DECIMAL(12,2),
    depreciation_method VARCHAR(50) NOT NULL,
    useful_life_years INT NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, asset_id)
);
