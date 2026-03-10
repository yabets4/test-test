-- ================================================
-- CRM: Communication / Interaction History
-- Tracks all touchpoints: Emails, Calls, Meetings, Notes
-- Entity-agnostic: works for Leads, Customers, Opportunities, Quotes
-- ================================================

CREATE TABLE IF NOT EXISTS communication_history (
    communication_id BIGSERIAL PRIMARY KEY,
    company_id       VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    entity_type      VARCHAR(50) NOT NULL,
    entity_id        VARCHAR(50) NOT NULL,
    type             VARCHAR(50) NOT NULL DEFAULT 'Note' CHECK (type IN ('Note', 'Email', 'Call', 'Meeting')),
    summary          VARCHAR(500) NOT NULL,
    details          TEXT,
    occurred_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by       VARCHAR(50),
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_comm_history_entity
    ON communication_history(company_id, entity_type, entity_id);

CREATE INDEX IF NOT EXISTS idx_comm_history_occurred
    ON communication_history(company_id, occurred_at DESC);
