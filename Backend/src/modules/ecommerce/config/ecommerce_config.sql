-- E-Commerce Configuration Table
CREATE TABLE ecommerce_settings (
    company_id VARCHAR(20) PRIMARY KEY REFERENCES companies(company_id) ON DELETE CASCADE,
    store_name VARCHAR(255),
    logo_url TEXT,
    banner_text TEXT,
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    social_links JSONB DEFAULT '{"facebook": "", "instagram": "", "twitter": "", "linkedin": ""}'::JSONB,
    currency VARCHAR(10) DEFAULT 'USD',
    is_store_enabled BOOLEAN DEFAULT TRUE,
    featured_category_id VARCHAR(50),
    theme_config JSONB DEFAULT '{"primary_color": "#4F46E5", "secondary_color": "#9333EA"}'::JSONB,
    layout_config JSONB DEFAULT '[{"id": "hero", "type": "Hero", "enabled": true}, {"id": "featured", "type": "FeaturedProducts", "enabled": true}, {"id": "categories", "type": "CategoryGrid", "enabled": true}]'::JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_ecommerce_settings_company ON ecommerce_settings(company_id);
