CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR(50) NOT NULL,
    user_id VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50), -- e.g., 'CampaignTask', 'SystemAlert'
    reference_id VARCHAR(100), -- Link to related entity ID
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notifications_company_user ON notifications(company_id, user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
