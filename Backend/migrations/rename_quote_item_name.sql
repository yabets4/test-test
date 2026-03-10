DO $$ 
BEGIN 
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='quote_items' AND column_name='name') THEN
        ALTER TABLE quote_items RENAME COLUMN name TO product_name;
    END IF;
END $$;