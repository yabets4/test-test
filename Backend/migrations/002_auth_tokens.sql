-- ======================================================
-- Migration: refresh_tokens + password_reset_tokens
-- Run once against your database
-- ======================================================

-- Refresh tokens (for 15m access + 7d refresh token rotation)
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id          BIGSERIAL PRIMARY KEY,
    user_id     TEXT        NOT NULL,
    company_id  TEXT,                         -- NULL for admin/system users
    token_hash  TEXT        NOT NULL UNIQUE,   -- SHA-256 hex of the raw token
    expires_at  TIMESTAMPTZ NOT NULL,
    source_ip   TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user
    ON refresh_tokens (user_id, company_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expiry
    ON refresh_tokens (expires_at);

-- Password reset tokens (one-time, time-limited links)
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id          BIGSERIAL PRIMARY KEY,
    user_id     TEXT        NOT NULL,
    company_id  TEXT,
    email       TEXT        NOT NULL,
    token_hash  TEXT        NOT NULL UNIQUE,   -- SHA-256 hex of the raw OTP token
    expires_at  TIMESTAMPTZ NOT NULL,
    used_at     TIMESTAMPTZ,                   -- NULL = still valid
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_prt_email
    ON password_reset_tokens (email);
CREATE INDEX IF NOT EXISTS idx_prt_expiry
    ON password_reset_tokens (expires_at);