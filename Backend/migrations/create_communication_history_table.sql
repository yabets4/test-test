CREATE TABLE IF NOT EXISTS communication_history (
  communication_id SERIAL PRIMARY KEY,
  entity_type VARCHAR(50) NOT NULL, -- 'Lead', 'Customer', 'Opportunity', 'Quote', 'Order'
  entity_id INTEGER NOT NULL,
  type VARCHAR(50) NOT NULL, -- 'Email', 'Call', 'Meeting', 'Note'
  summary TEXT,
  details TEXT,
  occurred_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by INTEGER, -- User ID
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_communication_entity ON communication_history(entity_type, entity_id);