-- Migration: setup FINISHED_GOODS_PRODUCTION journal mapping
-- Routes costs from WIP/Material to Finished Goods

DO $$
DECLARE
    comp_row RECORD;
    fg_acc_id VARCHAR(50);
    wip_acc_id VARCHAR(50);
BEGIN
    FOR comp_row IN SELECT company_id FROM companies LOOP
        -- 1. Identify Accounts (Fallback to defaults if not found)
        -- We look for standard manufacturing account names
        
        SELECT account_id INTO fg_acc_id 
        FROM chart_of_accounts 
        WHERE company_id = comp_row.company_id 
          AND (account_name ILIKE '%Finished Goods%' OR account_id = 'ACC-FG' OR account_id = 'ACC-1100') 
        LIMIT 1;
        
        SELECT account_id INTO wip_acc_id 
        FROM chart_of_accounts 
        WHERE company_id = comp_row.company_id 
          AND (account_name ILIKE '%WIP%' OR account_name ILIKE '%Raw Material%' OR account_id = 'ACC-WIP' OR account_id = 'ACC-1200') 
        LIMIT 1;

        -- Fallback placeholders if COA is empty (system will create them later or user will fix)
        IF fg_acc_id IS NULL THEN 
            fg_acc_id := 'ACC-FG-INIT'; 
        END IF;
        
        IF wip_acc_id IS NULL THEN 
            wip_acc_id := 'ACC-WIP-INIT'; 
        END IF;

        -- 2. Insert the Mapping
        INSERT INTO journal_mappings (
            company_id, 
            event_type, 
            debit_account_id, 
            credit_account_id, 
            amount_formula, 
            description_template
        )
        VALUES (
            comp_row.company_id, 
            'FINISHED_GOODS_PRODUCTION', 
            fg_acc_id, 
            wip_acc_id, 
            'amount', 
            'Finished Goods Produced - Quantity: {quantity}'
        )
        ON CONFLICT (company_id, event_type) DO UPDATE SET
            debit_account_id = EXCLUDED.debit_account_id,
            credit_account_id = EXCLUDED.credit_account_id,
            amount_formula = EXCLUDED.amount_formula,
            description_template = EXCLUDED.description_template;
            
        RAISE NOTICE 'Mapping configured for company %: Debit %, Credit %', comp_row.company_id, fg_acc_id, wip_acc_id;
    END LOOP;
END $$;
