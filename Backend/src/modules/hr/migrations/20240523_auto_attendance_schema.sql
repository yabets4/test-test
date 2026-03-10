-- Migration for Production-Grade Automatic Attendance Tracking

-- 1. Owner Configuration Settings
CREATE TABLE IF NOT EXISTS attendance_settings (
    company_id           VARCHAR(20) PRIMARY KEY REFERENCES companies(company_id) ON DELETE CASCADE,
    office_lat           NUMERIC(10,7) NOT NULL,
    office_lng           NUMERIC(10,7) NOT NULL,
    geofence_radius_m    INT DEFAULT 150,
    work_start_time      TIME DEFAULT '08:00',
    work_end_time        TIME DEFAULT '17:00',
    grace_period_mins    INT DEFAULT 15,
    dwell_time_mins      INT DEFAULT 10,
    min_inside_for_break_mins INT DEFAULT 180, -- 3h inside before exit = break
    created_at           TIMESTAMPTZ DEFAULT NOW(),
    updated_at           TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Raw Signal Logs (Immutable audit trail)
CREATE TABLE IF NOT EXISTS attendance_signals (
    id                 BIGSERIAL PRIMARY KEY,
    company_id         VARCHAR(20) NOT NULL,
    employee_id        VARCHAR(20) NOT NULL,
    event_type         VARCHAR(20) NOT NULL,  -- 'enter' | 'exit'
    method             VARCHAR(20) NOT NULL,  -- 'gps_geofence' | 'manual_override'
    lat                NUMERIC(10,7),
    lng                NUMERIC(10,7),
    accuracy_m         INT,
    device_created_at  TIMESTAMPTZ NOT NULL,  -- timestamp from phone (source of truth)
    server_received_at TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (company_id, employee_id) REFERENCES employees(company_id, employee_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_signals_employee_date ON attendance_signals(company_id, employee_id, device_created_at);

-- 3. Daily Attendance Sessions (Summaries)
CREATE TABLE IF NOT EXISTS attendance_sessions (
    id                  BIGSERIAL PRIMARY KEY,
    company_id          VARCHAR(20) NOT NULL,
    employee_id         VARCHAR(20) NOT NULL,
    session_date        DATE DEFAULT CURRENT_DATE,
    clock_in_at         TIMESTAMPTZ,
    clock_out_at        TIMESTAMPTZ,
    total_hours_worked  NUMERIC(5,2),
    total_break_mins    INT DEFAULT 0,
    status              VARCHAR(20) DEFAULT 'pending', -- pending | active | complete | absent | partial
    late_flag           BOOLEAN DEFAULT FALSE,
    early_exit_flag     BOOLEAN DEFAULT FALSE,
    auto_closed         BOOLEAN DEFAULT FALSE,
    auto_close_reason   VARCHAR(100),
    updated_at          TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(company_id, employee_id, session_date),
    FOREIGN KEY (company_id, employee_id) REFERENCES employees(company_id, employee_id) ON DELETE CASCADE
);

-- 4. Multiple Break Support
CREATE TABLE IF NOT EXISTS attendance_breaks (
    id              BIGSERIAL PRIMARY KEY,
    session_id      BIGINT NOT NULL REFERENCES attendance_sessions(id) ON DELETE CASCADE,
    company_id      VARCHAR(20) NOT NULL,
    employee_id     VARCHAR(20) NOT NULL,
    exit_at         TIMESTAMPTZ NOT NULL,
    return_at       TIMESTAMPTZ,
    duration_mins   INT,
    classified_as   VARCHAR(20), -- 'lunch' | 'errand' | 'ignored'
    FOREIGN KEY (company_id, employee_id) REFERENCES employees(company_id, employee_id) ON DELETE CASCADE
);
