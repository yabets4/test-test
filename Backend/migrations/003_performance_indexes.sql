-- ======================================================
-- Migration: 003_performance_indexes
-- Targeted indexes for login and common reporting queries
-- ======================================================

-- 1. Authentication (Login) Speed
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON user_profiles(email);
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);
CREATE INDEX IF NOT EXISTS idx_customer_profiles_email ON customer_profiles(email);

-- 2. Subscription & Billing Job
CREATE INDEX IF NOT EXISTS idx_company_profiles_status ON company_profiles(status);
CREATE INDEX IF NOT EXISTS idx_company_profiles_expiry ON company_profiles(subscription_expires_at);

-- 3. Audit & Reporting
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);

-- 4. CRM Search Patterns
CREATE INDEX IF NOT EXISTS idx_leads_phone ON leads(primary_phone);
CREATE INDEX IF NOT EXISTS idx_leads_name ON leads(name);
CREATE INDEX IF NOT EXISTS idx_customers_id_comp ON customers(company_id, customer_id); -- already unique, but helps in joins
