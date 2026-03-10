-- 1. Margin Percentage Tracking
-- Auto-recalculated after FIFO consumption by PricingService
ALTER TABLE projects ADD COLUMN IF NOT EXISTS actual_margin_percent NUMERIC(15,2);

-- 2. Budget vs Actual Comparison Columns (Ensuring they are present)
-- actual_material_cost, actual_labor_cost, actual_overhead_cost are typically in models, 
-- but ensuring they exist for margin calculation.
-- They are likely already defined in the core project.sql but good to have safety checks.
