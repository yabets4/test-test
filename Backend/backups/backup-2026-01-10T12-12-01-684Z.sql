--
-- PostgreSQL database dump
--

-- Dumped from database version 17.5
-- Dumped by pg_dump version 17.5

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: postgres
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO postgres;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: postgres
--

COMMENT ON SCHEMA public IS '';


--
-- Name: prevent_delete_posted_journal(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.prevent_delete_posted_journal() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF OLD.status = 'Posted' THEN
    RAISE EXCEPTION 'Cannot delete posted journal entry';
  END IF;
  RETURN OLD;
END;
$$;


ALTER FUNCTION public.prevent_delete_posted_journal() OWNER TO postgres;

--
-- Name: update_raw_material_stock(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.update_raw_material_stock() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.movement_type = 'Inbound' OR (NEW.movement_type = 'Adjustment' AND NEW.adjustment_type = 'Increase') THEN
            UPDATE raw_materials
            SET current_stock = current_stock + NEW.quantity
            WHERE company_id = NEW.company_id AND raw_material_id = NEW.raw_material_id;
        ELSIF NEW.movement_type = 'Outbound' OR (NEW.movement_type = 'Adjustment' AND NEW.adjustment_type = 'Decrease') THEN
            UPDATE raw_materials
            SET current_stock = current_stock - NEW.quantity
            WHERE company_id = NEW.company_id AND raw_material_id = NEW.raw_material_id;
        END IF;
        -- For 'Transfer', stock level doesn't change globally, only location.
    ELSIF TG_OP = 'DELETE' THEN
        -- Revert the stock change on deletion of a movement
        IF OLD.movement_type = 'Inbound' OR (OLD.movement_type = 'Adjustment' AND OLD.adjustment_type = 'Increase') THEN
            UPDATE raw_materials
            SET current_stock = current_stock - OLD.quantity
            WHERE company_id = OLD.company_id AND raw_material_id = OLD.raw_material_id;
        ELSIF OLD.movement_type = 'Outbound' OR (OLD.movement_type = 'Adjustment' AND OLD.adjustment_type = 'Decrease') THEN
            UPDATE raw_materials
            SET current_stock = current_stock + OLD.quantity
            WHERE company_id = OLD.company_id AND raw_material_id = OLD.raw_material_id;
        END IF;
    END IF;
    RETURN NULL; -- result is ignored since this is an AFTER trigger
END;
$$;


ALTER FUNCTION public.update_raw_material_stock() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: admin_login_sessions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admin_login_sessions (
    id bigint NOT NULL,
    user_id character varying(50) NOT NULL,
    email character varying(255) NOT NULL,
    role character varying(100) NOT NULL,
    gps_lat numeric(9,6),
    gps_lon numeric(9,6),
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.admin_login_sessions OWNER TO postgres;

--
-- Name: admin_login_sessions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.admin_login_sessions_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.admin_login_sessions_id_seq OWNER TO postgres;

--
-- Name: admin_login_sessions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.admin_login_sessions_id_seq OWNED BY public.admin_login_sessions.id;


--
-- Name: admin_rbac; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admin_rbac (
    id bigint NOT NULL,
    user_id character varying(100) NOT NULL,
    roles jsonb NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.admin_rbac OWNER TO postgres;

--
-- Name: admin_rbac_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.admin_rbac_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.admin_rbac_id_seq OWNER TO postgres;

--
-- Name: admin_rbac_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.admin_rbac_id_seq OWNED BY public.admin_rbac.id;


--
-- Name: admin_roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admin_roles (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    permissions json NOT NULL
);


ALTER TABLE public.admin_roles OWNER TO postgres;

--
-- Name: admin_roles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.admin_roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.admin_roles_id_seq OWNER TO postgres;

--
-- Name: admin_roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.admin_roles_id_seq OWNED BY public.admin_roles.id;


--
-- Name: admin_users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admin_users (
    id bigint NOT NULL,
    user_id character varying(50) NOT NULL,
    name character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    phone character varying(20),
    password text NOT NULL,
    role character varying(50) DEFAULT 'admin'::character varying,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.admin_users OWNER TO postgres;

--
-- Name: admin_users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.admin_users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.admin_users_id_seq OWNER TO postgres;

--
-- Name: admin_users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.admin_users_id_seq OWNED BY public.admin_users.id;


--
-- Name: ap_discrepancies; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ap_discrepancies (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    invoice_id text NOT NULL,
    line_number integer,
    type character varying(50) NOT NULL,
    message text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.ap_discrepancies OWNER TO postgres;

--
-- Name: ap_discrepancies_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ap_discrepancies_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ap_discrepancies_id_seq OWNER TO postgres;

--
-- Name: ap_discrepancies_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ap_discrepancies_id_seq OWNED BY public.ap_discrepancies.id;


--
-- Name: ap_invoice_attachments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ap_invoice_attachments (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    invoice_id text NOT NULL,
    file_name text NOT NULL,
    file_url text NOT NULL,
    storage_name text NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.ap_invoice_attachments OWNER TO postgres;

--
-- Name: ap_invoice_attachments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ap_invoice_attachments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ap_invoice_attachments_id_seq OWNER TO postgres;

--
-- Name: ap_invoice_attachments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ap_invoice_attachments_id_seq OWNED BY public.ap_invoice_attachments.id;


--
-- Name: ap_invoice_lines; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ap_invoice_lines (
    company_id character varying(20) NOT NULL,
    invoice_id text NOT NULL,
    line_number integer NOT NULL,
    po_id text,
    grn_id text,
    item_id text,
    description text,
    quantity numeric DEFAULT 0,
    unit_price numeric DEFAULT 0,
    line_amount numeric DEFAULT 0
);


ALTER TABLE public.ap_invoice_lines OWNER TO postgres;

--
-- Name: ap_invoices; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ap_invoices (
    company_id character varying(20) NOT NULL,
    invoice_id text NOT NULL,
    invoice_number text,
    vendor_id character varying(64),
    vendor_name text,
    invoice_date date,
    due_date date,
    description text,
    total_amount numeric(18,2) DEFAULT 0,
    status text DEFAULT 'Draft'::text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.ap_invoices OWNER TO postgres;

--
-- Name: api_request_counts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.api_request_counts (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    user_id character varying(20) NOT NULL,
    request_count bigint DEFAULT 1,
    last_request timestamp without time zone DEFAULT now()
);


ALTER TABLE public.api_request_counts OWNER TO postgres;

--
-- Name: api_request_counts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.api_request_counts_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.api_request_counts_id_seq OWNER TO postgres;

--
-- Name: api_request_counts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.api_request_counts_id_seq OWNED BY public.api_request_counts.id;


--
-- Name: api_route_counts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.api_route_counts (
    id integer NOT NULL,
    route character varying(255) NOT NULL,
    method character varying(10) NOT NULL,
    request_count bigint DEFAULT 1,
    last_request timestamp without time zone DEFAULT now()
);


ALTER TABLE public.api_route_counts OWNER TO postgres;

--
-- Name: api_route_counts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.api_route_counts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.api_route_counts_id_seq OWNER TO postgres;

--
-- Name: api_route_counts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.api_route_counts_id_seq OWNED BY public.api_route_counts.id;


--
-- Name: ar_invoice_attachments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ar_invoice_attachments (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    invoice_id text NOT NULL,
    file_name text NOT NULL,
    file_url text NOT NULL,
    storage_name text NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.ar_invoice_attachments OWNER TO postgres;

--
-- Name: ar_invoice_attachments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ar_invoice_attachments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ar_invoice_attachments_id_seq OWNER TO postgres;

--
-- Name: ar_invoice_attachments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ar_invoice_attachments_id_seq OWNED BY public.ar_invoice_attachments.id;


--
-- Name: ar_invoice_lines; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ar_invoice_lines (
    company_id character varying(20) NOT NULL,
    invoice_id text NOT NULL,
    line_number integer NOT NULL,
    item_id text,
    description text,
    quantity numeric DEFAULT 0,
    unit_price numeric DEFAULT 0,
    line_amount numeric DEFAULT 0
);


ALTER TABLE public.ar_invoice_lines OWNER TO postgres;

--
-- Name: ar_invoices; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ar_invoices (
    company_id character varying(20) NOT NULL,
    invoice_id text NOT NULL,
    invoice_number text,
    customer_id character varying(64),
    customer_name text,
    invoice_date date,
    due_date date,
    description text,
    total_amount numeric(18,2) DEFAULT 0,
    status text DEFAULT 'Draft'::text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.ar_invoices OWNER TO postgres;

--
-- Name: ar_payments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ar_payments (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    invoice_id text NOT NULL,
    payment_date date,
    amount numeric(18,2) DEFAULT 0,
    method text,
    reference text,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.ar_payments OWNER TO postgres;

--
-- Name: ar_payments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ar_payments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ar_payments_id_seq OWNER TO postgres;

--
-- Name: ar_payments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ar_payments_id_seq OWNED BY public.ar_payments.id;


--
-- Name: assets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.assets (
    company_id character varying(20) NOT NULL,
    asset_id character varying(20) NOT NULL,
    asset_name character varying(255) NOT NULL,
    category character varying(20) NOT NULL,
    location character varying(20) NOT NULL,
    serial_number character varying(50) NOT NULL,
    status character varying(20) NOT NULL,
    assigned_to character varying(20),
    acquisition_date date NOT NULL,
    acquisition_value numeric(12,2) NOT NULL,
    current_value numeric(12,2),
    depreciation_method character varying(50) NOT NULL,
    useful_life_years integer NOT NULL,
    notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.assets OWNER TO postgres;

--
-- Name: assigned_tools; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.assigned_tools (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    asset_id character varying(128) DEFAULT NULL::character varying,
    asset_name character varying(255) DEFAULT NULL::character varying,
    asset_type character varying(128) DEFAULT NULL::character varying,
    employee_id character varying(20) DEFAULT NULL::character varying,
    employee_name character varying(255) DEFAULT NULL::character varying,
    assignment_date date DEFAULT now(),
    return_date date,
    status character varying(64) DEFAULT 'assigned'::character varying,
    notes text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.assigned_tools OWNER TO postgres;

--
-- Name: assigned_tools_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.assigned_tools_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.assigned_tools_id_seq OWNER TO postgres;

--
-- Name: assigned_tools_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.assigned_tools_id_seq OWNED BY public.assigned_tools.id;


--
-- Name: attendance_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.attendance_logs (
    company_id character varying(20) NOT NULL,
    attendance_id character varying(40) NOT NULL,
    employee_id character varying(20) NOT NULL,
    event_date date NOT NULL,
    clock_in_time time without time zone,
    clock_out_time time without time zone,
    break_start_time time without time zone,
    break_end_time time without time zone,
    total_hours numeric(6,2) DEFAULT 0,
    status character varying(50),
    notes text,
    location character varying(255),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone
);


ALTER TABLE public.attendance_logs OWNER TO postgres;

--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.audit_logs (
    audit_id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    user_id character varying(20) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    endpoint text NOT NULL,
    record_id text,
    ip_address text,
    user_agent text,
    action text NOT NULL,
    before_data jsonb,
    after_data jsonb,
    details text,
    user_name character varying(255)
);


ALTER TABLE public.audit_logs OWNER TO postgres;

--
-- Name: audit_logs_audit_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.audit_logs_audit_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.audit_logs_audit_id_seq OWNER TO postgres;

--
-- Name: audit_logs_audit_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.audit_logs_audit_id_seq OWNED BY public.audit_logs.audit_id;


--
-- Name: bom_components; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bom_components (
    company_id character varying(20) NOT NULL,
    bom_id character varying(60) NOT NULL,
    component_id character varying(80) NOT NULL,
    name text NOT NULL,
    quantity numeric DEFAULT 1,
    unit character varying(40),
    manufacturer character varying(200),
    part_number character varying(120),
    cost numeric DEFAULT 0,
    meta jsonb DEFAULT '{}'::jsonb
);


ALTER TABLE public.bom_components OWNER TO postgres;

--
-- Name: boms; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.boms (
    company_id character varying(20) NOT NULL,
    bom_id character varying(60) NOT NULL,
    name text NOT NULL,
    product_code character varying(60),
    version character varying(30),
    status character varying(50) DEFAULT 'Draft'::character varying,
    components jsonb DEFAULT '[]'::jsonb,
    estimated_cost numeric DEFAULT 0,
    component_count integer DEFAULT 0,
    created_by character varying(100),
    approved_by character varying(100),
    creation_date timestamp without time zone DEFAULT now(),
    last_modified_date timestamp without time zone DEFAULT now(),
    tags jsonb DEFAULT '[]'::jsonb,
    product_id character varying(50)
);


ALTER TABLE public.boms OWNER TO postgres;

--
-- Name: budget_lines; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.budget_lines (
    company_id character varying(20) NOT NULL,
    budget_id character varying(20) NOT NULL,
    budget_line_id character varying(30) NOT NULL,
    account_id character varying(20),
    description text,
    amount numeric(18,2) DEFAULT 0,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.budget_lines OWNER TO postgres;

--
-- Name: budgets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.budgets (
    company_id character varying(20) NOT NULL,
    budget_id character varying(20) NOT NULL,
    name character varying(255) NOT NULL,
    start_date date,
    end_date date,
    status character varying(50) DEFAULT 'Draft'::character varying,
    total_amount numeric(18,2) DEFAULT 0,
    created_by character varying(20),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.budgets OWNER TO postgres;

--
-- Name: categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categories (
    company_id character varying(20) NOT NULL,
    category_id character varying(20) NOT NULL,
    name character varying(100) NOT NULL
);


ALTER TABLE public.categories OWNER TO postgres;

--
-- Name: chart_of_accounts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chart_of_accounts (
    company_id character varying(20) NOT NULL,
    account_id character varying(20) NOT NULL,
    account_number character varying(100),
    account_name character varying(255) NOT NULL,
    account_type character varying(50),
    description text,
    parent_id character varying(20),
    balance numeric DEFAULT 0,
    is_cash_flow_relevant boolean DEFAULT false,
    is_control_account boolean DEFAULT false,
    is_system boolean DEFAULT false,
    status character varying(50) DEFAULT 'Active'::character varying,
    report_group character varying(100),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.chart_of_accounts OWNER TO postgres;

--
-- Name: companies; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.companies (
    company_id character varying(20) NOT NULL,
    company_name character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    token_secret character varying(255),
    next_user_number integer DEFAULT 1,
    next_customer_number integer DEFAULT 0,
    next_lead_number integer DEFAULT 0,
    next_asset_number integer DEFAULT 0,
    next_raw_material_number integer DEFAULT 0,
    next_attendance_number integer DEFAULT 0,
    next_tool_assignment_number integer DEFAULT 1,
    next_quote_number integer DEFAULT 0,
    next_order_number integer DEFAULT 0,
    next_employee_number integer DEFAULT 0,
    next_project_number integer DEFAULT 1,
    next_journal_number integer DEFAULT 1 NOT NULL,
    next_budget_number integer DEFAULT 0 NOT NULL,
    next_account_number integer DEFAULT 0 NOT NULL,
    next_product_number integer DEFAULT 0 NOT NULL,
    onboarding_status character varying(50) DEFAULT 'initiated'::character varying,
    current_step integer DEFAULT 1,
    onboarding_data jsonb DEFAULT '{}'::jsonb
);


ALTER TABLE public.companies OWNER TO postgres;

--
-- Name: company_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.company_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.company_id_seq OWNER TO postgres;

--
-- Name: company_profiles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.company_profiles (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    company_name character varying(255) NOT NULL,
    legal_name character varying(255),
    registration_number character varying(100),
    physical_address text,
    default_currency character varying(10),
    industry character varying(100),
    business_model character varying(100),
    pricing_tier character varying(50),
    company_logo text,
    tin_document text,
    business_license text,
    trade_license text,
    status character varying(20) DEFAULT 'Trial'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    CONSTRAINT company_profiles_status_check CHECK (((status)::text = ANY ((ARRAY['Active'::character varying, 'Suspended'::character varying, 'Deactivated'::character varying, 'Trial'::character varying])::text[])))
);


ALTER TABLE public.company_profiles OWNER TO postgres;

--
-- Name: company_profiles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.company_profiles_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.company_profiles_id_seq OWNER TO postgres;

--
-- Name: company_profiles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.company_profiles_id_seq OWNED BY public.company_profiles.id;


--
-- Name: compensation_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.compensation_settings (
    company_id character varying(20) NOT NULL,
    employee_id character varying(50) NOT NULL,
    base_salary numeric(18,2) DEFAULT 0,
    pay_frequency character varying(50),
    bank_name character varying(255),
    bank_account character varying(255),
    payroll_data jsonb,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.compensation_settings OWNER TO postgres;

--
-- Name: currencies; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.currencies (
    company_id character varying(20) NOT NULL,
    id text NOT NULL,
    code text NOT NULL,
    name text,
    symbol text,
    is_base_currency boolean DEFAULT false,
    decimal_places integer DEFAULT 2,
    last_updated timestamp with time zone DEFAULT now(),
    updated_by text
);


ALTER TABLE public.currencies OWNER TO postgres;

--
-- Name: currency_exchange_rates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.currency_exchange_rates (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    currency_id text NOT NULL,
    rate_date date,
    rate numeric(18,6),
    to_currency text,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.currency_exchange_rates OWNER TO postgres;

--
-- Name: currency_exchange_rates_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.currency_exchange_rates_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.currency_exchange_rates_id_seq OWNER TO postgres;

--
-- Name: currency_exchange_rates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.currency_exchange_rates_id_seq OWNED BY public.currency_exchange_rates.id;


--
-- Name: customer_profiles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.customer_profiles (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    customer_id character varying(20) NOT NULL,
    customer_type character varying(20) NOT NULL,
    name character varying(255) NOT NULL,
    contact_name character varying(255),
    contact_phone character varying(50),
    job_title character varying(100),
    email character varying(255),
    phone character varying(50),
    billing_address text NOT NULL,
    shipping_address text,
    tin_number character varying(50),
    photo_url text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    gender character varying(20),
    birthday date,
    latitude numeric(10,8),
    longitude numeric(11,8),
    CONSTRAINT customer_profiles_customer_type_check CHECK (((customer_type)::text = ANY ((ARRAY['Individual'::character varying, 'Company'::character varying])::text[])))
);


ALTER TABLE public.customer_profiles OWNER TO postgres;

--
-- Name: customer_profiles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.customer_profiles_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.customer_profiles_id_seq OWNER TO postgres;

--
-- Name: customer_profiles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.customer_profiles_id_seq OWNED BY public.customer_profiles.id;


--
-- Name: customers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.customers (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    customer_id character varying(20) NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    password_hash character varying(255) DEFAULT 0 NOT NULL
);


ALTER TABLE public.customers OWNER TO postgres;

--
-- Name: customers_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.customers_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.customers_id_seq OWNER TO postgres;

--
-- Name: customers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.customers_id_seq OWNED BY public.customers.id;


--
-- Name: departments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.departments (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    department_id character varying(32) NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.departments OWNER TO postgres;

--
-- Name: departments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.departments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.departments_id_seq OWNER TO postgres;

--
-- Name: departments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.departments_id_seq OWNED BY public.departments.id;


--
-- Name: designs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.designs (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    design_id character varying(50) NOT NULL,
    design_name character varying(255) NOT NULL,
    description text,
    status character varying(50) DEFAULT 'Pending'::character varying,
    tags text[],
    image_url text,
    image_urls text[],
    metadata jsonb,
    reviewer_notes jsonb DEFAULT '[]'::jsonb,
    created_by character varying(20),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    product_id character varying(50)
);


ALTER TABLE public.designs OWNER TO postgres;

--
-- Name: designs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.designs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.designs_id_seq OWNER TO postgres;

--
-- Name: designs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.designs_id_seq OWNED BY public.designs.id;


--
-- Name: dynamic_bom_rules; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dynamic_bom_rules (
    company_id character varying(20) NOT NULL,
    rule_id character varying(80) NOT NULL,
    product_id character varying(80) NOT NULL,
    name text,
    description text,
    priority integer DEFAULT 100,
    status character varying(50) DEFAULT 'Active'::character varying,
    conditions jsonb DEFAULT '[]'::jsonb,
    actions jsonb DEFAULT '[]'::jsonb,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.dynamic_bom_rules OWNER TO postgres;

--
-- Name: employee_contractor_details; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee_contractor_details (
    id bigint NOT NULL,
    employment_detail_id bigint NOT NULL,
    start_date date,
    end_date date,
    reports_to character varying(20),
    deputy_manager character varying(20)
);


ALTER TABLE public.employee_contractor_details OWNER TO postgres;

--
-- Name: employee_contractor_details_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employee_contractor_details_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employee_contractor_details_id_seq OWNER TO postgres;

--
-- Name: employee_contractor_details_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employee_contractor_details_id_seq OWNED BY public.employee_contractor_details.id;


--
-- Name: employee_emergency_contacts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee_emergency_contacts (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    employee_id character varying(20) NOT NULL,
    contact_name character varying(255),
    relationship character varying(50),
    phone character varying(50),
    national_id_number character varying(50),
    national_id_attachment text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone
);


ALTER TABLE public.employee_emergency_contacts OWNER TO postgres;

--
-- Name: employee_emergency_contacts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employee_emergency_contacts_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employee_emergency_contacts_id_seq OWNER TO postgres;

--
-- Name: employee_emergency_contacts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employee_emergency_contacts_id_seq OWNED BY public.employee_emergency_contacts.id;


--
-- Name: employee_employment_details; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee_employment_details (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    employee_id character varying(20) NOT NULL,
    effective_from date DEFAULT CURRENT_DATE NOT NULL,
    work_location character varying(100),
    department character varying(100),
    job_title character varying(100),
    hire_date date,
    employee_type character varying(20) NOT NULL,
    base_salary numeric(12,2),
    pay_frequency character varying(20),
    bank_name character varying(100),
    bank_account_number character varying(50),
    contract_type character varying(50),
    reports_to character varying(20),
    deputy_manager character varying(20),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone,
    department_id character varying(32),
    job_id character varying(32),
    job_level_id character varying(32),
    job_level_name character varying(255),
    CONSTRAINT employee_employment_details_employee_type_check CHECK (((employee_type)::text = ANY ((ARRAY['full_time'::character varying, 'contractor'::character varying, 'part_time'::character varying])::text[])))
);


ALTER TABLE public.employee_employment_details OWNER TO postgres;

--
-- Name: employee_employment_details_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employee_employment_details_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employee_employment_details_id_seq OWNER TO postgres;

--
-- Name: employee_employment_details_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employee_employment_details_id_seq OWNED BY public.employee_employment_details.id;


--
-- Name: employee_full_time_details; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee_full_time_details (
    id bigint NOT NULL,
    employment_detail_id bigint NOT NULL,
    contract_type character varying(50),
    reports_to character varying(20),
    deputy_manager character varying(20)
);


ALTER TABLE public.employee_full_time_details OWNER TO postgres;

--
-- Name: employee_full_time_details_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employee_full_time_details_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employee_full_time_details_id_seq OWNER TO postgres;

--
-- Name: employee_full_time_details_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employee_full_time_details_id_seq OWNED BY public.employee_full_time_details.id;


--
-- Name: employee_leave_balances; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee_leave_balances (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    employee_id character varying(20) NOT NULL,
    leave_type character varying(100) NOT NULL,
    leave_type_key character varying(100),
    total_days integer DEFAULT 0,
    remaining_days integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.employee_leave_balances OWNER TO postgres;

--
-- Name: employee_leave_balances_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employee_leave_balances_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employee_leave_balances_id_seq OWNER TO postgres;

--
-- Name: employee_leave_balances_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employee_leave_balances_id_seq OWNED BY public.employee_leave_balances.id;


--
-- Name: employee_part_time_details; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee_part_time_details (
    id bigint NOT NULL,
    employment_detail_id bigint NOT NULL,
    part_time_interval character varying(20),
    CONSTRAINT employee_part_time_details_part_time_interval_check CHECK (((part_time_interval)::text = ANY ((ARRAY['weekly'::character varying, 'bi_monthly'::character varying, 'monthly'::character varying])::text[])))
);


ALTER TABLE public.employee_part_time_details OWNER TO postgres;

--
-- Name: employee_part_time_details_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employee_part_time_details_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employee_part_time_details_id_seq OWNER TO postgres;

--
-- Name: employee_part_time_details_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employee_part_time_details_id_seq OWNED BY public.employee_part_time_details.id;


--
-- Name: employee_part_time_schedule; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee_part_time_schedule (
    id bigint NOT NULL,
    employment_detail_id bigint NOT NULL,
    week_number integer DEFAULT 1,
    day_of_week character varying(10),
    start_time time without time zone,
    end_time time without time zone,
    CONSTRAINT employee_part_time_schedule_day_of_week_check CHECK (((day_of_week)::text = ANY ((ARRAY['Monday'::character varying, 'Tuesday'::character varying, 'Wednesday'::character varying, 'Thursday'::character varying, 'Friday'::character varying, 'Saturday'::character varying, 'Sunday'::character varying])::text[])))
);


ALTER TABLE public.employee_part_time_schedule OWNER TO postgres;

--
-- Name: employee_part_time_schedule_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employee_part_time_schedule_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employee_part_time_schedule_id_seq OWNER TO postgres;

--
-- Name: employee_part_time_schedule_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employee_part_time_schedule_id_seq OWNED BY public.employee_part_time_schedule.id;


--
-- Name: employee_skills_certifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee_skills_certifications (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    employee_id character varying(20) NOT NULL,
    skill_name character varying(100),
    certification_name character varying(100),
    issued_by character varying(100),
    expiry_date date,
    attachment text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone
);


ALTER TABLE public.employee_skills_certifications OWNER TO postgres;

--
-- Name: employee_skills_certifications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employee_skills_certifications_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employee_skills_certifications_id_seq OWNER TO postgres;

--
-- Name: employee_skills_certifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employee_skills_certifications_id_seq OWNED BY public.employee_skills_certifications.id;


--
-- Name: employees; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employees (
    company_id character varying(20) NOT NULL,
    employee_id character varying(20) NOT NULL,
    name character varying(255) NOT NULL,
    email character varying(255),
    phone_number character varying(50),
    profile_photo_url text,
    date_of_birth date,
    gender character varying(20),
    nationality character varying(50),
    marital_status character varying(20),
    national_id_number character varying(50),
    national_id_attachment text,
    address text,
    status character varying(20) DEFAULT 'active'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone
);


ALTER TABLE public.employees OWNER TO postgres;

--
-- Name: financial_periods; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.financial_periods (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    period_id character varying(20) NOT NULL,
    period_name character varying(50) NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    status character varying(20) NOT NULL,
    closing_date date,
    closed_by character varying(255),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    CONSTRAINT financial_periods_status_check CHECK (((status)::text = ANY ((ARRAY['Open'::character varying, 'Closed'::character varying, 'Future'::character varying])::text[])))
);


ALTER TABLE public.financial_periods OWNER TO postgres;

--
-- Name: financial_periods_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.financial_periods_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.financial_periods_id_seq OWNER TO postgres;

--
-- Name: financial_periods_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.financial_periods_id_seq OWNED BY public.financial_periods.id;


--
-- Name: finished_products; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.finished_products (
    company_id character varying(20) NOT NULL,
    finished_product_id character varying(50) NOT NULL,
    product_id character varying(50),
    product_name character varying(255),
    sku character varying(64),
    quantity integer DEFAULT 0,
    location character varying(255),
    lot_number character varying(128),
    serial_number character varying(128),
    cost_price numeric(12,2),
    selling_price numeric(12,2),
    materials_used jsonb,
    status character varying(50) DEFAULT 'Available'::character varying,
    uom character varying(50),
    tags jsonb,
    image_url text,
    image_urls jsonb,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.finished_products OWNER TO postgres;

--
-- Name: fiscal_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.fiscal_settings (
    company_id character varying(20) NOT NULL,
    fiscal_year_start_month integer DEFAULT 1 NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    CONSTRAINT fiscal_settings_fiscal_year_start_month_check CHECK (((fiscal_year_start_month >= 1) AND (fiscal_year_start_month <= 12)))
);


ALTER TABLE public.fiscal_settings OWNER TO postgres;

--
-- Name: job_levels; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.job_levels (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    department_id character varying(32) NOT NULL,
    job_id character varying(32) NOT NULL,
    level_id character varying(32) NOT NULL,
    level_name character varying(255) NOT NULL,
    level_order integer NOT NULL,
    promotion_condition text,
    min_salary numeric(12,2),
    max_salary numeric(12,2),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.job_levels OWNER TO postgres;

--
-- Name: job_levels_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.job_levels_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.job_levels_id_seq OWNER TO postgres;

--
-- Name: job_levels_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.job_levels_id_seq OWNED BY public.job_levels.id;


--
-- Name: jobs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.jobs (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    department_id character varying(32) NOT NULL,
    job_id character varying(32) NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    salary_from numeric(12,2),
    salary_to numeric(12,2),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.jobs OWNER TO postgres;

--
-- Name: jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.jobs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.jobs_id_seq OWNER TO postgres;

--
-- Name: jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.jobs_id_seq OWNED BY public.jobs.id;


--
-- Name: journal_entries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.journal_entries (
    company_id character varying(20) NOT NULL,
    journal_id text NOT NULL,
    journal_number text,
    journal_date date,
    description text,
    status text DEFAULT 'Draft'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    source_module character varying(50),
    source_ref_id character varying(50)
);


ALTER TABLE public.journal_entries OWNER TO postgres;

--
-- Name: journal_lines; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.journal_lines (
    company_id character varying(20) NOT NULL,
    journal_id text NOT NULL,
    line_number integer NOT NULL,
    account_id text,
    description text,
    debit numeric DEFAULT 0,
    credit numeric DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT chk_journal_lines_debit_credit_nonnegative CHECK (((debit >= (0)::numeric) AND (credit >= (0)::numeric))),
    CONSTRAINT chk_journal_lines_not_both_zero CHECK ((NOT ((debit = (0)::numeric) AND (credit = (0)::numeric)))),
    CONSTRAINT chk_journal_lines_one_side_nonzero CHECK (((debit = (0)::numeric) OR (credit = (0)::numeric)))
);


ALTER TABLE public.journal_lines OWNER TO postgres;

--
-- Name: journal_mappings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.journal_mappings (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    event_type character varying(128) NOT NULL,
    debit_account_id character varying(64) NOT NULL,
    credit_account_id character varying(64) NOT NULL,
    amount_formula text,
    description_template text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.journal_mappings OWNER TO postgres;

--
-- Name: journal_mappings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.journal_mappings_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.journal_mappings_id_seq OWNER TO postgres;

--
-- Name: journal_mappings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.journal_mappings_id_seq OWNED BY public.journal_mappings.id;


--
-- Name: leads; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.leads (
    company_id character varying(20) NOT NULL,
    customer_id character varying(20),
    lead_id character varying(20) NOT NULL,
    lead_type character varying(20) NOT NULL,
    name character varying(255) NOT NULL,
    primary_phone character varying(50) NOT NULL,
    email character varying(255),
    address text,
    contact_person_name character varying(255),
    contact_person_number character varying(255),
    contact_person_job character varying(255),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT leads_lead_type_check CHECK (((lead_type)::text = ANY ((ARRAY['Individual'::character varying, 'Company'::character varying])::text[])))
);


ALTER TABLE public.leads OWNER TO postgres;

--
-- Name: leads_attachments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.leads_attachments (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    lead_id character varying(20) NOT NULL,
    file_url text NOT NULL,
    description text,
    uploaded_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.leads_attachments OWNER TO postgres;

--
-- Name: leads_attachments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.leads_attachments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.leads_attachments_id_seq OWNER TO postgres;

--
-- Name: leads_attachments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.leads_attachments_id_seq OWNED BY public.leads_attachments.id;


--
-- Name: leads_profile; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.leads_profile (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    lead_id character varying(20) NOT NULL,
    assigned_to character varying(100) NOT NULL,
    lead_source character varying(100) NOT NULL,
    referred_by character varying(100),
    status character varying(50) DEFAULT 'New'::character varying NOT NULL,
    priority character varying(20) DEFAULT 'Medium'::character varying NOT NULL,
    service_requested character varying(255) NOT NULL,
    notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.leads_profile OWNER TO postgres;

--
-- Name: leads_profile_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.leads_profile_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.leads_profile_id_seq OWNER TO postgres;

--
-- Name: leads_profile_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.leads_profile_id_seq OWNED BY public.leads_profile.id;


--
-- Name: leave_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.leave_requests (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    employee_id character varying(20) NOT NULL,
    leave_type character varying(100) NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    number_of_days integer GENERATED ALWAYS AS (((end_date - start_date) + 1)) STORED,
    reason text,
    approver_comments text,
    status character varying(20) DEFAULT 'Pending'::character varying,
    created_by character varying(20),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT leave_requests_status_check CHECK (((status)::text = ANY ((ARRAY['Pending'::character varying, 'Approved'::character varying, 'Rejected'::character varying])::text[])))
);


ALTER TABLE public.leave_requests OWNER TO postgres;

--
-- Name: leave_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.leave_requests_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.leave_requests_id_seq OWNER TO postgres;

--
-- Name: leave_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.leave_requests_id_seq OWNED BY public.leave_requests.id;


--
-- Name: ledger_balances; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ledger_balances (
    company_id character varying(20) NOT NULL,
    account_id character varying(64) NOT NULL,
    balance numeric(18,2) DEFAULT 0 NOT NULL,
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.ledger_balances OWNER TO postgres;

--
-- Name: ledger_entries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ledger_entries (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    journal_id character varying(64),
    journal_line_number integer,
    posting_date date DEFAULT CURRENT_DATE,
    account_id character varying(64) NOT NULL,
    debit numeric(18,2) DEFAULT 0 NOT NULL,
    credit numeric(18,2) DEFAULT 0 NOT NULL,
    amount numeric(18,2) NOT NULL,
    running_balance numeric(18,2) DEFAULT 0 NOT NULL,
    description text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.ledger_entries OWNER TO postgres;

--
-- Name: ledger_entries_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ledger_entries_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ledger_entries_id_seq OWNER TO postgres;

--
-- Name: ledger_entries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ledger_entries_id_seq OWNED BY public.ledger_entries.id;


--
-- Name: liabilities; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.liabilities (
    company_id character varying(20) NOT NULL,
    id character varying(40) NOT NULL,
    name text NOT NULL,
    type text,
    creditor text,
    amount numeric(18,2) DEFAULT 0 NOT NULL,
    due_date date,
    status character varying(50) DEFAULT 'Current'::character varying,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.liabilities OWNER TO postgres;

--
-- Name: loans; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.loans (
    company_id character varying(20) NOT NULL,
    id character varying(40) NOT NULL,
    name text NOT NULL,
    lender text,
    original_amount numeric(18,2) DEFAULT 0 NOT NULL,
    outstanding_balance numeric(18,2) DEFAULT 0 NOT NULL,
    interest_rate numeric(9,4),
    term_in_months integer,
    start_date date,
    next_payment_date date,
    status character varying(50) DEFAULT 'Active'::character varying,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.loans OWNER TO postgres;

--
-- Name: locations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.locations (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    name character varying(255),
    address text,
    contact character varying(100),
    operational_hours character varying(100),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    lat double precision,
    lon double precision
);


ALTER TABLE public.locations OWNER TO postgres;

--
-- Name: locations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.locations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.locations_id_seq OWNER TO postgres;

--
-- Name: locations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.locations_id_seq OWNED BY public.locations.id;


--
-- Name: login_sessions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.login_sessions (
    id bigint NOT NULL,
    email character varying(255) NOT NULL,
    role character varying(100) NOT NULL,
    gps_lat double precision,
    gps_lon double precision,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.login_sessions OWNER TO postgres;

--
-- Name: login_sessions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.login_sessions_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.login_sessions_id_seq OWNER TO postgres;

--
-- Name: login_sessions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.login_sessions_id_seq OWNED BY public.login_sessions.id;


--
-- Name: maintenance_records; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.maintenance_records (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    maintenance_type character varying(100) NOT NULL,
    related_type character varying(50) NOT NULL,
    related_id character varying(200) NOT NULL,
    maintenance_date date,
    description text,
    cost numeric(12,2) DEFAULT 0,
    performed_by character varying(200),
    notes text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone
);


ALTER TABLE public.maintenance_records OWNER TO postgres;

--
-- Name: maintenance_records_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.maintenance_records_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.maintenance_records_id_seq OWNER TO postgres;

--
-- Name: maintenance_records_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.maintenance_records_id_seq OWNED BY public.maintenance_records.id;


--
-- Name: offboarding_processes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.offboarding_processes (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    process_id character varying(50) NOT NULL,
    employee_id character varying(20),
    template_id character varying(50),
    start_date date,
    status text DEFAULT 'in_progress'::text,
    tasks jsonb DEFAULT '[]'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.offboarding_processes OWNER TO postgres;

--
-- Name: offboarding_processes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.offboarding_processes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.offboarding_processes_id_seq OWNER TO postgres;

--
-- Name: offboarding_processes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.offboarding_processes_id_seq OWNED BY public.offboarding_processes.id;


--
-- Name: offboarding_templates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.offboarding_templates (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    template_id character varying(50) NOT NULL,
    name text NOT NULL,
    description text,
    tasks jsonb DEFAULT '[]'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.offboarding_templates OWNER TO postgres;

--
-- Name: offboarding_templates_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.offboarding_templates_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.offboarding_templates_id_seq OWNER TO postgres;

--
-- Name: offboarding_templates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.offboarding_templates_id_seq OWNED BY public.offboarding_templates.id;


--
-- Name: onboarding_processes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.onboarding_processes (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    process_id character varying(50) NOT NULL,
    employee_id character varying(20),
    template_id character varying(50),
    employee_name text,
    employee_department text,
    template_name text,
    start_date date,
    status text DEFAULT 'in_progress'::text,
    tasks jsonb DEFAULT '[]'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.onboarding_processes OWNER TO postgres;

--
-- Name: onboarding_processes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.onboarding_processes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.onboarding_processes_id_seq OWNER TO postgres;

--
-- Name: onboarding_processes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.onboarding_processes_id_seq OWNED BY public.onboarding_processes.id;


--
-- Name: onboarding_templates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.onboarding_templates (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    template_id character varying(50) NOT NULL,
    name text NOT NULL,
    description text,
    tasks jsonb DEFAULT '[]'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.onboarding_templates OWNER TO postgres;

--
-- Name: onboarding_templates_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.onboarding_templates_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.onboarding_templates_id_seq OWNER TO postgres;

--
-- Name: onboarding_templates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.onboarding_templates_id_seq OWNED BY public.onboarding_templates.id;


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_items (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    order_id character varying(20) NOT NULL,
    quote_id character varying(20) NOT NULL,
    product_name character varying(255) NOT NULL,
    quantity integer DEFAULT 1,
    unit_price numeric(12,2) DEFAULT 0,
    description text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.order_items OWNER TO postgres;

--
-- Name: order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.order_items_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.order_items_id_seq OWNER TO postgres;

--
-- Name: order_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.order_items_id_seq OWNED BY public.order_items.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    order_id character varying(20) NOT NULL,
    quote_id character varying(20) NOT NULL,
    lead_id character varying(20) NOT NULL,
    status character varying(50) DEFAULT 'Pending'::character varying,
    order_date date DEFAULT CURRENT_DATE NOT NULL,
    notes character varying(500),
    delivery_date date,
    delivery_address character varying(500),
    total_amount numeric(12,2) DEFAULT 0,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.orders_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.orders_id_seq OWNER TO postgres;

--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: payments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payments (
    id bigint NOT NULL,
    company_id character varying(20),
    billing_contact_name character varying(255),
    billing_email character varying(255),
    billing_address text,
    payment_method character varying(50),
    payment_details character varying(50),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    status character varying(20) DEFAULT 'initiated'::character varying,
    amount numeric(12,2) DEFAULT 0 NOT NULL,
    currency character varying(3) DEFAULT 'ETB'::character varying,
    pricing_tier_id character varying(20),
    pricing_version integer,
    transaction_reference character varying(100),
    proof_url text,
    starts_at timestamp without time zone,
    expires_at timestamp without time zone,
    reviewed_by character varying(50),
    rejection_reason text,
    duration_months integer DEFAULT 1,
    CONSTRAINT payments_status_check CHECK (((status)::text = ANY ((ARRAY['initiated'::character varying, 'pending'::character varying, 'confirmed'::character varying, 'rejected'::character varying, 'expired'::character varying])::text[])))
);


ALTER TABLE public.payments OWNER TO postgres;

--
-- Name: payments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.payments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.payments_id_seq OWNER TO postgres;

--
-- Name: payments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.payments_id_seq OWNED BY public.payments.id;


--
-- Name: payroll_postings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payroll_postings (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    pay_period text NOT NULL,
    total_cost numeric(18,2) DEFAULT 0 NOT NULL,
    posting_date date NOT NULL,
    gross_pay numeric(18,2) DEFAULT 0 NOT NULL,
    net_pay numeric(18,2) DEFAULT 0 NOT NULL,
    employee_taxes numeric(18,2) DEFAULT 0 NOT NULL,
    employer_taxes numeric(18,2) DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.payroll_postings OWNER TO postgres;

--
-- Name: payroll_postings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.payroll_postings_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.payroll_postings_id_seq OWNER TO postgres;

--
-- Name: payroll_postings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.payroll_postings_id_seq OWNED BY public.payroll_postings.id;


--
-- Name: payroll_runs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payroll_runs (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    pay_period character varying(255) NOT NULL,
    gross_pay numeric(18,2) DEFAULT 0,
    total_tax numeric(18,2) DEFAULT 0,
    net_pay numeric(18,2) DEFAULT 0,
    status character varying(50) DEFAULT 'Posted'::character varying,
    metadata jsonb,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.payroll_runs OWNER TO postgres;

--
-- Name: payroll_runs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.payroll_runs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.payroll_runs_id_seq OWNER TO postgres;

--
-- Name: payroll_runs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.payroll_runs_id_seq OWNED BY public.payroll_runs.id;


--
-- Name: payslips; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payslips (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    payroll_run_id bigint,
    employee_id character varying(50) NOT NULL,
    gross_pay numeric(18,2) DEFAULT 0,
    taxes numeric(18,2) DEFAULT 0,
    net_pay numeric(18,2) DEFAULT 0,
    data jsonb,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.payslips OWNER TO postgres;

--
-- Name: payslips_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.payslips_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.payslips_id_seq OWNER TO postgres;

--
-- Name: payslips_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.payslips_id_seq OWNED BY public.payslips.id;


--
-- Name: performance_feedback; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.performance_feedback (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    feedback_id text NOT NULL,
    from_employee_id character varying(20),
    to_employee_id character varying(20),
    date date,
    type text,
    content text,
    metadata jsonb,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.performance_feedback OWNER TO postgres;

--
-- Name: performance_feedback_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.performance_feedback_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.performance_feedback_id_seq OWNER TO postgres;

--
-- Name: performance_feedback_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.performance_feedback_id_seq OWNED BY public.performance_feedback.id;


--
-- Name: performance_reviews; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.performance_reviews (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    review_id text NOT NULL,
    employee_id character varying(20) NOT NULL,
    reviewer_id character varying(20),
    review_date date,
    period_start date,
    period_end date,
    ratings jsonb,
    goals jsonb,
    development_plan text,
    overall_rating numeric,
    overall_comments text,
    attachments jsonb,
    summary text,
    details text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.performance_reviews OWNER TO postgres;

--
-- Name: performance_reviews_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.performance_reviews_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.performance_reviews_id_seq OWNER TO postgres;

--
-- Name: performance_reviews_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.performance_reviews_id_seq OWNED BY public.performance_reviews.id;


--
-- Name: permissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.permissions (
    id bigint NOT NULL,
    company_id character varying(20),
    name character varying(100) NOT NULL,
    description text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.permissions OWNER TO postgres;

--
-- Name: permissions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.permissions_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.permissions_id_seq OWNER TO postgres;

--
-- Name: permissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.permissions_id_seq OWNED BY public.permissions.id;


--
-- Name: pricing_tier_versions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pricing_tier_versions (
    id bigint NOT NULL,
    tier_id character varying(20) NOT NULL,
    version integer NOT NULL,
    monthly_price numeric(12,2) DEFAULT 0 NOT NULL,
    annual_price numeric(12,2) DEFAULT 0 NOT NULL,
    included_users integer DEFAULT 1 NOT NULL,
    total_customer numeric(12,2) DEFAULT 0 NOT NULL,
    total_leads numeric(12,2) DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.pricing_tier_versions OWNER TO postgres;

--
-- Name: pricing_tier_versions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.pricing_tier_versions_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.pricing_tier_versions_id_seq OWNER TO postgres;

--
-- Name: pricing_tier_versions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.pricing_tier_versions_id_seq OWNED BY public.pricing_tier_versions.id;


--
-- Name: pricing_tiers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pricing_tiers (
    tier_id character varying(20) NOT NULL,
    name character varying(100) NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.pricing_tiers OWNER TO postgres;

--
-- Name: product_categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_categories (
    company_id character varying(20) NOT NULL,
    category_id character varying(50) NOT NULL,
    name character varying(120) NOT NULL,
    parent_category_id character varying(50)
);


ALTER TABLE public.product_categories OWNER TO postgres;

--
-- Name: product_costing_rules; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_costing_rules (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    rule_id character varying(50) NOT NULL,
    type character varying(20) NOT NULL,
    category character varying(255) NOT NULL,
    rate numeric(12,2) NOT NULL,
    unit character varying(100) NOT NULL,
    description text,
    effective_start_date date NOT NULL,
    effective_end_date date,
    status character varying(20) DEFAULT 'Active'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.product_costing_rules OWNER TO postgres;

--
-- Name: product_costing_rules_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.product_costing_rules_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.product_costing_rules_id_seq OWNER TO postgres;

--
-- Name: product_costing_rules_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.product_costing_rules_id_seq OWNED BY public.product_costing_rules.id;


--
-- Name: product_nesting_job_parts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_nesting_job_parts (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    job_id character varying(50) NOT NULL,
    part_id character varying(50) NOT NULL,
    quantity_to_nest integer NOT NULL
);


ALTER TABLE public.product_nesting_job_parts OWNER TO postgres;

--
-- Name: product_nesting_job_parts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.product_nesting_job_parts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.product_nesting_job_parts_id_seq OWNER TO postgres;

--
-- Name: product_nesting_job_parts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.product_nesting_job_parts_id_seq OWNED BY public.product_nesting_job_parts.id;


--
-- Name: product_nesting_jobs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_nesting_jobs (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    job_id character varying(50) NOT NULL,
    name character varying(255) NOT NULL,
    material_id character varying(50) NOT NULL,
    status character varying(50) DEFAULT 'Initiated'::character varying,
    last_optimized timestamp without time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.product_nesting_jobs OWNER TO postgres;

--
-- Name: product_nesting_jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.product_nesting_jobs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.product_nesting_jobs_id_seq OWNER TO postgres;

--
-- Name: product_nesting_jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.product_nesting_jobs_id_seq OWNED BY public.product_nesting_jobs.id;


--
-- Name: product_nesting_layouts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_nesting_layouts (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    layout_id character varying(50) NOT NULL,
    job_id character varying(50) NOT NULL,
    sheet_index integer NOT NULL,
    yield_percentage numeric(5,2),
    waste_percentage numeric(5,2),
    status character varying(20) DEFAULT 'Draft'::character varying,
    visual_parts jsonb DEFAULT '[]'::jsonb,
    generated_date timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.product_nesting_layouts OWNER TO postgres;

--
-- Name: product_nesting_layouts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.product_nesting_layouts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.product_nesting_layouts_id_seq OWNER TO postgres;

--
-- Name: product_nesting_layouts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.product_nesting_layouts_id_seq OWNED BY public.product_nesting_layouts.id;


--
-- Name: product_nesting_materials; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_nesting_materials (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    material_id character varying(50) NOT NULL,
    name character varying(255) NOT NULL,
    width numeric(10,2) NOT NULL,
    height numeric(10,2) NOT NULL,
    unit character varying(20) NOT NULL,
    cost_per_sq_unit numeric(10,4) DEFAULT 0,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.product_nesting_materials OWNER TO postgres;

--
-- Name: product_nesting_materials_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.product_nesting_materials_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.product_nesting_materials_id_seq OWNER TO postgres;

--
-- Name: product_nesting_materials_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.product_nesting_materials_id_seq OWNED BY public.product_nesting_materials.id;


--
-- Name: product_nesting_parts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_nesting_parts (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    part_id character varying(50) NOT NULL,
    name character varying(255) NOT NULL,
    width numeric(10,2) NOT NULL,
    height numeric(10,2) NOT NULL,
    unit character varying(20) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.product_nesting_parts OWNER TO postgres;

--
-- Name: product_nesting_parts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.product_nesting_parts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.product_nesting_parts_id_seq OWNER TO postgres;

--
-- Name: product_nesting_parts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.product_nesting_parts_id_seq OWNED BY public.product_nesting_parts.id;


--
-- Name: product_offcuts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_offcuts (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    offcut_id character varying(50) NOT NULL,
    material_id character varying(50) NOT NULL,
    width numeric(10,2) NOT NULL,
    height numeric(10,2) NOT NULL,
    unit character varying(20) NOT NULL,
    status character varying(20) DEFAULT 'Available'::character varying,
    origin_job_id character varying(50),
    reserved_for_job_id character varying(50),
    consumed_by_job_id character varying(50),
    area numeric(12,2) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.product_offcuts OWNER TO postgres;

--
-- Name: product_offcuts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.product_offcuts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.product_offcuts_id_seq OWNER TO postgres;

--
-- Name: product_offcuts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.product_offcuts_id_seq OWNED BY public.product_offcuts.id;


--
-- Name: product_profile; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_profile (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    product_id character varying(50) NOT NULL,
    description text,
    specifications text,
    media jsonb,
    image_url text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.product_profile OWNER TO postgres;

--
-- Name: product_profile_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.product_profile_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.product_profile_id_seq OWNER TO postgres;

--
-- Name: product_profile_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.product_profile_id_seq OWNED BY public.product_profile.id;


--
-- Name: product_variants; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_variants (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    variant_id character varying(50) NOT NULL,
    product_id character varying(50) NOT NULL,
    sku character varying(64),
    attributes jsonb,
    price numeric(12,2),
    media text,
    stock integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.product_variants OWNER TO postgres;

--
-- Name: product_variants_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.product_variants_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.product_variants_id_seq OWNER TO postgres;

--
-- Name: product_variants_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.product_variants_id_seq OWNED BY public.product_variants.id;


--
-- Name: products; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.products (
    company_id character varying(20) NOT NULL,
    product_id character varying(50) NOT NULL,
    product_name character varying(255) NOT NULL,
    sku character varying(64) NOT NULL,
    category_id character varying(50),
    status character varying(50) DEFAULT 'Active'::character varying,
    uom character varying(50),
    product_type character varying(50),
    cost_price numeric(12,2),
    price numeric(12,2),
    stock integer DEFAULT 0,
    description text,
    tags text[],
    length numeric(10,2),
    width numeric(10,2),
    height numeric(10,2),
    dimension_unit character varying(20),
    category character varying(255),
    weight_value numeric(10,2),
    weight_unit character varying(20),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.products OWNER TO postgres;

--
-- Name: project_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.project_items (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    project_id character varying(32) NOT NULL,
    name character varying(160) NOT NULL,
    description text,
    status character varying(32) DEFAULT 'pending'::character varying,
    assignee_id character varying(20),
    due_date date,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.project_items OWNER TO postgres;

--
-- Name: project_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.project_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.project_items_id_seq OWNER TO postgres;

--
-- Name: project_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.project_items_id_seq OWNED BY public.project_items.id;


--
-- Name: project_team_members; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.project_team_members (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    project_id character varying(32) NOT NULL,
    employee_id character varying(20) NOT NULL,
    role_or_skill_tags text
);


ALTER TABLE public.project_team_members OWNER TO postgres;

--
-- Name: project_team_members_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.project_team_members_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.project_team_members_id_seq OWNER TO postgres;

--
-- Name: project_team_members_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.project_team_members_id_seq OWNED BY public.project_team_members.id;


--
-- Name: project_tool_assignments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.project_tool_assignments (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    project_id character varying(32) NOT NULL,
    tool_id integer NOT NULL,
    assigned_employee_id character varying(20),
    start_date date,
    end_date date,
    start_time character varying(16),
    end_time character varying(16),
    status character varying(50) DEFAULT 'Assigned'::character varying,
    notes text
);


ALTER TABLE public.project_tool_assignments OWNER TO postgres;

--
-- Name: project_tool_assignments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.project_tool_assignments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.project_tool_assignments_id_seq OWNER TO postgres;

--
-- Name: project_tool_assignments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.project_tool_assignments_id_seq OWNED BY public.project_tool_assignments.id;


--
-- Name: project_uploaded_files; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.project_uploaded_files (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    project_id character varying(32) NOT NULL,
    file_name character varying(255) NOT NULL,
    file_url text,
    uploaded_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.project_uploaded_files OWNER TO postgres;

--
-- Name: project_uploaded_files_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.project_uploaded_files_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.project_uploaded_files_id_seq OWNER TO postgres;

--
-- Name: project_uploaded_files_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.project_uploaded_files_id_seq OWNED BY public.project_uploaded_files.id;


--
-- Name: projects; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.projects (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    project_id character varying(32) NOT NULL,
    name character varying(160) NOT NULL,
    type character varying(64),
    linked_sales_order_id character varying(32),
    customer character varying(160),
    manager_id character varying(20),
    department character varying(64),
    description text,
    status character varying(32) DEFAULT 'planned'::character varying,
    start_date date,
    due_date date,
    priority_level character varying(32),
    production_location character varying(128),
    delivery_location character varying(128),
    linked_showroom_or_project_site character varying(128),
    linked_design_file_template_id character varying(64),
    linked_products text,
    bill_of_materials_version character varying(64),
    custom_requirements_uploads text,
    role_or_skill_tags text,
    required_tool_types text,
    tool_quantity_reservation_window character varying(128),
    trigger_material_request character varying(16),
    estimated_labor_cost numeric,
    estimated_overhead numeric,
    estimated_profit_margin numeric,
    payment_received_deposit_status character varying(32),
    qc_checkpoints text,
    qc_responsible_employee_id character varying(20),
    known_risks_warnings text,
    notes_instructions text,
    customer_comments text,
    design_approval_needed character varying(8),
    approval_chain text,
    budget numeric,
    progress numeric,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.projects OWNER TO postgres;

--
-- Name: projects_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.projects_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.projects_id_seq OWNER TO postgres;

--
-- Name: projects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.projects_id_seq OWNED BY public.projects.id;


--
-- Name: quote_attachments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.quote_attachments (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    quote_id character varying(20) NOT NULL,
    file_url text NOT NULL,
    description text,
    uploaded_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.quote_attachments OWNER TO postgres;

--
-- Name: quote_attachments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.quote_attachments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.quote_attachments_id_seq OWNER TO postgres;

--
-- Name: quote_attachments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.quote_attachments_id_seq OWNED BY public.quote_attachments.id;


--
-- Name: quote_item_attachments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.quote_item_attachments (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    quote_item_id bigint NOT NULL,
    file_url text NOT NULL,
    file_type character varying(50),
    description text,
    uploaded_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.quote_item_attachments OWNER TO postgres;

--
-- Name: quote_item_attachments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.quote_item_attachments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.quote_item_attachments_id_seq OWNER TO postgres;

--
-- Name: quote_item_attachments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.quote_item_attachments_id_seq OWNED BY public.quote_item_attachments.id;


--
-- Name: quote_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.quote_items (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    quote_id character varying(20) NOT NULL,
    name character varying(255) NOT NULL,
    quantity integer DEFAULT 1,
    unit_price numeric(12,2) DEFAULT 0,
    description text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.quote_items OWNER TO postgres;

--
-- Name: quote_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.quote_items_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.quote_items_id_seq OWNER TO postgres;

--
-- Name: quote_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.quote_items_id_seq OWNED BY public.quote_items.id;


--
-- Name: quotes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.quotes (
    company_id character varying(20) NOT NULL,
    lead_id character varying(20) NOT NULL,
    quote_id character varying(20) NOT NULL,
    service_inquired character varying(255) NOT NULL,
    discount_percent numeric(5,2),
    tax_rate numeric(5,2) DEFAULT 15.00,
    expiration_date date NOT NULL,
    internal_margin_percent numeric(5,2),
    version integer DEFAULT 1,
    status character varying(50) DEFAULT 'Draft'::character varying,
    payment_terms character varying(255) NOT NULL,
    delivery_terms character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.quotes OWNER TO postgres;

--
-- Name: raw_material_movements; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.raw_material_movements (
    movement_id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    raw_material_id character varying(20) NOT NULL,
    movement_type character varying(20) NOT NULL,
    quantity numeric(10,2) NOT NULL,
    movement_date date NOT NULL,
    source_document character varying(100),
    supplier character varying(255),
    destination_document character varying(100),
    department_or_project character varying(100),
    from_location character varying(255),
    to_location character varying(255),
    adjustment_type character varying(20),
    adjustment_reason character varying(255),
    notes text,
    responsible_person character varying(100),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.raw_material_movements OWNER TO postgres;

--
-- Name: raw_material_movements_movement_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.raw_material_movements_movement_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.raw_material_movements_movement_id_seq OWNER TO postgres;

--
-- Name: raw_material_movements_movement_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.raw_material_movements_movement_id_seq OWNED BY public.raw_material_movements.movement_id;


--
-- Name: raw_materials; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.raw_materials (
    company_id character varying(20) NOT NULL,
    raw_material_id character varying(20) NOT NULL,
    name character varying(255) NOT NULL,
    category_id character varying(20) NOT NULL,
    uom character varying(20) NOT NULL,
    cost_price numeric(10,2) NOT NULL,
    minimum_stock integer NOT NULL,
    shelf_life date,
    supplier_id character varying(20) NOT NULL,
    current_stock integer DEFAULT 0,
    location character varying(20) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.raw_materials OWNER TO postgres;

--
-- Name: raw_materials_profile; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.raw_materials_profile (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    raw_material_id character varying(20) NOT NULL,
    description text,
    specifications text,
    image_url text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.raw_materials_profile OWNER TO postgres;

--
-- Name: raw_materials_profile_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.raw_materials_profile_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.raw_materials_profile_id_seq OWNER TO postgres;

--
-- Name: raw_materials_profile_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.raw_materials_profile_id_seq OWNED BY public.raw_materials_profile.id;


--
-- Name: rbac; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.rbac (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    user_id character varying(20) NOT NULL,
    roles jsonb DEFAULT '[]'::jsonb NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.rbac OWNER TO postgres;

--
-- Name: rbac_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.rbac_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.rbac_id_seq OWNER TO postgres;

--
-- Name: rbac_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.rbac_id_seq OWNED BY public.rbac.id;


--
-- Name: roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.roles (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    name character varying(100) NOT NULL,
    permissions jsonb DEFAULT '[]'::jsonb NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.roles OWNER TO postgres;

--
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.roles_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.roles_id_seq OWNER TO postgres;

--
-- Name: roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;


--
-- Name: security_risk_scores; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.security_risk_scores (
    id bigint NOT NULL,
    company_id character varying(20),
    user_id character varying(64),
    risk_score integer DEFAULT 0,
    last_incident_at timestamp with time zone DEFAULT now(),
    status character varying(20) DEFAULT 'Safe'::character varying,
    metadata jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT security_risk_scores_status_check CHECK (((status)::text = ANY ((ARRAY['Safe'::character varying, 'Flagged'::character varying, 'UnderReview'::character varying, 'Blocked'::character varying])::text[])))
);


ALTER TABLE public.security_risk_scores OWNER TO postgres;

--
-- Name: security_risk_scores_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.security_risk_scores_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.security_risk_scores_id_seq OWNER TO postgres;

--
-- Name: security_risk_scores_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.security_risk_scores_id_seq OWNED BY public.security_risk_scores.id;


--
-- Name: shift; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shift (
    id integer NOT NULL,
    shift_id character varying(64),
    company_id character varying(64),
    employee_id character varying(64) NOT NULL,
    shift_date date NOT NULL,
    start_time time without time zone,
    end_time time without time zone,
    employee_name character varying(255),
    type character varying(64),
    location_name character varying(255),
    notes text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.shift OWNER TO postgres;

--
-- Name: shift_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.shift_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.shift_id_seq OWNER TO postgres;

--
-- Name: shift_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.shift_id_seq OWNED BY public.shift.id;


--
-- Name: sms_queue; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sms_queue (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    message_id character varying(50) NOT NULL,
    recipients jsonb NOT NULL,
    message_body text NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying,
    created_by character varying(20),
    created_at timestamp without time zone DEFAULT now(),
    sent_at timestamp without time zone,
    delivered_at timestamp without time zone,
    error_message text
);


ALTER TABLE public.sms_queue OWNER TO postgres;

--
-- Name: TABLE sms_queue; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.sms_queue IS 'Queue for SMS messages to be sent via custom app listener';


--
-- Name: COLUMN sms_queue.recipients; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.sms_queue.recipients IS 'JSONB array of phone numbers to send SMS to';


--
-- Name: COLUMN sms_queue.status; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.sms_queue.status IS 'pending: queued, sent_to_app: forwarded to app, delivered: confirmed sent, failed: error occurred';


--
-- Name: sms_queue_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.sms_queue_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.sms_queue_id_seq OWNER TO postgres;

--
-- Name: sms_queue_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.sms_queue_id_seq OWNED BY public.sms_queue.id;


--
-- Name: sms_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sms_settings (
    company_id character varying(20) NOT NULL,
    listener_api_key character varying(100),
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.sms_settings OWNER TO postgres;

--
-- Name: sms_templates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sms_templates (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    name character varying(100) NOT NULL,
    content text NOT NULL,
    variables jsonb DEFAULT '[]'::jsonb,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.sms_templates OWNER TO postgres;

--
-- Name: sms_templates_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.sms_templates_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.sms_templates_id_seq OWNER TO postgres;

--
-- Name: sms_templates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.sms_templates_id_seq OWNED BY public.sms_templates.id;


--
-- Name: suppliers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.suppliers (
    company_id character varying(20) NOT NULL,
    supplier_id character varying(20) NOT NULL,
    name character varying(255) NOT NULL,
    contact_person character varying(100),
    email character varying(100),
    phone character varying(20),
    address text,
    status character varying(50),
    payment_terms character varying(100),
    contact_info text,
    latitude double precision,
    longitude double precision,
    notes text
);


ALTER TABLE public.suppliers OWNER TO postgres;

--
-- Name: system_backups; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.system_backups (
    id integer NOT NULL,
    "timestamp" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    status character varying(50) NOT NULL,
    file_size character varying(50) NOT NULL,
    filename character varying(255)
);


ALTER TABLE public.system_backups OWNER TO postgres;

--
-- Name: system_backups_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.system_backups_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.system_backups_id_seq OWNER TO postgres;

--
-- Name: system_backups_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.system_backups_id_seq OWNED BY public.system_backups.id;


--
-- Name: system_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.system_logs (
    id bigint NOT NULL,
    "timestamp" timestamp without time zone DEFAULT now(),
    level character varying(50) NOT NULL,
    message text NOT NULL,
    context jsonb
);


ALTER TABLE public.system_logs OWNER TO postgres;

--
-- Name: system_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.system_logs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.system_logs_id_seq OWNER TO postgres;

--
-- Name: system_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.system_logs_id_seq OWNED BY public.system_logs.id;


--
-- Name: tasks; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tasks (
    id bigint NOT NULL,
    task_id character varying(32),
    company_id character varying(20) NOT NULL,
    project_id character varying(32) NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    status character varying(50) DEFAULT 'Not Started'::character varying,
    priority character varying(32) DEFAULT 'Medium'::character varying,
    assignee_id character varying(20),
    start_date date,
    due_date date,
    progress integer DEFAULT 0,
    qc_required boolean DEFAULT false,
    qc_result character varying(32),
    rework_reason text,
    labor_hours numeric DEFAULT 0,
    material_costs numeric DEFAULT 0,
    incentive numeric DEFAULT 0,
    penalty numeric DEFAULT 0,
    materials_used jsonb,
    tools_used jsonb,
    duration integer,
    dependencies jsonb,
    rework_of_task_id character varying(32),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.tasks OWNER TO postgres;

--
-- Name: tasks_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tasks_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tasks_id_seq OWNER TO postgres;

--
-- Name: tasks_id_seq1; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tasks_id_seq1
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tasks_id_seq1 OWNER TO postgres;

--
-- Name: tasks_id_seq1; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tasks_id_seq1 OWNED BY public.tasks.id;


--
-- Name: tax_filings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tax_filings (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    period character varying(50) NOT NULL,
    total_tax numeric(18,2) DEFAULT 0 NOT NULL,
    data jsonb,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.tax_filings OWNER TO postgres;

--
-- Name: tax_filings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tax_filings_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tax_filings_id_seq OWNER TO postgres;

--
-- Name: tax_filings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tax_filings_id_seq OWNED BY public.tax_filings.id;


--
-- Name: tax_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tax_settings (
    company_id character varying(20) NOT NULL,
    id character varying(40) NOT NULL,
    settings jsonb DEFAULT '{}'::jsonb NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.tax_settings OWNER TO postgres;

--
-- Name: telegram_automation_rules; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.telegram_automation_rules (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    rule_type character varying(50) NOT NULL,
    threshold numeric(15,2),
    target_subscriber_type character varying(50) DEFAULT 'Owner'::character varying,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.telegram_automation_rules OWNER TO postgres;

--
-- Name: telegram_automation_rules_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.telegram_automation_rules_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.telegram_automation_rules_id_seq OWNER TO postgres;

--
-- Name: telegram_automation_rules_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.telegram_automation_rules_id_seq OWNED BY public.telegram_automation_rules.id;


--
-- Name: telegram_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.telegram_settings (
    company_id character varying(20) NOT NULL,
    bot_token text NOT NULL,
    bot_username character varying(255),
    is_active boolean DEFAULT true,
    owner_chat_id character varying(50),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.telegram_settings OWNER TO postgres;

--
-- Name: telegram_subscribers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.telegram_subscribers (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    subscriber_type character varying(50) NOT NULL,
    external_id character varying(50),
    chat_id character varying(50) NOT NULL,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.telegram_subscribers OWNER TO postgres;

--
-- Name: telegram_subscribers_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.telegram_subscribers_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.telegram_subscribers_id_seq OWNER TO postgres;

--
-- Name: telegram_subscribers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.telegram_subscribers_id_seq OWNED BY public.telegram_subscribers.id;


--
-- Name: tenant_invoices; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tenant_invoices (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    invoice_number character varying(50) NOT NULL,
    billing_period character varying(50) NOT NULL,
    amount numeric(12,2) DEFAULT 0 NOT NULL,
    status character varying(20) DEFAULT 'Pending'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    CONSTRAINT tenant_invoices_status_check CHECK (((status)::text = ANY ((ARRAY['Paid'::character varying, 'Overdue'::character varying, 'Pending'::character varying, 'Refunded'::character varying])::text[])))
);


ALTER TABLE public.tenant_invoices OWNER TO postgres;

--
-- Name: tenant_invoices_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tenant_invoices_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tenant_invoices_id_seq OWNER TO postgres;

--
-- Name: tenant_invoices_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tenant_invoices_id_seq OWNED BY public.tenant_invoices.id;


--
-- Name: tools_machinery; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tools_machinery (
    id integer NOT NULL,
    company_id character varying(20) NOT NULL,
    asset_id character varying(50) NOT NULL,
    name character varying(100) NOT NULL,
    type character varying(50) NOT NULL,
    serial_number character varying(100),
    manufacturer character varying(100),
    model_number character varying(100),
    purchase_date date,
    cost numeric(15,2) DEFAULT 0 NOT NULL,
    status character varying(50) DEFAULT 'Operational'::character varying NOT NULL,
    location character varying(100) NOT NULL,
    last_maintenance_date date,
    next_maintenance_date date,
    assigned_to character varying(100),
    notes text,
    image_url text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.tools_machinery OWNER TO postgres;

--
-- Name: tools_machinery_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tools_machinery_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tools_machinery_id_seq OWNER TO postgres;

--
-- Name: tools_machinery_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tools_machinery_id_seq OWNED BY public.tools_machinery.id;


--
-- Name: units_of_measure; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.units_of_measure (
    company_id character varying(20) NOT NULL,
    uom_id character varying(20) NOT NULL,
    name character varying(50) NOT NULL
);


ALTER TABLE public.units_of_measure OWNER TO postgres;

--
-- Name: user_profiles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_profiles (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    user_id character varying(20) NOT NULL,
    name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    phone character varying(50),
    password text NOT NULL,
    role character varying(50) NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    CONSTRAINT user_profiles_role_check CHECK (((role)::text = ANY ((ARRAY['owner'::character varying, 'sub_admin'::character varying, 'staff'::character varying])::text[])))
);


ALTER TABLE public.user_profiles OWNER TO postgres;

--
-- Name: user_profiles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.user_profiles_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.user_profiles_id_seq OWNER TO postgres;

--
-- Name: user_profiles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.user_profiles_id_seq OWNED BY public.user_profiles.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id bigint NOT NULL,
    company_id character varying(20) NOT NULL,
    user_id character varying(20) NOT NULL,
    is_system_admin boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT now(),
    is_active boolean DEFAULT true
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: admin_login_sessions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_login_sessions ALTER COLUMN id SET DEFAULT nextval('public.admin_login_sessions_id_seq'::regclass);


--
-- Name: admin_rbac id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_rbac ALTER COLUMN id SET DEFAULT nextval('public.admin_rbac_id_seq'::regclass);


--
-- Name: admin_roles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_roles ALTER COLUMN id SET DEFAULT nextval('public.admin_roles_id_seq'::regclass);


--
-- Name: admin_users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_users ALTER COLUMN id SET DEFAULT nextval('public.admin_users_id_seq'::regclass);


--
-- Name: ap_discrepancies id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ap_discrepancies ALTER COLUMN id SET DEFAULT nextval('public.ap_discrepancies_id_seq'::regclass);


--
-- Name: ap_invoice_attachments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ap_invoice_attachments ALTER COLUMN id SET DEFAULT nextval('public.ap_invoice_attachments_id_seq'::regclass);


--
-- Name: api_request_counts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.api_request_counts ALTER COLUMN id SET DEFAULT nextval('public.api_request_counts_id_seq'::regclass);


--
-- Name: api_route_counts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.api_route_counts ALTER COLUMN id SET DEFAULT nextval('public.api_route_counts_id_seq'::regclass);


--
-- Name: ar_invoice_attachments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ar_invoice_attachments ALTER COLUMN id SET DEFAULT nextval('public.ar_invoice_attachments_id_seq'::regclass);


--
-- Name: ar_payments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ar_payments ALTER COLUMN id SET DEFAULT nextval('public.ar_payments_id_seq'::regclass);


--
-- Name: assigned_tools id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assigned_tools ALTER COLUMN id SET DEFAULT nextval('public.assigned_tools_id_seq'::regclass);


--
-- Name: audit_logs audit_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN audit_id SET DEFAULT nextval('public.audit_logs_audit_id_seq'::regclass);


--
-- Name: company_profiles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_profiles ALTER COLUMN id SET DEFAULT nextval('public.company_profiles_id_seq'::regclass);


--
-- Name: currency_exchange_rates id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.currency_exchange_rates ALTER COLUMN id SET DEFAULT nextval('public.currency_exchange_rates_id_seq'::regclass);


--
-- Name: customer_profiles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_profiles ALTER COLUMN id SET DEFAULT nextval('public.customer_profiles_id_seq'::regclass);


--
-- Name: customers id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customers ALTER COLUMN id SET DEFAULT nextval('public.customers_id_seq'::regclass);


--
-- Name: departments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments ALTER COLUMN id SET DEFAULT nextval('public.departments_id_seq'::regclass);


--
-- Name: designs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.designs ALTER COLUMN id SET DEFAULT nextval('public.designs_id_seq'::regclass);


--
-- Name: employee_contractor_details id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_contractor_details ALTER COLUMN id SET DEFAULT nextval('public.employee_contractor_details_id_seq'::regclass);


--
-- Name: employee_emergency_contacts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_emergency_contacts ALTER COLUMN id SET DEFAULT nextval('public.employee_emergency_contacts_id_seq'::regclass);


--
-- Name: employee_employment_details id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_employment_details ALTER COLUMN id SET DEFAULT nextval('public.employee_employment_details_id_seq'::regclass);


--
-- Name: employee_full_time_details id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_full_time_details ALTER COLUMN id SET DEFAULT nextval('public.employee_full_time_details_id_seq'::regclass);


--
-- Name: employee_leave_balances id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_leave_balances ALTER COLUMN id SET DEFAULT nextval('public.employee_leave_balances_id_seq'::regclass);


--
-- Name: employee_part_time_details id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_part_time_details ALTER COLUMN id SET DEFAULT nextval('public.employee_part_time_details_id_seq'::regclass);


--
-- Name: employee_part_time_schedule id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_part_time_schedule ALTER COLUMN id SET DEFAULT nextval('public.employee_part_time_schedule_id_seq'::regclass);


--
-- Name: employee_skills_certifications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_skills_certifications ALTER COLUMN id SET DEFAULT nextval('public.employee_skills_certifications_id_seq'::regclass);


--
-- Name: financial_periods id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.financial_periods ALTER COLUMN id SET DEFAULT nextval('public.financial_periods_id_seq'::regclass);


--
-- Name: job_levels id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_levels ALTER COLUMN id SET DEFAULT nextval('public.job_levels_id_seq'::regclass);


--
-- Name: jobs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.jobs ALTER COLUMN id SET DEFAULT nextval('public.jobs_id_seq'::regclass);


--
-- Name: journal_mappings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.journal_mappings ALTER COLUMN id SET DEFAULT nextval('public.journal_mappings_id_seq'::regclass);


--
-- Name: leads_attachments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads_attachments ALTER COLUMN id SET DEFAULT nextval('public.leads_attachments_id_seq'::regclass);


--
-- Name: leads_profile id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads_profile ALTER COLUMN id SET DEFAULT nextval('public.leads_profile_id_seq'::regclass);


--
-- Name: leave_requests id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_requests ALTER COLUMN id SET DEFAULT nextval('public.leave_requests_id_seq'::regclass);


--
-- Name: ledger_entries id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ledger_entries ALTER COLUMN id SET DEFAULT nextval('public.ledger_entries_id_seq'::regclass);


--
-- Name: locations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.locations ALTER COLUMN id SET DEFAULT nextval('public.locations_id_seq'::regclass);


--
-- Name: login_sessions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.login_sessions ALTER COLUMN id SET DEFAULT nextval('public.login_sessions_id_seq'::regclass);


--
-- Name: maintenance_records id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.maintenance_records ALTER COLUMN id SET DEFAULT nextval('public.maintenance_records_id_seq'::regclass);


--
-- Name: offboarding_processes id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.offboarding_processes ALTER COLUMN id SET DEFAULT nextval('public.offboarding_processes_id_seq'::regclass);


--
-- Name: offboarding_templates id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.offboarding_templates ALTER COLUMN id SET DEFAULT nextval('public.offboarding_templates_id_seq'::regclass);


--
-- Name: onboarding_processes id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.onboarding_processes ALTER COLUMN id SET DEFAULT nextval('public.onboarding_processes_id_seq'::regclass);


--
-- Name: onboarding_templates id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.onboarding_templates ALTER COLUMN id SET DEFAULT nextval('public.onboarding_templates_id_seq'::regclass);


--
-- Name: order_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items ALTER COLUMN id SET DEFAULT nextval('public.order_items_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: payments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments ALTER COLUMN id SET DEFAULT nextval('public.payments_id_seq'::regclass);


--
-- Name: payroll_postings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payroll_postings ALTER COLUMN id SET DEFAULT nextval('public.payroll_postings_id_seq'::regclass);


--
-- Name: payroll_runs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payroll_runs ALTER COLUMN id SET DEFAULT nextval('public.payroll_runs_id_seq'::regclass);


--
-- Name: payslips id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payslips ALTER COLUMN id SET DEFAULT nextval('public.payslips_id_seq'::regclass);


--
-- Name: performance_feedback id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.performance_feedback ALTER COLUMN id SET DEFAULT nextval('public.performance_feedback_id_seq'::regclass);


--
-- Name: performance_reviews id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.performance_reviews ALTER COLUMN id SET DEFAULT nextval('public.performance_reviews_id_seq'::regclass);


--
-- Name: permissions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.permissions ALTER COLUMN id SET DEFAULT nextval('public.permissions_id_seq'::regclass);


--
-- Name: pricing_tier_versions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pricing_tier_versions ALTER COLUMN id SET DEFAULT nextval('public.pricing_tier_versions_id_seq'::regclass);


--
-- Name: product_costing_rules id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_costing_rules ALTER COLUMN id SET DEFAULT nextval('public.product_costing_rules_id_seq'::regclass);


--
-- Name: product_nesting_job_parts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_job_parts ALTER COLUMN id SET DEFAULT nextval('public.product_nesting_job_parts_id_seq'::regclass);


--
-- Name: product_nesting_jobs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_jobs ALTER COLUMN id SET DEFAULT nextval('public.product_nesting_jobs_id_seq'::regclass);


--
-- Name: product_nesting_layouts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_layouts ALTER COLUMN id SET DEFAULT nextval('public.product_nesting_layouts_id_seq'::regclass);


--
-- Name: product_nesting_materials id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_materials ALTER COLUMN id SET DEFAULT nextval('public.product_nesting_materials_id_seq'::regclass);


--
-- Name: product_nesting_parts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_parts ALTER COLUMN id SET DEFAULT nextval('public.product_nesting_parts_id_seq'::regclass);


--
-- Name: product_offcuts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_offcuts ALTER COLUMN id SET DEFAULT nextval('public.product_offcuts_id_seq'::regclass);


--
-- Name: product_profile id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_profile ALTER COLUMN id SET DEFAULT nextval('public.product_profile_id_seq'::regclass);


--
-- Name: product_variants id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_variants ALTER COLUMN id SET DEFAULT nextval('public.product_variants_id_seq'::regclass);


--
-- Name: project_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_items ALTER COLUMN id SET DEFAULT nextval('public.project_items_id_seq'::regclass);


--
-- Name: project_team_members id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_team_members ALTER COLUMN id SET DEFAULT nextval('public.project_team_members_id_seq'::regclass);


--
-- Name: project_tool_assignments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_tool_assignments ALTER COLUMN id SET DEFAULT nextval('public.project_tool_assignments_id_seq'::regclass);


--
-- Name: project_uploaded_files id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_uploaded_files ALTER COLUMN id SET DEFAULT nextval('public.project_uploaded_files_id_seq'::regclass);


--
-- Name: projects id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.projects ALTER COLUMN id SET DEFAULT nextval('public.projects_id_seq'::regclass);


--
-- Name: quote_attachments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_attachments ALTER COLUMN id SET DEFAULT nextval('public.quote_attachments_id_seq'::regclass);


--
-- Name: quote_item_attachments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_item_attachments ALTER COLUMN id SET DEFAULT nextval('public.quote_item_attachments_id_seq'::regclass);


--
-- Name: quote_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_items ALTER COLUMN id SET DEFAULT nextval('public.quote_items_id_seq'::regclass);


--
-- Name: raw_material_movements movement_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.raw_material_movements ALTER COLUMN movement_id SET DEFAULT nextval('public.raw_material_movements_movement_id_seq'::regclass);


--
-- Name: raw_materials_profile id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.raw_materials_profile ALTER COLUMN id SET DEFAULT nextval('public.raw_materials_profile_id_seq'::regclass);


--
-- Name: rbac id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.rbac ALTER COLUMN id SET DEFAULT nextval('public.rbac_id_seq'::regclass);


--
-- Name: roles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);


--
-- Name: security_risk_scores id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.security_risk_scores ALTER COLUMN id SET DEFAULT nextval('public.security_risk_scores_id_seq'::regclass);


--
-- Name: shift id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shift ALTER COLUMN id SET DEFAULT nextval('public.shift_id_seq'::regclass);


--
-- Name: sms_queue id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_queue ALTER COLUMN id SET DEFAULT nextval('public.sms_queue_id_seq'::regclass);


--
-- Name: sms_templates id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_templates ALTER COLUMN id SET DEFAULT nextval('public.sms_templates_id_seq'::regclass);


--
-- Name: system_backups id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_backups ALTER COLUMN id SET DEFAULT nextval('public.system_backups_id_seq'::regclass);


--
-- Name: system_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_logs ALTER COLUMN id SET DEFAULT nextval('public.system_logs_id_seq'::regclass);


--
-- Name: tasks id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks ALTER COLUMN id SET DEFAULT nextval('public.tasks_id_seq1'::regclass);


--
-- Name: tax_filings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tax_filings ALTER COLUMN id SET DEFAULT nextval('public.tax_filings_id_seq'::regclass);


--
-- Name: telegram_automation_rules id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.telegram_automation_rules ALTER COLUMN id SET DEFAULT nextval('public.telegram_automation_rules_id_seq'::regclass);


--
-- Name: telegram_subscribers id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.telegram_subscribers ALTER COLUMN id SET DEFAULT nextval('public.telegram_subscribers_id_seq'::regclass);


--
-- Name: tenant_invoices id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_invoices ALTER COLUMN id SET DEFAULT nextval('public.tenant_invoices_id_seq'::regclass);


--
-- Name: tools_machinery id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tools_machinery ALTER COLUMN id SET DEFAULT nextval('public.tools_machinery_id_seq'::regclass);


--
-- Name: user_profiles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_profiles ALTER COLUMN id SET DEFAULT nextval('public.user_profiles_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: admin_login_sessions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.admin_login_sessions (id, user_id, email, role, gps_lat, gps_lon, created_at) FROM stdin;
1	ADM001	admin1@mail.com	superadmin	8.932557	38.767821	2025-12-18 13:19:31.189581
2	ADM001	admin1@mail.com	superadmin	8.932557	38.767821	2025-12-20 20:07:29.876259
3	ADM001	admin1@mail.com	superadmin	9.007923	38.767821	2026-01-09 00:18:23.062371
4	ADM001	admin1@mail.com	super_admin	9.007923	38.767821	2026-01-09 12:34:21.953774
5	ADM001	admin1@mail.com	super_admin	9.007923	38.767821	2026-01-09 12:50:12.421003
6	ADM002	admin2@mail.com	admin	9.007923	38.767821	2026-01-09 12:51:24.390773
7	ADM001	admin1@mail.com	super_admin	9.007923	38.767821	2026-01-09 12:51:49.318045
8	ADM002	admin2@mail.com	admin	9.007923	38.767821	2026-01-09 12:52:21.058765
9	ADM002	admin2@mail.com	admin	9.007923	38.767821	2026-01-09 12:54:43.968115
10	ADM001	admin1@mail.com	super_admin	9.007923	38.767821	2026-01-09 12:55:05.328935
11	ADM002	admin2@mail.com	admin	9.007923	38.767821	2026-01-09 12:55:35.984924
12	ADM002	admin2@mail.com	admin	9.007923	38.767821	2026-01-09 13:00:26.900659
13	ADM001	admin1@mail.com	super_admin	9.007923	38.767821	2026-01-09 13:00:50.319577
14	ADM002	admin2@mail.com	admin	9.007923	38.767821	2026-01-09 13:01:37.262201
15	ADM001	admin1@mail.com	super_admin	9.007923	38.767821	2026-01-09 13:01:52.413473
16	ADM002	admin2@mail.com	admin	9.007923	38.767821	2026-01-09 13:02:19.418383
17	ADM001	admin1@mail.com	super_admin	9.007923	38.767821	2026-01-09 13:03:12.89775
18	ADM001	admin1@mail.com	super_admin	8.932557	38.767821	2026-01-10 14:30:03.879989
19	ADM001	admin1@mail.com	super_admin	8.932557	38.767821	2026-01-10 14:34:03.589194
\.


--
-- Data for Name: admin_rbac; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.admin_rbac (id, user_id, roles, created_at, updated_at) FROM stdin;
1	1	[1]	2026-01-09 11:02:35.521616	2026-01-09 11:02:35.521616
2	ADM002	["test"]	2026-01-09 12:46:01.583567	2026-01-09 12:46:01.583567
\.


--
-- Data for Name: admin_roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.admin_roles (id, name, permissions) FROM stdin;
1	test	["users.read.all","users.delete.all","roles.delete.all","users.update.all","roles.read.all","tenant.update.all","backups.create","backups.download","backups.read","tenant.export"]
\.


--
-- Data for Name: admin_users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.admin_users (id, user_id, name, email, phone, password, role, created_at) FROM stdin;
2	ADM002	Admin Two	admin2@mail.com	0900000002	1234	admin	2025-12-18 13:07:47.756067
3	ADM003	Admin Three	admin3@mail.com	0900000003	1234	moderator	2025-12-18 13:07:47.756067
4	ADM004	Admin Four	admin4@mail.com	0900000004	1234	admin	2025-12-18 13:07:47.756067
5	ADM005	Admin Five	admin5@mail.com	0900000005	1234	admin	2025-12-18 13:07:47.756067
1	ADM001	Admin One	admin1@mail.com	0900000001	1234	super_admin	2025-12-18 13:07:47.756067
\.


--
-- Data for Name: ap_discrepancies; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ap_discrepancies (id, company_id, invoice_id, line_number, type, message, created_at) FROM stdin;
\.


--
-- Data for Name: ap_invoice_attachments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ap_invoice_attachments (id, company_id, invoice_id, file_name, file_url, storage_name, created_at) FROM stdin;
\.


--
-- Data for Name: ap_invoice_lines; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ap_invoice_lines (company_id, invoice_id, line_number, po_id, grn_id, item_id, description, quantity, unit_price, line_amount) FROM stdin;
\.


--
-- Data for Name: ap_invoices; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ap_invoices (company_id, invoice_id, invoice_number, vendor_id, vendor_name, invoice_date, due_date, description, total_amount, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: api_request_counts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.api_request_counts (id, company_id, user_id, request_count, last_request) FROM stdin;
1	comp-002	USR-03	2970	2026-01-08 17:36:11.583007
2968	comp-002	USR-000004	10	2026-01-08 17:55:23.451517
2973	comp-002	USR-02	291	2026-01-10 14:29:06.046901
\.


--
-- Data for Name: api_route_counts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.api_route_counts (id, route, method, request_count, last_request) FROM stdin;
1208	/leads/LEAD-01	PUT	4	2026-01-08 18:34:58.438285
1077	/periods/FP202503/open	POST	1	2025-12-31 09:43:23.03188
1525	/advanced/nesting/jobs/undefined%20(undefined)/layouts	GET	2	2026-01-04 18:29:31.310081
1501	/advanced/nesting/jobs	GET	16	2026-01-08 13:22:10.246131
947	/tax/settings	PUT	4	2025-12-29 20:21:38.835314
1079	/periods/FP202503/close	POST	1	2025-12-31 09:43:26.992236
207	/reports/kpi-dashboard	GET	305	2025-12-29 16:24:32.003011
1083	/ap	GET	4	2026-01-04 17:24:53.744603
1981	/products/customizable	GET	11	2026-01-08 12:45:52.289703
83	/finished-products	POST	1	2025-12-20 12:30:35.082679
1927	/costing	POST	5	2026-01-10 00:51:24.194816
1006	/periods/FP202501/close	POST	1	2025-12-30 00:40:26.571818
206	/reports/custom-report/accounts	GET	27	2025-12-29 16:25:46.430264
901	/forecasting/run	POST	1	2025-12-29 16:42:17.609409
1002	/periods/FP202502/open	POST	3	2025-12-31 09:44:03.172369
541	/variance/compare	POST	358	2025-12-29 16:43:37.181623
161	/quote	POST	1	2025-12-20 20:34:01.361576
1004	/periods/FP202501/open	POST	2	2025-12-30 00:40:32.185032
45	/designs	GET	113	2026-01-09 22:47:01.842978
7	/quote	GET	22	2026-01-09 20:01:17.178659
39	/raw-material-movements	GET	24	2026-01-08 13:29:22.327992
957	/tax/calculate	POST	2	2025-12-29 20:22:03.281384
905	/loan	POST	2	2025-12-29 19:08:32.920895
945	/tax/settings	GET	8	2025-12-29 20:22:06.640749
946	/tax/filings	GET	4	2025-12-29 20:22:06.75375
105	/coa	GET	12	2026-01-04 19:35:41.140281
1574	/tools-machinery	GET	15	2026-01-08 13:29:53.962821
1302	/customers/CUS-02	GET	31	2026-01-08 11:39:51.117246
1271	/customers/convert/LEAD-01	POST	1	2026-01-04 15:15:28.814495
904	/loan	GET	11	2025-12-29 19:11:26.016382
919	/loan/loan-1767024512921/schedule	GET	1	2025-12-29 19:11:46.046105
907	/loan/loan-1767023707811/schedule	GET	3	2025-12-29 19:11:48.769251
1971	/boms/rules	GET	1	2026-01-07 00:12:23.634731
1170	/reports	GET	4	2026-01-09 20:02:33.412023
114	/categories	GET	15	2026-01-08 12:15:36.916231
922	/loan/liabilities	POST	1	2025-12-29 19:12:44.009272
86	/boms	GET	65	2026-01-09 02:00:02.725854
74	/finished-products	GET	49	2026-01-08 13:29:29.408403
1384	/orders/ORD-001	GET	21	2026-01-07 21:07:41.470149
1400	/quote/QUO-001	GET	38	2026-01-09 19:59:17.376452
5	/customers	GET	77	2026-01-09 20:01:18.740363
1787	/boms/BOM-1767546039203-527	PUT	2	2026-01-04 20:06:32.760254
157	/leads	POST	3	2026-01-07 20:16:19.163771
899	/assets/disposal-report	GET	5	2026-01-04 19:41:38.938877
112	/categories/uoms	POST	2	2026-01-07 23:51:50.493746
921	/loan/liabilities	GET	5	2025-12-29 19:14:15.537053
897	/assets/depreciation	GET	5	2026-01-04 19:41:39.045898
9	/raw-materials	GET	198	2026-01-08 13:28:43.274856
203	/reports/income-statement	GET	2	2025-12-29 16:01:41.159993
205	/reports/cash-flow	GET	1	2025-12-29 16:11:01.112813
175	/quote/new	GET	17	2026-01-09 19:59:13.294228
111	/categories/uoms	GET	16	2026-01-07 23:59:21.532725
72	/currency	GET	3	2026-01-04 17:53:50.751186
975	/financial-periods	GET	6	2025-12-30 00:24:37.564717
2014	/products/PRD-1767775140175-D2TA	GET	99	2026-01-10 00:40:34.550168
1409	/budget	POST	14	2026-01-04 17:42:49.736486
927	/payroll/integration/history	GET	9	2025-12-29 20:21:09.038113
928	/payroll/integration/summary	GET	9	2025-12-29 20:21:09.230332
1018	/periods/settings	POST	3	2025-12-30 00:43:47.328499
1707	/raw-materials/RM-001	PUT	3	2026-01-08 00:59:16.566441
165	/orders	POST	4	2026-01-07 21:08:33.038487
1303	/customers/CUS-02	PUT	3	2026-01-04 15:34:56.149834
1033	/periods/FP202502/close	POST	1	2025-12-30 00:44:38.015492
1276	/customers/CUS-01	GET	10	2026-01-08 11:39:57.890728
65	/journal/entries	GET	31	2026-01-08 18:21:23.532857
1295	/customers	POST	4	2026-01-08 18:09:47.840368
1600	/journal	POST	1	2026-01-04 19:04:34.692306
985	/periods/1/open	POST	4	2025-12-30 00:30:19.938
998	/periods/2/open	POST	1	2025-12-30 00:30:32.036348
1684	/suppliers	POST	1	2026-01-04 19:42:49.523696
195	/budget	GET	52	2026-01-04 17:43:12.678682
981	/periods	GET	52	2026-01-08 18:22:10.049283
41	/products	GET	146	2026-01-09 22:47:05.052374
983	/periods	POST	6	2025-12-31 09:43:15.292951
1585	/coa	POST	2	2026-01-04 19:03:41.076447
124	/fixed-assets/location	GET	15	2026-01-07 20:03:37.635366
8	/orders	GET	58	2026-01-09 20:02:00.894875
91	/ar	GET	9	2026-01-04 17:54:32.613408
1084	/suppliers	GET	21	2026-01-04 19:42:49.686086
1503	/advanced/nesting/materials	GET	16	2026-01-08 13:22:10.245277
1502	/advanced/nesting/parts	GET	12	2026-01-08 12:49:30.701491
1622	/boms/undefined	GET	32	2026-01-08 12:42:34.34384
164	/orders/leads-with-quotes	GET	13	2026-01-09 20:02:30.772686
898	/assets/	GET	5	2026-01-04 19:41:39.07077
1611	/boms/BOM-1767543908025-226	GET	46	2026-01-04 22:33:17.888969
1612	/boms/BOM-1767543908025-226	PUT	1	2026-01-04 19:30:50.256764
1591	/coa/ACC-0001	PUT	1	2026-01-04 19:03:52.90108
106	/coa/tree	GET	12	2026-01-04 19:35:41.162354
1689	/raw-materials	POST	3	2026-01-04 19:43:40.80789
1954	/boms/BOM-1767733215775-629	GET	16	2026-01-09 00:07:54.607858
1608	/boms	POST	3	2026-01-07 00:00:16.781825
64	/journal	GET	31	2026-01-08 18:21:23.52865
160	/quote/leads	GET	44	2026-01-09 20:01:59.419119
1761	/boms/BOM-1767546039203-527	GET	46	2026-01-04 22:51:36.886739
2	/leads/existing	GET	173	2026-01-09 20:01:35.682092
1	/leads	GET	191	2026-01-09 20:01:31.799815
101	/fixed-assets	GET	24	2026-01-08 13:29:50.998123
1972	/customizable	GET	9	2026-01-07 00:36:55.496826
1705	/raw-materials/RM-001	GET	11	2026-01-08 13:28:52.744687
1984	/products	POST	27	2026-01-07 11:39:00.164908
1099	/leads/LEAD-01	GET	79	2026-01-08 18:34:58.603421
2485	/reports/montecarlo	POST	13	2026-01-08 11:41:03.682549
1473	/costing	GET	60	2026-01-10 14:29:06.048384
115	/categories	POST	3	2026-01-08 12:15:36.177674
1016	/periods/settings	GET	25	2026-01-08 18:22:10.048373
2553	/orders/ORD-001	DELETE	1	2026-01-07 21:08:39.811218
2567	/orders/ORD-002	PUT	1	2026-01-07 23:47:30.149319
2566	/orders/ORD-002	GET	2	2026-01-07 23:47:30.588393
2367	/fixed-assets/ASSET-001	GET	14	2026-01-07 23:48:55.143485
2032	/products/PRD-1767775140175-D2TA	PUT	8	2026-01-07 12:29:48.508253
2597	/tools-machinery	POST	1	2026-01-07 23:56:05.306703
2917	/advanced/nesting/jobs/undefined/status	PUT	1	2026-01-08 12:49:45.059512
2170	/designs/DSG-1767778394026-PZXA/status	PATCH	2	2026-01-07 12:36:48.205484
2159	/designs/DSG-1767778394026-PZXA	GET	8	2026-01-07 12:36:53.475197
2935	/advanced/offcuts	GET	4	2026-01-08 13:22:10.245135
110	/raw-materials/location	GET	103	2026-01-08 13:28:53.385527
40	/raw-material-movements/lookups	GET	18	2026-01-08 13:29:24.857188
2195	/designs/DSG-1767779776061-NT3E	GET	22	2026-01-07 13:35:29.975845
2151	/designs	POST	4	2026-01-07 14:04:22.588866
2623	/tools-machinery/1	PUT	2	2026-01-07 23:58:39.084576
3005	/customers/CUS-03	PUT	3	2026-01-08 18:30:56.406986
2600	/tools-machinery/1	GET	20	2026-01-07 23:58:42.61445
2593	/tools-machinery/lookup	GET	16	2026-01-07 23:59:07.318058
2364	/fixed-assets	POST	1	2026-01-07 20:03:37.496713
3004	/customers/CUS-03	GET	9	2026-01-08 20:24:27.852522
2372	/maintenance	POST	1	2026-01-07 20:07:38.96492
2248	/designs/DSG-1767783862955-MAPA	GET	22	2026-01-09 00:07:39.706302
2681	/raw-material-movements	POST	1	2026-01-08 01:02:54.002447
2370	/maintenance	GET	8	2026-01-07 20:14:22.59692
2717	/customers/CUS-01	PUT	1	2026-01-08 11:39:48.300643
2687	/raw-material-movements/1	GET	6	2026-01-08 12:14:58.21043
2025	/products/PRD-1767775140175-D2TA/status	PATCH	6	2026-01-08 12:26:56.77201
\.


--
-- Data for Name: ar_invoice_attachments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ar_invoice_attachments (id, company_id, invoice_id, file_name, file_url, storage_name, created_at) FROM stdin;
\.


--
-- Data for Name: ar_invoice_lines; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ar_invoice_lines (company_id, invoice_id, line_number, item_id, description, quantity, unit_price, line_amount) FROM stdin;
\.


--
-- Data for Name: ar_invoices; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ar_invoices (company_id, invoice_id, invoice_number, customer_id, customer_name, invoice_date, due_date, description, total_amount, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: ar_payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ar_payments (id, company_id, invoice_id, payment_date, amount, method, reference, created_at) FROM stdin;
\.


--
-- Data for Name: assets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.assets (company_id, asset_id, asset_name, category, location, serial_number, status, assigned_to, acquisition_date, acquisition_value, current_value, depreciation_method, useful_life_years, notes, created_at) FROM stdin;
comp-002	ASSET-001	test	Vehicles	la	sn-23-df-34	In Use	Yabets Mebratu	2026-01-08	232134.00	123123.00	Straight-line	12	asfasdasffsdf	2026-01-07 20:03:37.504016
\.


--
-- Data for Name: assigned_tools; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.assigned_tools (id, company_id, asset_id, asset_name, asset_type, employee_id, employee_name, assignment_date, return_date, status, notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: attendance_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.attendance_logs (company_id, attendance_id, employee_id, event_date, clock_in_time, clock_out_time, break_start_time, break_end_time, total_hours, status, notes, location, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.audit_logs (audit_id, company_id, user_id, created_at, endpoint, record_id, ip_address, user_agent, action, before_data, after_data, details, user_name) FROM stdin;
1	comp-002	USR-03	2025-12-20 13:16:41.928084	/api/tenant/inventory/categories/uoms	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "kg"}	{"name": "kg", "uom_id": "uom-001", "company_id": "comp-002"}	{"status":201,"duration":21}	\N
2	comp-002	USR-03	2025-12-20 13:16:49.38676	/api/tenant/inventory/categories	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "test"}	{"name": "test", "company_id": "comp-002", "category_id": "cat-001"}	{"status":201,"duration":57}	\N
3	comp-002	USR-03	2025-12-20 20:33:32.552609	/api/tenant/crm/leads	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "John Doe", "email": "aisha.demisse@example.com", "notes": "asdds", "status": "Contacted", "address": "Meskel Flower, Addis Ababa", "priority": "Medium", "lead_type": "Individual", "assigned_to": "Liya - Designer", "lead_source": "Referral", "referred_by": "sdfsdf", "primary_phone": "+251949134450", "service_requested": "Commercial Seating"}	{"data": {"name": "John Doe", "email": "aisha.demisse@example.com", "address": "Meskel Flower, Addis Ababa", "lead_id": "LEAD-01", "lead_type": "Individual", "company_id": "comp-002", "created_at": "2025-12-20T17:33:32.535Z", "attachments": [], "customer_id": null, "primary_phone": "+251949134450", "latest_profile": {"id": "1", "notes": "asdds", "status": "Contacted", "lead_id": "LEAD-01", "priority": "Medium", "company_id": "comp-002", "created_at": "2025-12-20T17:33:32.535Z", "updated_at": "2025-12-20T17:33:32.535Z", "assigned_to": "Liya - Designer", "lead_source": "Referral", "referred_by": "sdfsdf", "service_requested": "Commercial Seating"}, "contact_person_job": null, "contact_person_name": null, "contact_person_number": null}, "message": "OK", "success": true}	{"status":200,"duration":118}	\N
4	comp-002	USR-03	2025-12-20 20:34:01.380387	/api/tenant/crm/quote	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"items": [{"name": "qweas", "price": 12, "quantity": 1, "unit_price": 12, "attachments": [], "threeDAttachment": [], "descriptionAttachment": []}], "status": "Accepted", "lead_id": "LEAD-01", "version": 1, "tax_rate": 15, "attachments": [], "payment_terms": "Net 30", "delivery_terms": "Ex-Works", "expiration_date": "2025-12-26", "discount_percent": 12, "service_inquired": "Commercial Seating", "internal_margin_percent": "12"}	{"data": {"items": [{"id": "1", "name": "qweas", "quantity": 1, "quote_id": "QUO-001", "company_id": "comp-002", "created_at": "2025-12-20T17:34:01.365Z", "unit_price": "12.00", "updated_at": "2025-12-20T17:34:01.365Z", "description": null}], "status": "Accepted", "lead_id": "LEAD-01", "version": 1, "quote_id": "QUO-001", "tax_rate": "15.00", "company_id": "comp-002", "created_at": "2025-12-20T17:34:01.365Z", "updated_at": "2025-12-20T17:34:01.365Z", "payment_terms": "Net 30", "delivery_terms": "Ex-Works", "expiration_date": "2025-12-25T21:00:00.000Z", "discount_percent": "12.00", "service_inquired": "Commercial Seating", "internal_margin_percent": "12.00"}, "message": "OK", "success": true}	{"status":200,"duration":94}	\N
5	comp-002	USR-03	2025-12-20 20:34:10.365057	/api/tenant/crm/orders	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"status": "Confirmed", "deposit": "", "lead_id": "LEAD-01", "quote_id": "QUO-001", "createdAt": "2025-12-20T17:34:10.305Z", "orderDate": "2025-12-20", "orderItems": [{"name": "qweas", "quantity": 1, "unit_price": 12}], "assigned_to": "", "attachments": [], "totalAmount": 12, "deliveryDate": "", "projectManager": "", "deliveryAddress": "Meskel Flower, Addis Ababa", "specialInstructions": ""}	\N	{"status":500,"duration":38}	\N
6	comp-002	USR-03	2025-12-20 20:34:17.442652	/api/tenant/crm/orders	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"status": "Confirmed", "deposit": "", "lead_id": "LEAD-01", "quote_id": "QUO-001", "createdAt": "2025-12-20T17:34:17.385Z", "orderDate": "2025-12-20", "orderItems": [{"name": "qweas", "quantity": 1, "unit_price": 12}], "assigned_to": "", "attachments": [], "totalAmount": 12, "deliveryDate": "2025-12-24", "projectManager": "", "deliveryAddress": "Meskel Flower, Addis Ababa", "specialInstructions": ""}	\N	{"status":500,"duration":22}	\N
7	comp-002	USR-03	2025-12-20 20:35:46.596136	/api/tenant/crm/orders	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"status": "Confirmed", "deposit": "", "lead_id": "LEAD-01", "quote_id": "QUO-001", "createdAt": "2025-12-20T17:35:46.461Z", "orderDate": "2025-12-20", "orderItems": [{"name": "qweas", "quantity": 1, "unit_price": 12}], "assigned_to": "", "attachments": [], "totalAmount": 12, "deliveryDate": "2025-12-24", "projectManager": "", "deliveryAddress": "Meskel Flower, Addis Ababa", "specialInstructions": ""}	{"data": {"id": "1", "items": [{"id": "1", "order_id": "ORD-001", "quantity": 1, "quote_id": "QUO-001", "company_id": "comp-002", "created_at": "2025-12-20T17:35:46.473Z", "unit_price": "12.00", "updated_at": "2025-12-20T17:35:46.473Z", "description": null, "product_name": "qweas"}], "notes": "", "status": "Confirmed", "lead_id": "LEAD-01", "order_id": "ORD-001", "quote_id": "QUO-001", "company_id": "comp-002", "created_at": "2025-12-20T17:35:46.473Z", "order_date": "2025-12-19T21:00:00.000Z", "updated_at": "2025-12-20T17:35:46.473Z", "total_amount": "12.00", "delivery_date": "2025-12-23T21:00:00.000Z", "delivery_address": "Meskel Flower, Addis Ababa"}, "message": "Created", "success": true}	{"status":201,"duration":28}	\N
8	comp-002	USR-03	2025-12-20 21:02:11.103102	/api/tenant/hr/employee	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "123 Main St, Addis Ababa", "bank_name": "cbe", "full_name": "sdfasdasd", "hire_date": "2025-12-17", "job_title": "HR Manager", "new_skill": "", "department": "HR", "reports_to": "EMP-002", "base_salary": "3000", "national_id": "123123234234234", "nationality": "Ethiopian", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-12-17", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "Remote", "marital_status": "Single", "emergency_contacts": [{"name": "werer", "phone": "21323423", "national_id": "12312", "relationship": "asdas"}], "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"test\\"},{\\"certification_name\\":\\"fsdfdff\\",\\"issued_by\\":\\"erterwe\\",\\"expiry_date\\":\\"2025-12-10\\"}]"}	{"data": {"employee_id": "EMP-001", "employment_detail_id": "1"}, "message": "Created", "success": true}	{"status":201,"duration":186}	\N
570	comp-002	USR-03	2026-01-08 00:37:43.688794	/api/tenant/hr/departments/DEPT-314833	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	DELETE	\N	{"removed": false, "success": true}	{"status":200,"duration":4}	\N
9	comp-002	USR-03	2025-12-20 21:05:59.763652	/api/tenant/hr/employee	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "bank_name": "cbe", "full_name": "Charlie Chaplin", "hire_date": "2025-12-20", "job_title": "HR Manager", "new_skill": "", "department": "HR", "reports_to": "EMP-002", "base_salary": "3000", "national_id": "12312321312124123", "nationality": "Ethiopian", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-12-09", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "Remote", "deputy_manager": "EMP-002", "marital_status": "Single", "emergency_contacts": [{"name": "werer", "phone": "wrqweqwe", "national_id": "12312", "relationship": "asdas"}], "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"fsdfsdf\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-12-15\\"}]"}	{"data": {"employee_id": "EMP-002", "employment_detail_id": "1"}, "message": "Created", "success": true}	{"status":201,"duration":87}	\N
10	comp-002	USR-03	2025-12-20 21:06:31.20973	/api/tenant/hr/employee/EMP-002	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "interval": "", "bank_name": "cbe", "full_name": "Charlie Chaplin", "hire_date": "2025-12-19T21:00:00.000Z", "job_title": "HR Manager", "new_skill": "", "department": "HR", "reports_to": "EMP-002", "base_salary": "3000.00", "national_id": "98", "nationality": "Ethiopian", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-12-08T21:00:00.000Z", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "Remote", "marital_status": "Single", "emergency_contacts": [{"name": "asdsad", "phone": "wrqweqwe", "national_id": "", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"fsdfsdf\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-12-14T21:00:00.000Z\\"}]"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2025-12-20T18:06:31.196Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-12-07T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": null, "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":140}	\N
11	comp-002	USR-03	2025-12-20 21:06:47.239569	/api/tenant/hr/employee/EMP-002	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "interval": "", "bank_name": "cbe", "full_name": "Charlie Chaplin", "hire_date": "2025-12-18T21:00:00.000Z", "job_title": "HR Manager", "new_skill": "", "department": "HR", "reports_to": "EMP-002", "base_salary": "3000.00", "national_id": "98", "nationality": "Ethiopian", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-12-07T21:00:00.000Z", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "Remote", "marital_status": "Single", "emergency_contacts": [{"name": "asdsad", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"fsdfsdf\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-12-13T21:00:00.000Z\\"}]"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2025-12-20T18:06:47.223Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-12-06T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": null, "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":86}	\N
12	comp-002	USR-03	2025-12-20 22:23:37.042632	/api/tenant/hr/employee/EMP-002	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "interval": "", "bank_name": "cbe", "full_name": "Charlie Chaplin", "hire_date": "2025-12-17T21:00:00.000Z", "job_title": "HR Manager", "new_skill": "", "department": "HR", "reports_to": "EMP-002", "base_salary": "3000.00", "national_id": "98", "nationality": "Ethiopian", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-12-06T21:00:00.000Z", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "Remote", "marital_status": "Single", "emergency_contacts": [{"name": "asdsad", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"fsdfsdf\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-12-12T21:00:00.000Z\\"}]"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2025-12-20T19:23:37.019Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-12-05T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": null, "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":110}	\N
18	comp-002	USR-03	2025-12-20 22:39:43.187524	/api/tenant/hr/onboarding	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"tasks": [{"name": "getting there pc", "status": "pending", "dueDate": "2025-12-21", "documents": [], "assignedTo": "IT", "completionDate": null, "dueDateOffsetDays": 1}], "status": "in_progress", "start_date": "2025-12-20", "employee_id": "EMP-002", "template_id": 1, "employee_name": "Charlie Chaplin", "employee_department": null}	{"data": {"id": 1, "tasks": [{"name": "getting there pc", "status": "pending", "dueDate": "2025-12-21", "documents": [], "assignedTo": "IT", "completionDate": null, "dueDateOffsetDays": 1}], "status": "in_progress", "company_id": "comp-002", "created_at": "2025-12-20T19:39:43.168Z", "process_id": "PROC-1766259583136", "start_date": "2025-12-19T21:00:00.000Z", "updated_at": "2025-12-20T19:39:43.168Z", "employee_id": "EMP-002", "template_id": "1", "employee_name": "Charlie Chaplin", "template_name": "Templete for its", "employee_department": "test"}, "message": "Created", "success": true}	{"status":201,"duration":35}	\N
13	comp-002	USR-03	2025-12-20 22:32:07.008725	/api/tenant/hr/employee/EMP-002	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "interval": "", "bank_name": "cbe", "full_name": "Charlie Chaplin", "hire_date": "2025-12-16T21:00:00.000Z", "job_title": "HR Manager", "new_skill": "", "department": "HR", "reports_to": "EMP-002", "base_salary": "3000.00", "national_id": "98", "nationality": "Ethiopian", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-12-05T21:00:00.000Z", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "Remote", "marital_status": "Single", "emergency_contacts": [{"name": "asdsad", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"fsdfsdf\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-12-11T21:00:00.000Z\\"}]"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2025-12-20T19:32:06.970Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-12-04T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": null, "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":33}	\N
14	comp-002	USR-03	2025-12-20 22:34:10.654631	/api/tenant/hr/employee/EMP-002	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "interval": "", "bank_name": "cbe", "full_name": "Charlie Chaplin", "hire_date": "2025-12-15T21:00:00.000Z", "job_title": "HR Manager", "new_skill": "", "department": "DEPT-333274", "reports_to": "EMP-002", "base_salary": "3000.00", "national_id": "98", "nationality": "Ethiopian", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-12-04T21:00:00.000Z", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "1", "marital_status": "Single", "emergency_contacts": [{"name": "asdsad", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"fsdfsdf\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-12-10T21:00:00.000Z\\"}]"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2025-12-20T19:34:10.643Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-12-03T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": null, "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":20}	\N
15	comp-002	USR-03	2025-12-20 22:34:23.772469	/api/tenant/hr/employee/EMP-002	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "interval": "", "bank_name": "cbe", "full_name": "Charlie Chaplin", "hire_date": "2025-12-14T21:00:00.000Z", "job_title": "JOB-522946", "new_skill": "", "department": "DEPT-333274", "reports_to": "EMP-002", "base_salary": "3000.00", "national_id": "98", "nationality": "Ethiopian", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-12-03T21:00:00.000Z", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "1", "marital_status": "Single", "emergency_contacts": [{"name": "asdsad", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"fsdfsdf\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-12-09T21:00:00.000Z\\"}]"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2025-12-20T19:34:23.757Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-12-02T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": null, "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":20}	\N
16	comp-002	USR-03	2025-12-20 22:38:28.605502	/api/tenant/hr/employee/EMP-002	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "interval": "", "bank_name": "cbe", "full_name": "Charlie Chaplin", "hire_date": "2025-12-13T21:00:00.000Z", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "EMP-002", "base_salary": "3000.00", "national_id": "98", "nationality": "Ethiopian", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-12-02T21:00:00.000Z", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "marital_status": "Single", "emergency_contacts": [{"name": "asdsad", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"fsdfsdf\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-12-08T21:00:00.000Z\\"}]"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2025-12-20T19:38:28.591Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-12-01T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": null, "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":19}	\N
17	comp-002	USR-03	2025-12-20 22:39:33.739987	/api/tenant/hr/onboarding/templates	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "Templete for its", "tasks": [{"name": "getting there pc", "status": "pending", "documents": [], "assignedTo": "IT", "dueDateOffsetDays": 1}], "description": "dsfsdfdasd"}	{"data": {"id": 1, "name": "Templete for its", "tasks": [{"name": "getting there pc", "status": "pending", "documents": [], "assignedTo": "IT", "dueDateOffsetDays": 1}], "company_id": "comp-002", "created_at": "2025-12-20T19:39:33.730Z", "updated_at": "2025-12-20T19:39:33.730Z", "description": "dsfsdfdasd", "template_id": "TPL-1766259573655"}, "message": "Created", "success": true}	{"status":201,"duration":143}	\N
19	comp-002	USR-03	2025-12-20 22:44:26.585964	/api/tenant/hr/performance/reviews	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"goals": [{"status": "Completed", "description": "sfdfsd"}], "employeeId": "EMP-002", "reviewDate": "2025-12-20", "reviewType": "probation", "reviewerId": "current-user-id", "attachments": [], "employeeName": "Charlie Chaplin", "reviewerName": "Current User (HR Admin)", "overallRating": "2", "developmentPlan": "dfdasdasd", "overallComments": "lol", "reviewPeriodEnd": "2025-12-20", "employeeComments": "adsfsdfadf", "reviewPeriodStart": "2025-12-18", "performanceRatings": {"teamwork": {"rating": "2", "comments": "wow"}, "innovation": {"rating": "3", "comments": "idgaf"}, "leadership": {"rating": "3", "comments": "123"}, "adaptability": {"rating": "2", "comments": "idc"}, "communication": {"rating": "1", "comments": "test"}, "job_knowledge": {"rating": "2", "comments": "hi"}, "problem_solving": {"rating": "5", "comments": "5"}}}	{"data": {"goals": [{"status": "Completed", "description": "sfdfsd"}], "score": "2", "summary": "lol", "review_id": "PR-3c81c520-e438-48d6-a842-0db48105f5b6", "employeeId": "EMP-002", "period_end": "2025-12-20", "reviewDate": "2025-12-20", "reviewType": "probation", "reviewerId": "current-user-id", "attachments": [], "employee_id": "EMP-002", "review_date": "2025-12-20", "reviewer_id": "current-user-id", "employeeName": "Charlie Chaplin", "period_start": "2025-12-18", "reviewerName": "Current User (HR Admin)", "overallRating": "2", "developmentPlan": "dfdasdasd", "overallComments": "lol", "reviewPeriodEnd": "2025-12-20", "employeeComments": "adsfsdfadf", "reviewPeriodStart": "2025-12-18", "performanceRatings": {"teamwork": {"rating": "2", "comments": "wow"}, "innovation": {"rating": "3", "comments": "idgaf"}, "leadership": {"rating": "3", "comments": "123"}, "adaptability": {"rating": "2", "comments": "idc"}, "communication": {"rating": "1", "comments": "test"}, "job_knowledge": {"rating": "2", "comments": "hi"}, "problem_solving": {"rating": "5", "comments": "5"}}}, "message": "Created", "success": true}	{"status":201,"duration":78}	\N
20	comp-002	USR-03	2025-12-20 23:04:22.809196	/api/tenant/hr/performance/reviews	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"goals": [{"status": "In Progress", "description": "dfgdf"}], "employeeId": "EMP-002", "reviewDate": "2025-12-20", "reviewType": "annual", "reviewerId": "current-user-id", "attachments": [], "employeeName": "Charlie Chaplin", "reviewerName": "Current User (HR Admin)", "overallRating": "2", "developmentPlan": "dsfs", "overallComments": "dfg", "reviewPeriodEnd": "2025-12-16", "employeeComments": "sdgfsdf", "reviewPeriodStart": "2025-12-24", "performanceRatings": {"teamwork": {"rating": "3", "comments": "fgdfg"}, "innovation": {"rating": "4", "comments": "XCCGf"}, "leadership": {"rating": "3", "comments": "ASD"}, "adaptability": {"rating": "2", "comments": "AS"}, "communication": {"rating": "3", "comments": "dsfsd"}, "job_knowledge": {"rating": "4", "comments": "dsfsdf"}, "problem_solving": {"rating": "4", "comments": "dfsdf"}}}	{"data": {"goals": [{"status": "In Progress", "description": "dfgdf"}], "reviewId": "PR-39b041e9-d56a-409a-ab9b-6d7951b3b53a", "createdAt": "2025-12-20T20:04:22.796Z", "updatedAt": "2025-12-20T20:04:22.796Z", "employeeId": "EMP-002", "reviewDate": "2025-12-19", "reviewerId": "current-user-id", "attachments": [], "overallRating": "2", "developmentPlan": "dsfs", "overallComments": "dfg", "reviewPeriodEnd": "2025-12-15", "reviewPeriodStart": "2025-12-23", "performanceRatings": {"teamwork": {"rating": "3", "comments": "fgdfg"}, "innovation": {"rating": "4", "comments": "XCCGf"}, "leadership": {"rating": "3", "comments": "ASD"}, "adaptability": {"rating": "2", "comments": "AS"}, "communication": {"rating": "3", "comments": "dsfsd"}, "job_knowledge": {"rating": "4", "comments": "dsfsdf"}, "problem_solving": {"rating": "4", "comments": "dfsdf"}}}, "message": "Created", "success": true}	{"status":201,"duration":88}	\N
21	comp-002	USR-03	2025-12-20 23:57:48.485328	/api/tenant/hr/leave-request	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"reason": "sdadasdas", "end_date": "2025-12-23", "leave_type": "sick", "start_date": "2025-12-17", "employee_id": ""}	{"data": {"id": "1", "reason": "sdadasdas", "status": "Pending", "end_date": "2025-12-22T21:00:00.000Z", "company_id": "comp-002", "created_at": "2025-12-20T20:57:48.462Z", "created_by": null, "leave_type": "sick", "start_date": "2025-12-16T21:00:00.000Z", "updated_at": "2025-12-20T20:57:48.462Z", "employee_id": "", "number_of_days": 7, "approver_comments": null}, "message": "Created", "success": true}	{"status":201,"duration":140}	\N
22	comp-003	USR-03	2025-12-21 00:18:22.281966	/api/tenant/auth/logout	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	\N	{"status":404,"duration":1}	\N
24	comp-002	USR-03	2025-12-29 16:36:59.629161	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":506}	\N
25	comp-002	USR-03	2025-12-29 16:36:59.645892	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":825}	\N
23	comp-002	USR-03	2025-12-29 16:36:59.625785	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":965}	\N
26	comp-002	USR-03	2025-12-29 16:37:00.254149	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":983}	\N
27	comp-002	USR-03	2025-12-29 16:37:00.25432	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":607}	\N
28	comp-002	USR-03	2025-12-29 16:37:00.29155	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1178}	\N
29	comp-002	USR-03	2025-12-29 16:37:01.153653	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":251}	\N
30	comp-002	USR-03	2025-12-29 16:37:01.164994	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":934}	\N
31	comp-002	USR-03	2025-12-29 16:37:01.170539	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":400}	\N
32	comp-002	USR-03	2025-12-29 16:37:01.180368	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":873}	\N
33	comp-002	USR-03	2025-12-29 16:37:01.190218	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":918}	\N
34	comp-002	USR-03	2025-12-29 16:37:01.200434	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1767}	\N
35	comp-002	USR-03	2025-12-29 16:37:01.299602	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":753}	\N
36	comp-002	USR-03	2025-12-29 16:37:01.719042	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":936}	\N
37	comp-002	USR-03	2025-12-29 16:37:02.522913	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1549}	\N
38	comp-002	USR-03	2025-12-29 16:37:02.52362	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":734}	\N
39	comp-002	USR-03	2025-12-29 16:37:02.523877	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":927}	\N
40	comp-002	USR-03	2025-12-29 16:37:03.348475	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":528}	\N
41	comp-002	USR-03	2025-12-29 16:37:03.357874	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":2254}	\N
42	comp-002	USR-03	2025-12-29 16:37:03.681528	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":796}	\N
43	comp-002	USR-03	2025-12-29 16:37:03.910435	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":777}	\N
44	comp-002	USR-03	2025-12-29 16:37:04.056176	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1163}	\N
45	comp-002	USR-03	2025-12-29 16:37:04.511284	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1013}	\N
47	comp-002	USR-03	2025-12-29 16:37:04.514968	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1209}	\N
46	comp-002	USR-03	2025-12-29 16:37:04.514293	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1033}	\N
48	comp-002	USR-03	2025-12-29 16:37:04.695736	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":939}	\N
49	comp-002	USR-03	2025-12-29 16:37:04.787858	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":728}	\N
50	comp-002	USR-03	2025-12-29 16:37:05.488582	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":863}	\N
51	comp-002	USR-03	2025-12-29 16:37:06.016849	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":777}	\N
52	comp-002	USR-03	2025-12-29 16:37:06.018065	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1245}	\N
53	comp-002	USR-03	2025-12-29 16:37:06.423777	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":929}	\N
54	comp-002	USR-03	2025-12-29 16:37:06.431209	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":841}	\N
55	comp-002	USR-03	2025-12-29 16:37:06.658002	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1435}	\N
56	comp-002	USR-03	2025-12-29 16:37:06.65993	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1177}	\N
57	comp-002	USR-03	2025-12-29 16:37:06.667899	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":800}	\N
58	comp-002	USR-03	2025-12-29 16:37:06.808354	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1603}	\N
59	comp-002	USR-03	2025-12-29 16:37:06.808612	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1332}	\N
60	comp-002	USR-03	2025-12-29 16:37:06.962397	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":898}	\N
61	comp-002	USR-03	2025-12-29 16:37:06.966856	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1836}	\N
62	comp-002	USR-03	2025-12-29 16:37:06.968275	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1707}	\N
63	comp-002	USR-03	2025-12-29 16:37:07.177044	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":827}	\N
64	comp-002	USR-03	2025-12-29 16:37:07.458491	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1918}	\N
65	comp-002	USR-03	2025-12-29 16:37:07.461668	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1367}	\N
66	comp-002	USR-03	2025-12-29 16:37:07.532916	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":245}	\N
67	comp-002	USR-03	2025-12-29 16:37:07.726986	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":549}	\N
68	comp-002	USR-03	2025-12-29 16:37:07.729374	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":766}	\N
69	comp-002	USR-03	2025-12-29 16:37:08.201723	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":444}	\N
71	comp-002	USR-03	2025-12-29 16:37:08.216125	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":586}	\N
70	comp-002	USR-03	2025-12-29 16:37:08.215907	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":454}	\N
72	comp-002	USR-03	2025-12-29 16:37:08.743439	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":647}	\N
73	comp-002	USR-03	2025-12-29 16:37:08.912721	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":699}	\N
74	comp-002	USR-03	2025-12-29 16:37:08.91288	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":708}	\N
75	comp-002	USR-03	2025-12-29 16:37:09.049496	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":458}	\N
76	comp-002	USR-03	2025-12-29 16:37:09.087237	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":727}	\N
77	comp-002	USR-03	2025-12-29 16:37:09.088538	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1191}	\N
78	comp-002	USR-03	2025-12-29 16:37:09.160558	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":831}	\N
79	comp-002	USR-03	2025-12-29 16:37:10.241586	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":923}	\N
80	comp-002	USR-03	2025-12-29 16:37:10.469422	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1155}	\N
81	comp-002	USR-03	2025-12-29 16:37:10.478274	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":749}	\N
82	comp-002	USR-03	2025-12-29 16:37:10.500159	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1109}	\N
83	comp-002	USR-03	2025-12-29 16:37:10.627197	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":838}	\N
84	comp-002	USR-03	2025-12-29 16:37:11.186404	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1107}	\N
85	comp-002	USR-03	2025-12-29 16:37:11.192002	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":624}	\N
86	comp-002	USR-03	2025-12-29 16:37:11.194479	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1434}	\N
87	comp-002	USR-03	2025-12-29 16:37:11.520396	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":405}	\N
88	comp-002	USR-03	2025-12-29 16:37:11.544723	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1529}	\N
89	comp-002	USR-03	2025-12-29 16:37:11.619664	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":289}	\N
90	comp-002	USR-03	2025-12-29 16:37:12.264514	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":711}	\N
91	comp-002	USR-03	2025-12-29 16:37:12.26615	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":887}	\N
92	comp-002	USR-03	2025-12-29 16:37:12.290593	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":503}	\N
93	comp-002	USR-03	2025-12-29 16:37:12.433695	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":903}	\N
94	comp-002	USR-03	2025-12-29 16:37:12.435478	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":559}	\N
95	comp-002	USR-03	2025-12-29 16:37:12.481043	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":1155}	\N
96	comp-002	USR-03	2025-12-29 16:37:12.482379	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":877}	\N
97	comp-002	USR-03	2025-12-29 16:37:12.697233	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":854}	\N
98	comp-002	USR-03	2025-12-29 16:37:12.899141	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":762}	\N
99	comp-002	USR-03	2025-12-29 16:37:12.900565	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":852}	\N
100	comp-002	USR-03	2025-12-29 16:37:12.908084	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":948}	\N
101	comp-002	USR-03	2025-12-29 16:37:12.998579	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":641}	\N
102	comp-002	USR-03	2025-12-29 16:37:13.026725	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":545}	\N
103	comp-002	USR-03	2025-12-29 16:37:13.29399	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":575}	\N
104	comp-002	USR-03	2025-12-29 16:37:13.295118	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":605}	\N
105	comp-002	USR-03	2025-12-29 16:37:13.301291	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":346}	\N
106	comp-002	USR-03	2025-12-29 16:37:13.30183	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":667}	\N
107	comp-002	USR-03	2025-12-29 16:37:13.301992	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":478}	\N
108	comp-002	USR-03	2025-12-29 16:37:13.320247	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":279}	\N
109	comp-002	USR-03	2025-12-29 16:37:13.379369	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":302}	\N
110	comp-002	USR-03	2025-12-29 16:37:13.432616	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":299}	\N
111	comp-002	USR-03	2025-12-29 16:37:13.43318	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":325}	\N
112	comp-002	USR-03	2025-12-29 16:37:14.03832	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":371}	\N
113	comp-002	USR-03	2025-12-29 16:37:14.08317	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":155}	\N
115	comp-002	USR-03	2025-12-29 16:37:14.103348	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":235}	\N
114	comp-002	USR-03	2025-12-29 16:37:14.103462	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":128}	\N
116	comp-002	USR-03	2025-12-29 16:37:14.109469	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":281}	\N
117	comp-002	USR-03	2025-12-29 16:37:14.111084	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":368}	\N
118	comp-002	USR-03	2025-12-29 16:37:14.111943	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":244}	\N
119	comp-002	USR-03	2025-12-29 16:37:17.587701	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":3597}	\N
120	comp-002	USR-03	2025-12-29 16:37:18.027133	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":4280}	\N
121	comp-002	USR-03	2025-12-29 16:37:29.250579	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15517}	\N
122	comp-002	USR-03	2025-12-29 16:37:55.61753	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":41494}	\N
123	comp-002	USR-03	2025-12-29 16:37:57.860764	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":97}	\N
124	comp-002	USR-03	2025-12-29 16:37:57.901609	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":133}	\N
125	comp-002	USR-03	2025-12-29 16:37:58.012885	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
126	comp-002	USR-03	2025-12-29 16:37:58.044576	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":18}	\N
127	comp-002	USR-03	2025-12-29 16:37:58.139302	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
128	comp-002	USR-03	2025-12-29 16:37:58.30624	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
129	comp-002	USR-03	2025-12-29 16:37:58.732841	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
130	comp-002	USR-03	2025-12-29 16:37:59.177326	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":18}	\N
131	comp-002	USR-03	2025-12-29 16:38:01.869749	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":18}	\N
132	comp-002	USR-03	2025-12-29 16:38:02.123781	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
133	comp-002	USR-03	2025-12-29 16:38:02.509535	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":64}	\N
134	comp-002	USR-03	2025-12-29 16:38:03.174756	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
135	comp-002	USR-03	2025-12-29 16:38:03.312321	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":26}	\N
136	comp-002	USR-03	2025-12-29 16:38:03.423548	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":106}	\N
137	comp-002	USR-03	2025-12-29 16:38:03.992698	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
138	comp-002	USR-03	2025-12-29 16:38:04.124997	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
139	comp-002	USR-03	2025-12-29 16:38:04.324455	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":437}	\N
140	comp-002	USR-03	2025-12-29 16:38:04.359465	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":313}	\N
141	comp-002	USR-03	2025-12-29 16:38:04.381603	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":437}	\N
142	comp-002	USR-03	2025-12-29 16:38:04.382184	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":204}	\N
143	comp-002	USR-03	2025-12-29 16:38:04.382337	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":24}	\N
144	comp-002	USR-03	2025-12-29 16:38:04.430596	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":316}	\N
145	comp-002	USR-03	2025-12-29 16:38:04.442707	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":463}	\N
146	comp-002	USR-03	2025-12-29 16:38:04.45336	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":339}	\N
147	comp-002	USR-03	2025-12-29 16:38:04.508907	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
148	comp-002	USR-03	2025-12-29 16:38:04.615566	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":51}	\N
149	comp-002	USR-03	2025-12-29 16:38:04.815698	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
150	comp-002	USR-03	2025-12-29 16:38:04.975564	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
151	comp-002	USR-03	2025-12-29 16:38:05.192016	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":124}	\N
152	comp-002	USR-03	2025-12-29 16:38:05.250797	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":19}	\N
153	comp-002	USR-03	2025-12-29 16:38:05.386991	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":24}	\N
154	comp-002	USR-03	2025-12-29 16:38:05.796065	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":21}	\N
155	comp-002	USR-03	2025-12-29 16:38:06.026268	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":106}	\N
156	comp-002	USR-03	2025-12-29 16:38:06.059111	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":29}	\N
157	comp-002	USR-03	2025-12-29 16:38:06.09326	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
158	comp-002	USR-03	2025-12-29 16:38:06.254106	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
159	comp-002	USR-03	2025-12-29 16:38:06.337857	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":105}	\N
160	comp-002	USR-03	2025-12-29 16:38:06.490177	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":16}	\N
161	comp-002	USR-03	2025-12-29 16:38:06.754315	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":16}	\N
162	comp-002	USR-03	2025-12-29 16:38:06.909609	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":16}	\N
163	comp-002	USR-03	2025-12-29 16:38:06.944485	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":118}	\N
164	comp-002	USR-03	2025-12-29 16:38:08.044426	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
165	comp-002	USR-03	2025-12-29 16:38:08.15308	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
166	comp-002	USR-03	2025-12-29 16:38:08.282892	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
167	comp-002	USR-03	2025-12-29 16:38:08.399475	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
168	comp-002	USR-03	2025-12-29 16:38:08.416073	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":95}	\N
169	comp-002	USR-03	2025-12-29 16:38:08.68892	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":18}	\N
170	comp-002	USR-03	2025-12-29 16:38:08.700455	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":29}	\N
171	comp-002	USR-03	2025-12-29 16:38:08.724685	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":175}	\N
172	comp-002	USR-03	2025-12-29 16:38:08.775935	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":142}	\N
173	comp-002	USR-03	2025-12-29 16:38:08.876746	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
174	comp-002	USR-03	2025-12-29 16:38:08.88305	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":18}	\N
175	comp-002	USR-03	2025-12-29 16:38:09.129724	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":12}	\N
176	comp-002	USR-03	2025-12-29 16:38:09.279594	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":12}	\N
177	comp-002	USR-03	2025-12-29 16:38:09.284681	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":89}	\N
178	comp-002	USR-03	2025-12-29 16:38:09.591543	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
179	comp-002	USR-03	2025-12-29 16:38:09.954456	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
180	comp-002	USR-03	2025-12-29 16:38:10.126856	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
181	comp-002	USR-03	2025-12-29 16:38:10.389316	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":93}	\N
182	comp-002	USR-03	2025-12-29 16:38:10.401721	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":12}	\N
183	comp-002	USR-03	2025-12-29 16:38:10.409254	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":121}	\N
184	comp-002	USR-03	2025-12-29 16:38:10.45577	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":16}	\N
185	comp-002	USR-03	2025-12-29 16:38:10.47397	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":149}	\N
186	comp-002	USR-03	2025-12-29 16:38:10.500562	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":12}	\N
187	comp-002	USR-03	2025-12-29 16:38:10.521412	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
188	comp-002	USR-03	2025-12-29 16:38:10.670379	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
189	comp-002	USR-03	2025-12-29 16:38:10.776608	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":185}	\N
190	comp-002	USR-03	2025-12-29 16:38:10.970397	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
191	comp-002	USR-03	2025-12-29 16:38:11.064006	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
192	comp-002	USR-03	2025-12-29 16:38:11.186812	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
193	comp-002	USR-03	2025-12-29 16:38:11.3149	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
194	comp-002	USR-03	2025-12-29 16:38:11.390677	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":83}	\N
195	comp-002	USR-03	2025-12-29 16:38:11.511501	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
196	comp-002	USR-03	2025-12-29 16:38:11.656708	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":89}	\N
197	comp-002	USR-03	2025-12-29 16:38:11.667802	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
198	comp-002	USR-03	2025-12-29 16:38:11.740325	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
199	comp-002	USR-03	2025-12-29 16:38:11.844674	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":12}	\N
200	comp-002	USR-03	2025-12-29 16:38:11.945434	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":96}	\N
201	comp-002	USR-03	2025-12-29 16:38:12.052366	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
202	comp-002	USR-03	2025-12-29 16:38:12.34469	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
203	comp-002	USR-03	2025-12-29 16:38:12.461005	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":16}	\N
204	comp-002	USR-03	2025-12-29 16:38:12.525341	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":104}	\N
205	comp-002	USR-03	2025-12-29 16:38:12.539149	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":12}	\N
206	comp-002	USR-03	2025-12-29 16:38:12.627331	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
207	comp-002	USR-03	2025-12-29 16:38:12.701665	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":88}	\N
208	comp-002	USR-03	2025-12-29 16:38:12.818836	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
209	comp-002	USR-03	2025-12-29 16:38:12.897527	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":109}	\N
210	comp-002	USR-03	2025-12-29 16:38:12.953699	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
211	comp-002	USR-03	2025-12-29 16:38:13.009199	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
212	comp-002	USR-03	2025-12-29 16:38:13.117083	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
213	comp-002	USR-03	2025-12-29 16:38:13.123114	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":18}	\N
214	comp-002	USR-03	2025-12-29 16:38:13.154511	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
215	comp-002	USR-03	2025-12-29 16:38:13.246097	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
216	comp-002	USR-03	2025-12-29 16:38:13.304639	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":84}	\N
217	comp-002	USR-03	2025-12-29 16:38:13.408577	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":12}	\N
218	comp-002	USR-03	2025-12-29 16:38:13.486164	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":87}	\N
219	comp-002	USR-03	2025-12-29 16:38:13.546136	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
220	comp-002	USR-03	2025-12-29 16:38:13.848727	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
221	comp-002	USR-03	2025-12-29 16:38:14.088807	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
222	comp-002	USR-03	2025-12-29 16:38:14.401259	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":463}	\N
223	comp-002	USR-03	2025-12-29 16:38:59.153393	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":296}	\N
224	comp-002	USR-03	2025-12-29 16:38:59.187981	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":237}	\N
225	comp-002	USR-03	2025-12-29 16:38:59.224997	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":353}	\N
226	comp-002	USR-03	2025-12-29 16:38:59.297786	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":429}	\N
227	comp-002	USR-03	2025-12-29 16:38:59.386925	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":24}	\N
228	comp-002	USR-03	2025-12-29 16:38:59.490207	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":16}	\N
229	comp-002	USR-03	2025-12-29 16:38:59.605052	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
230	comp-002	USR-03	2025-12-29 16:38:59.70706	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":99}	\N
231	comp-002	USR-03	2025-12-29 16:38:59.858761	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
232	comp-002	USR-03	2025-12-29 16:39:00.109901	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":18}	\N
233	comp-002	USR-03	2025-12-29 16:39:00.341438	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
234	comp-002	USR-03	2025-12-29 16:39:00.557613	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":18}	\N
235	comp-002	USR-03	2025-12-29 16:39:00.700156	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":130}	\N
236	comp-002	USR-03	2025-12-29 16:39:00.821734	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":19}	\N
237	comp-002	USR-03	2025-12-29 16:39:01.307747	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":20}	\N
238	comp-002	USR-03	2025-12-29 16:39:01.606634	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
239	comp-002	USR-03	2025-12-29 16:39:01.760845	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":165}	\N
240	comp-002	USR-03	2025-12-29 16:39:02.59274	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":35}	\N
241	comp-002	USR-03	2025-12-29 16:39:02.933689	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":28}	\N
242	comp-002	USR-03	2025-12-29 16:39:03.035498	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":113}	\N
243	comp-002	USR-03	2025-12-29 16:39:03.215663	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":21}	\N
244	comp-002	USR-03	2025-12-29 16:39:03.336753	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":150}	\N
245	comp-002	USR-03	2025-12-29 16:39:03.354896	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
246	comp-002	USR-03	2025-12-29 16:39:03.500134	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":20}	\N
247	comp-002	USR-03	2025-12-29 16:39:03.639079	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
248	comp-002	USR-03	2025-12-29 16:39:04.114835	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
249	comp-002	USR-03	2025-12-29 16:39:04.520352	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":40}	\N
250	comp-002	USR-03	2025-12-29 16:39:04.638669	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":388}	\N
251	comp-002	USR-03	2025-12-29 16:39:04.822081	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":628}	\N
252	comp-002	USR-03	2025-12-29 16:39:04.860075	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":415}	\N
253	comp-002	USR-03	2025-12-29 16:39:05.10623	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":747}	\N
254	comp-002	USR-03	2025-12-29 16:39:05.173831	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":348}	\N
255	comp-002	USR-03	2025-12-29 16:39:05.237135	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":202}	\N
259	comp-002	USR-03	2025-12-29 16:39:05.957682	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":66}	\N
256	comp-002	USR-03	2025-12-29 16:39:05.334017	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":995}	\N
257	comp-002	USR-03	2025-12-29 16:39:05.355845	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":404}	\N
258	comp-002	USR-03	2025-12-29 16:39:05.656543	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":36}	\N
260	comp-002	USR-03	2025-12-29 16:39:06.652709	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":27}	\N
261	comp-002	USR-03	2025-12-29 16:39:06.719446	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":16}	\N
262	comp-002	USR-03	2025-12-29 16:39:06.915154	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":19}	\N
263	comp-002	USR-03	2025-12-29 16:39:07.102936	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":26}	\N
264	comp-002	USR-03	2025-12-29 16:39:07.249666	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":18}	\N
265	comp-002	USR-03	2025-12-29 16:39:07.453414	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
266	comp-002	USR-03	2025-12-29 16:39:07.623981	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":21}	\N
267	comp-002	USR-03	2025-12-29 16:39:07.876298	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
268	comp-002	USR-03	2025-12-29 16:39:08.016332	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
269	comp-002	USR-03	2025-12-29 16:39:08.218932	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":21}	\N
270	comp-002	USR-03	2025-12-29 16:39:08.357665	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":18}	\N
271	comp-002	USR-03	2025-12-29 16:39:08.504073	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":22}	\N
272	comp-002	USR-03	2025-12-29 16:39:08.709484	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":16}	\N
273	comp-002	USR-03	2025-12-29 16:39:09.662379	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":100}	\N
274	comp-002	USR-03	2025-12-29 16:39:09.741721	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":369}	\N
275	comp-002	USR-03	2025-12-29 16:39:09.801408	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":592}	\N
277	comp-002	USR-03	2025-12-29 16:39:09.815775	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":348}	\N
276	comp-002	USR-03	2025-12-29 16:39:09.815115	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":225}	\N
278	comp-002	USR-03	2025-12-29 16:39:10.138618	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":26}	\N
279	comp-002	USR-03	2025-12-29 16:39:10.286028	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":19}	\N
280	comp-002	USR-03	2025-12-29 16:39:10.336982	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":32}	\N
281	comp-002	USR-03	2025-12-29 16:39:10.953515	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":18}	\N
282	comp-002	USR-03	2025-12-29 16:39:11.408125	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":53}	\N
283	comp-002	USR-03	2025-12-29 16:39:11.704089	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
284	comp-002	USR-03	2025-12-29 16:39:12.50717	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":23}	\N
285	comp-002	USR-03	2025-12-29 16:39:12.909378	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":28}	\N
286	comp-002	USR-03	2025-12-29 16:39:13.44244	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":20}	\N
287	comp-002	USR-03	2025-12-29 16:39:13.624041	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
288	comp-002	USR-03	2025-12-29 16:39:14.431733	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":36}	\N
289	comp-002	USR-03	2025-12-29 16:39:14.900669	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":177}	\N
290	comp-002	USR-03	2025-12-29 16:39:15.025764	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":488}	\N
291	comp-002	USR-03	2025-12-29 16:39:15.116999	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":558}	\N
292	comp-002	USR-03	2025-12-29 16:39:15.129603	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":63}	\N
293	comp-002	USR-03	2025-12-29 16:39:15.198902	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":503}	\N
294	comp-002	USR-03	2025-12-29 16:39:15.241519	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":700}	\N
295	comp-002	USR-03	2025-12-29 16:39:15.296951	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":816}	\N
296	comp-002	USR-03	2025-12-29 16:39:15.334362	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":572}	\N
297	comp-002	USR-03	2025-12-29 16:39:15.590795	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
298	comp-002	USR-03	2025-12-29 16:39:15.63307	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":24}	\N
299	comp-002	USR-03	2025-12-29 16:39:15.724721	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":21}	\N
300	comp-002	USR-03	2025-12-29 16:39:16.138012	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
301	comp-002	USR-03	2025-12-29 16:39:16.310073	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":19}	\N
302	comp-002	USR-03	2025-12-29 16:39:16.450693	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":185}	\N
303	comp-002	USR-03	2025-12-29 16:39:16.621094	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":23}	\N
304	comp-002	USR-03	2025-12-29 16:39:16.853205	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":19}	\N
305	comp-002	USR-03	2025-12-29 16:39:17.017404	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":20}	\N
306	comp-002	USR-03	2025-12-29 16:39:17.209359	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":22}	\N
307	comp-002	USR-03	2025-12-29 16:39:17.387648	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
308	comp-002	USR-03	2025-12-29 16:39:17.601487	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
309	comp-002	USR-03	2025-12-29 16:39:18.220282	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":18}	\N
310	comp-002	USR-03	2025-12-29 16:39:18.415769	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
311	comp-002	USR-03	2025-12-29 16:39:18.557163	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
312	comp-002	USR-03	2025-12-29 16:39:18.807875	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":27}	\N
313	comp-002	USR-03	2025-12-29 16:39:19.869245	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
314	comp-002	USR-03	2025-12-29 16:39:20.207959	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":37}	\N
315	comp-002	USR-03	2025-12-29 16:39:21.282955	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
316	comp-002	USR-03	2025-12-29 16:39:21.554993	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":31}	\N
317	comp-002	USR-03	2025-12-29 16:39:21.662818	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":178}	\N
318	comp-002	USR-03	2025-12-29 16:39:21.887713	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
319	comp-002	USR-03	2025-12-29 16:39:22.021434	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
320	comp-002	USR-03	2025-12-29 16:39:22.214117	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":19}	\N
321	comp-002	USR-03	2025-12-29 16:39:24.6309	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":172}	\N
322	comp-002	USR-03	2025-12-29 16:39:24.631993	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":304}	\N
323	comp-002	USR-03	2025-12-29 16:39:59.240348	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":149}	\N
324	comp-002	USR-03	2025-12-29 16:39:59.396695	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":16}	\N
325	comp-002	USR-03	2025-12-29 16:39:59.417796	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":127}	\N
326	comp-002	USR-03	2025-12-29 16:39:59.579742	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
327	comp-002	USR-03	2025-12-29 16:39:59.61975	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":34}	\N
328	comp-002	USR-03	2025-12-29 16:39:59.714604	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
329	comp-002	USR-03	2025-12-29 16:39:59.795876	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":18}	\N
330	comp-002	USR-03	2025-12-29 16:39:59.866783	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
331	comp-002	USR-03	2025-12-29 16:39:59.936298	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
332	comp-002	USR-03	2025-12-29 16:39:59.983333	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
333	comp-002	USR-03	2025-12-29 16:40:00.0126	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
334	comp-002	USR-03	2025-12-29 16:40:00.265311	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":16}	\N
335	comp-002	USR-03	2025-12-29 16:40:00.284628	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":131}	\N
336	comp-002	USR-03	2025-12-29 16:40:00.456644	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
337	comp-002	USR-03	2025-12-29 16:40:00.535358	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":122}	\N
338	comp-002	USR-03	2025-12-29 16:40:00.602671	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
339	comp-002	USR-03	2025-12-29 16:40:00.700134	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":16}	\N
340	comp-002	USR-03	2025-12-29 16:40:00.814387	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":107}	\N
341	comp-002	USR-03	2025-12-29 16:40:00.848231	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
342	comp-002	USR-03	2025-12-29 16:40:00.900286	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
343	comp-002	USR-03	2025-12-29 16:40:01.04039	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
344	comp-002	USR-03	2025-12-29 16:40:01.114751	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":99}	\N
345	comp-002	USR-03	2025-12-29 16:40:01.15858	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
346	comp-002	USR-03	2025-12-29 16:40:01.221697	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
347	comp-002	USR-03	2025-12-29 16:40:01.274637	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
348	comp-002	USR-03	2025-12-29 16:40:01.400933	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":16}	\N
349	comp-002	USR-03	2025-12-29 16:40:01.400761	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
350	comp-002	USR-03	2025-12-29 16:40:01.433619	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
351	comp-002	USR-03	2025-12-29 16:40:01.532961	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
352	comp-002	USR-03	2025-12-29 16:40:01.644958	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
353	comp-002	USR-03	2025-12-29 16:40:01.813644	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":16}	\N
354	comp-002	USR-03	2025-12-29 16:40:01.854929	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":108}	\N
355	comp-002	USR-03	2025-12-29 16:40:01.894791	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
356	comp-002	USR-03	2025-12-29 16:40:01.93106	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":123}	\N
357	comp-002	USR-03	2025-12-29 16:40:02.003198	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":12}	\N
358	comp-002	USR-03	2025-12-29 16:40:02.07958	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
359	comp-002	USR-03	2025-12-29 16:40:02.158356	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
360	comp-002	USR-03	2025-12-29 16:40:02.247869	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":16}	\N
361	comp-002	USR-03	2025-12-29 16:40:02.348776	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":17}	\N
362	comp-002	USR-03	2025-12-29 16:40:02.37631	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
363	comp-002	USR-03	2025-12-29 16:40:02.539588	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":15}	\N
364	comp-002	USR-03	2025-12-29 16:40:02.638243	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":128}	\N
365	comp-002	USR-03	2025-12-29 16:40:02.70398	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":16}	\N
366	comp-002	USR-03	2025-12-29 16:40:02.721905	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":113}	\N
367	comp-002	USR-03	2025-12-29 16:40:02.740097	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
368	comp-002	USR-03	2025-12-29 16:40:02.844995	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":12}	\N
369	comp-002	USR-03	2025-12-29 16:40:02.993333	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
370	comp-002	USR-03	2025-12-29 16:40:03.021066	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":122}	\N
371	comp-002	USR-03	2025-12-29 16:40:03.103417	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":13}	\N
372	comp-002	USR-03	2025-12-29 16:40:03.212379	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":16}	\N
373	comp-002	USR-03	2025-12-29 16:40:03.335728	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":112}	\N
374	comp-002	USR-03	2025-12-29 16:40:03.345763	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":28}	\N
375	comp-002	USR-03	2025-12-29 16:40:03.410705	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":14}	\N
376	comp-002	USR-03	2025-12-29 16:40:03.421282	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"message": "column \\"coa.account_number\\" must appear in the GROUP BY clause or be used in an aggregate function", "success": false}	{"status":500,"duration":11}	\N
377	comp-002	USR-03	2025-12-29 16:41:51.06247	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"data": {"endDate": "2025-09-30", "summary": [], "startDate": "2025-07-01"}, "message": "OK", "success": true}	{"status":200,"duration":63}	\N
378	comp-002	USR-03	2025-12-29 16:42:11.099097	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"data": {"endDate": "2025-09-30", "summary": [], "startDate": "2025-07-01"}, "message": "OK", "success": true}	{"status":200,"duration":12}	\N
379	comp-002	USR-03	2025-12-29 16:42:17.616417	/api/tenant/finance/forecasting/run	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"periods": 3, "baseYear": 2024, "cogs_pct": 0.4, "payment_days": 45, "collections_days": 30, "opex_growth_rate": 0.05, "revenue_growth_rate": 0.1}	{"data": {"base": {"cogs": 0, "revenue": 0, "baseYear": 2024, "startingCash": 0, "operatingExpenses": 0}, "forecasts": [{"ap": 0, "ar": 0, "cogs": 0, "opex": 0, "year": 2024, "revenue": 0, "net_income": 0, "ending_cash": 0, "gross_profit": 0, "beginning_cash": 0}, {"ap": 0, "ar": 0, "cogs": 0, "opex": 0, "year": 2025, "revenue": 0, "net_income": 0, "ending_cash": 0, "gross_profit": 0, "beginning_cash": 0, "cash_from_operations": 0}, {"ap": 0, "ar": 0, "cogs": 0, "opex": 0, "year": 2026, "revenue": 0, "net_income": 0, "ending_cash": 0, "gross_profit": 0, "beginning_cash": 0, "cash_from_operations": 0}, {"ap": 0, "ar": 0, "cogs": 0, "opex": 0, "year": 2027, "revenue": 0, "net_income": 0, "ending_cash": 0, "gross_profit": 0, "beginning_cash": 0, "cash_from_operations": 0}]}, "message": "OK", "success": true}	{"status":200,"duration":9}	\N
380	comp-002	USR-03	2025-12-29 16:43:32.453487	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-09-30", "startDate": "2025-07-01"}	{"data": {"endDate": "2025-09-30", "summary": [], "startDate": "2025-07-01"}, "message": "OK", "success": true}	{"status":200,"duration":494}	\N
642	comp-002	USR-02	2026-01-08 20:21:32.854542	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "1471470726", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Test message sent", "success": true}	{"status":200,"duration":190}	asd
381	comp-002	USR-03	2025-12-29 16:43:37.185424	/api/tenant/finance/variance/compare	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2025-12-31", "startDate": "2025-10-01"}	{"data": {"endDate": "2025-12-31", "summary": [], "startDate": "2025-10-01"}, "message": "OK", "success": true}	{"status":200,"duration":10}	\N
382	comp-002	USR-03	2025-12-29 18:55:07.834363	/api/tenant/finance/loan	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "sdsdf", "lender": "asdas", "startDate": "2025-12-29", "interestRate": 1, "termInMonths": 12, "originalAmount": 1000}	{"data": {"id": "loan-1767023707811", "name": "sdsdf", "lender": "asdas", "status": "Active", "company_id": "comp-002", "created_at": "2025-12-29T15:55:07.819Z", "start_date": "2025-12-28T21:00:00.000Z", "updated_at": "2025-12-29T15:55:07.819Z", "interest_rate": "1.0000", "term_in_months": 12, "original_amount": "1000.00", "next_payment_date": null, "outstanding_balance": "1000.00"}, "message": "Created", "success": true}	{"status":201,"duration":131}	\N
383	comp-002	USR-03	2025-12-29 19:08:32.929854	/api/tenant/finance/loan	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "onion", "lender": "asdas", "startDate": "2025-12-29", "interestRate": 4, "termInMonths": 12, "originalAmount": 34}	{"data": {"id": "loan-1767024512921", "name": "onion", "lender": "asdas", "status": "Active", "company_id": "comp-002", "created_at": "2025-12-29T16:08:32.922Z", "start_date": "2025-12-28T21:00:00.000Z", "updated_at": "2025-12-29T16:08:32.922Z", "interest_rate": "4.0000", "term_in_months": 12, "original_amount": "34.00", "next_payment_date": null, "outstanding_balance": "34.00"}, "message": "Created", "success": true}	{"status":201,"duration":94}	\N
384	comp-002	USR-03	2025-12-29 19:12:44.020663	/api/tenant/finance/loan/liabilities	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "Basic", "type": "Taxes Payable", "amount": 123, "dueDate": "2025-12-16", "creditor": "asdsad"}	{"data": {"id": "liab-1767024764011", "name": "Basic", "type": "Taxes Payable", "amount": "123.00", "status": "Current", "creditor": "asdsad", "due_date": "2025-12-15T21:00:00.000Z", "company_id": "comp-002", "created_at": "2025-12-29T16:12:44.012Z", "updated_at": "2025-12-29T16:12:44.012Z"}, "message": "Created", "success": true}	{"status":201,"duration":89}	\N
385	comp-002	USR-03	2025-12-29 20:21:38.111068	/api/tenant/finance/tax/settings	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"rates": [{"name": "asdasd", "rate": 12, "regions": "ethiopia"}], "exemptions": 0}	{"data": {"rates": [{"name": "asdasd", "rate": 12, "regions": "ethiopia"}], "exemptions": 0}, "message": "OK", "success": true}	{"status":200,"duration":92}	\N
386	comp-002	USR-03	2025-12-29 20:21:38.436062	/api/tenant/finance/tax/settings	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"rates": [{"name": "asdasd", "rate": 12, "regions": "ethiopia"}], "exemptions": 0}	{"data": {"rates": [{"name": "asdasd", "rate": 12, "regions": "ethiopia"}], "exemptions": 0}, "message": "OK", "success": true}	{"status":200,"duration":14}	\N
387	comp-002	USR-03	2025-12-29 20:21:38.596923	/api/tenant/finance/tax/settings	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"rates": [{"name": "asdasd", "rate": 12, "regions": "ethiopia"}], "exemptions": 0}	{"data": {"rates": [{"name": "asdasd", "rate": 12, "regions": "ethiopia"}], "exemptions": 0}, "message": "OK", "success": true}	{"status":200,"duration":6}	\N
388	comp-002	USR-03	2025-12-29 20:21:38.837681	/api/tenant/finance/tax/settings	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"rates": [{"name": "asdasd", "rate": 12, "regions": "ethiopia"}], "exemptions": 0}	{"data": {"rates": [{"name": "asdasd", "rate": 12, "regions": "ethiopia"}], "exemptions": 0}, "message": "OK", "success": true}	{"status":200,"duration":5}	\N
389	comp-002	USR-03	2025-12-29 20:21:50.154227	/api/tenant/finance/tax/calculate	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"grossPay": 100}	{"data": {"gross": 100, "benefits": 0, "totalTax": 12, "breakdown": [{"name": "asdasd", "rate": 12, "amount": 12}], "taxableBase": 100}, "message": "OK", "success": true}	{"status":200,"duration":15}	\N
390	comp-002	USR-03	2025-12-29 20:22:03.285606	/api/tenant/finance/tax/calculate	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"grossPay": 0}	{"data": {"gross": 0, "benefits": 0, "totalTax": 0, "breakdown": [{"name": "asdasd", "rate": 12, "amount": 0}], "taxableBase": 0}, "message": "OK", "success": true}	{"status":200,"duration":7}	\N
391	comp-002	USR-03	2025-12-29 22:32:09.663618	/api/tenant/hr/employee/EMP-002	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "interval": "", "bank_name": "cbe", "full_name": "Charlie Chaplin", "hire_date": "2025-12-12T21:00:00.000Z", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "EMP-002", "base_salary": "3000.00", "national_id": "98", "nationality": "Ethiopian", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-12-01T21:00:00.000Z", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "marital_status": "Single", "emergency_contacts": [{"name": "asdsad", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"fsdfsdf\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-12-07T21:00:00.000Z\\"}]"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2025-12-29T19:32:09.500Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-11-30T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": "/uploads/Alpha_Solutions_PLC/employees/1767036729477-ic_notification.png", "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":180}	\N
392	comp-002	USR-03	2025-12-30 00:25:51.768602	/api/tenant/finance/periods	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"id": "1", "status": "Future", "end_date": "2025-01-30T21:00:00.000Z", "closed_by": null, "period_id": "FP202501", "company_id": "comp-002", "created_at": "2025-12-29T21:25:51.743Z", "start_date": "2024-12-31T21:00:00.000Z", "updated_at": "2025-12-29T21:25:51.743Z", "period_name": "January 2025", "closing_date": null}, "message": "New Financial Period created", "success": true}	{"status":201,"duration":157}	\N
393	comp-002	USR-03	2025-12-30 00:25:53.772357	/api/tenant/finance/periods/1/open	1	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"message": "Period not found", "success": false}	{"status":500,"duration":11}	\N
394	comp-002	USR-03	2025-12-30 00:26:19.775923	/api/tenant/finance/periods/1/open	1	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"message": "Period not found", "success": false}	{"status":500,"duration":132}	\N
395	comp-002	USR-03	2025-12-30 00:26:32.102182	/api/tenant/finance/periods	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"message": "dateString.split is not a function", "success": false}	{"status":500,"duration":61}	\N
396	comp-002	USR-03	2025-12-30 00:28:44.089919	/api/tenant/finance/periods/1/open	1	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"message": "Period not found", "success": false}	{"status":500,"duration":59}	\N
397	comp-002	USR-03	2025-12-30 00:28:53.600509	/api/tenant/finance/periods	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"message": "dateString.split is not a function", "success": false}	{"status":500,"duration":63}	\N
398	comp-002	USR-03	2025-12-30 00:30:17.650992	/api/tenant/finance/periods	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"id": "2", "status": "Future", "end_date": "2025-02-27T21:00:00.000Z", "closed_by": null, "period_id": "FP202502", "company_id": "comp-002", "created_at": "2025-12-29T21:30:17.637Z", "start_date": "2025-01-31T21:00:00.000Z", "updated_at": "2025-12-29T21:30:17.637Z", "period_name": "February 2025", "closing_date": null}, "message": "New Financial Period created", "success": true}	{"status":201,"duration":52}	\N
399	comp-002	USR-03	2025-12-30 00:30:19.942939	/api/tenant/finance/periods/1/open	1	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"message": "Period not found", "success": false}	{"status":500,"duration":8}	\N
400	comp-002	USR-03	2025-12-30 00:30:32.044127	/api/tenant/finance/periods/2/open	2	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"message": "Period not found", "success": false}	{"status":500,"duration":253}	\N
401	comp-002	USR-03	2025-12-30 00:40:12.998471	/api/tenant/finance/periods/FP202502/open	FP202502	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"id": "2", "status": "Open", "end_date": "2025-02-27T21:00:00.000Z", "closed_by": null, "period_id": "FP202502", "company_id": "comp-002", "created_at": "2025-12-29T21:30:17.637Z", "start_date": "2025-01-31T21:00:00.000Z", "updated_at": "2025-12-29T21:40:12.992Z", "period_name": "February 2025", "closing_date": null}, "message": "Period FP202502 opened", "success": true}	{"status":200,"duration":86}	\N
402	comp-002	USR-03	2025-12-30 00:40:16.574175	/api/tenant/finance/periods/FP202501/open	FP202501	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"id": "1", "status": "Open", "end_date": "2025-01-30T21:00:00.000Z", "closed_by": null, "period_id": "FP202501", "company_id": "comp-002", "created_at": "2025-12-29T21:25:51.743Z", "start_date": "2024-12-31T21:00:00.000Z", "updated_at": "2025-12-29T21:40:16.559Z", "period_name": "January 2025", "closing_date": null}, "message": "Period FP202501 opened", "success": true}	{"status":200,"duration":63}	\N
403	comp-002	USR-03	2025-12-30 00:40:26.582485	/api/tenant/finance/periods/FP202501/close	FP202501	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"id": "1", "status": "Closed", "end_date": "2025-01-30T21:00:00.000Z", "closed_by": "USR-03", "period_id": "FP202501", "company_id": "comp-002", "created_at": "2025-12-29T21:25:51.743Z", "start_date": "2024-12-31T21:00:00.000Z", "updated_at": "2025-12-29T21:40:26.578Z", "period_name": "January 2025", "closing_date": "2025-12-29T21:00:00.000Z"}, "message": "Period FP202501 closed", "success": true}	{"status":200,"duration":63}	\N
404	comp-002	USR-03	2025-12-30 00:40:32.190407	/api/tenant/finance/periods/FP202501/open	FP202501	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"id": "1", "status": "Open", "end_date": "2025-01-30T21:00:00.000Z", "closed_by": null, "period_id": "FP202501", "company_id": "comp-002", "created_at": "2025-12-29T21:25:51.743Z", "start_date": "2024-12-31T21:00:00.000Z", "updated_at": "2025-12-29T21:40:32.188Z", "period_name": "January 2025", "closing_date": null}, "message": "Period FP202501 opened", "success": true}	{"status":200,"duration":55}	\N
405	comp-002	USR-03	2025-12-30 00:40:41.944792	/api/tenant/finance/periods/FP202502/open	FP202502	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"id": "2", "status": "Open", "end_date": "2025-02-27T21:00:00.000Z", "closed_by": null, "period_id": "FP202502", "company_id": "comp-002", "created_at": "2025-12-29T21:30:17.637Z", "start_date": "2025-01-31T21:00:00.000Z", "updated_at": "2025-12-29T21:40:41.942Z", "period_name": "February 2025", "closing_date": null}, "message": "Period FP202502 opened", "success": true}	{"status":200,"duration":54}	\N
406	comp-002	USR-03	2025-12-30 00:42:12.651756	/api/tenant/finance/periods/settings	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"fiscal_year_start_month": 3}	{"message": "Invalid month", "success": false}	{"status":400,"duration":14}	\N
407	comp-002	USR-03	2025-12-30 00:42:26.356965	/api/tenant/finance/periods/settings	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"fiscal_year_start_month": 3}	{"message": "Invalid month", "success": false}	{"status":400,"duration":11}	\N
548	comp-002	USR-03	2026-01-07 23:42:32.629585	/api/tenant/crm/reports/montecarlo	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "chaosIntensity": 0.92, "simulationCount": 2000}	{"meta": {"totalRuns": 2000, "dataBaseline": 1000, "historicalCount": 90}, "params": {"days": 32, "endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "simulations": 2000, "chaosIntensity": 0.92, "simulationCount": 2000}, "summary": {"bestCase": 1716.144821859048, "worstCase": 509.5552751443639, "volatilityIndex": 0.1526546647119343, "expectedRevenueRange": {"low": 795.7634661400085, "high": 1330.2994975341426}, "probabilityOfHittingTarget": null}, "aggregated": {"p5": [637.3374742799622, 797.230574687652, 648.9532140574204, 652.9840559420678, 868.3814232945765, 656.7497010011449, 657.4662920295324, 657.294057503056, 766.6432358114524, 672.4258051931085, 643.8352953011167, 647.9482972276014, 783.0924710773448, 661.8606116720134, 677.5772080994062, 729.8999959940382, 616.5105054827849, 716.8859455863746, 621.0261643858212, 716.0520210218792, 615.6707541176112, 761.1587766026973, 618.4879906163991, 841.2579750635192, 579.975451602405, 866.3744880324151, 644.3345966788488, 705.8650489499374, 730.0505532310596, 691.1915455654228, 628.1575155313633, 795.7634661400085], "max": [2040.1017516358636, 1483.0712891041674, 1945.0078224727622, 1893.8062223996865, 1354.7040127594837, 1734.0728282456553, 1750.8179217354782, 1998.827547206763, 1763.2420592174603, 1700.7075761139465, 1828.145811572475, 2046.4546558006937, 1659.8179823884307, 1810.6311321830076, 1980.4941952057811, 1657.9573434763474, 1877.278634176408, 1798.216064766328, 1938.908292887018, 1839.145257710235, 1830.2747010823978, 1697.7029340114896, 1974.893875220675, 1581.052672347695, 1862.7852845554148, 1399.4829433840737, 1968.4361185892274, 1922.0839084880936, 1788.788004234535, 1684.778262308556, 2034.403039106524, 1716.144821859048], "min": [168.0161811733317, 540.7099011508838, 227.4432113802061, 101.68840336929304, 668.4909019082481, 149.98187878529495, 68.13664545590734, 185.30351243162363, 326.62609028537315, 240.54845197018653, 88.65295493110591, 171.01357156534016, 372.02147701658225, 249.45217575019285, 306.9952233442941, 217.83936987430468, 81.66149926927017, 347.97073923419305, 190.86576231916808, 258.93307843748346, 110.590215385644, 223.83471193698358, 121.52660159867048, 661.9471978492452, 124.39532306558954, 616.1597480874457, 37.256165237410414, 126.19176981687895, 351.53558754587357, 322.7496770308751, 224.89960537424474, 509.5552751443639], "p95": [1360.5830613296691, 1192.4176907603207, 1362.7222918922773, 1375.0737750166722, 1136.7200832870938, 1325.4511914922932, 1345.6090444464057, 1374.3975160369318, 1260.9668062683832, 1365.006647899532, 1372.4081044719212, 1394.8568109390737, 1257.9670395280837, 1368.0664346058604, 1386.261286418728, 1330.607517166537, 1427.8177191741306, 1323.986091717175, 1438.2001925488132, 1339.1381629681555, 1430.8482548327202, 1304.8797553783988, 1474.1272961245782, 1243.1155334432326, 1482.6298273208051, 1199.6824346028322, 1420.1703089781317, 1404.9409417355948, 1324.0160667692846, 1382.2501885482352, 1478.3809181716942, 1330.2994975341426], "mean": [1002.4790269878984, 1002.6419551616572, 1008.247765253605, 1007.9617454401568, 1003.5934774286013, 1004.800554897014, 1008.5836446230215, 1013.202432550554, 1013.6395488457756, 1021.8968189232228, 1007.822094272843, 1015.2911574979859, 1018.5825582948112, 1015.1192163268662, 1028.1321221839055, 1026.0779560324363, 1016.3747216141485, 1021.507171125766, 1026.9008209725423, 1029.3402256504608, 1025.168085476247, 1032.120321687988, 1041.2193759264487, 1039.6036940069266, 1029.1648873109398, 1036.591649838304, 1038.935145439121, 1045.8306941397948, 1043.104809770498, 1034.7181910091356, 1049.5979872606138, 1058.7944908879379]}}	{"status":200,"duration":725}	\N
408	comp-002	USR-03	2025-12-30 00:43:47.343484	/api/tenant/finance/periods/settings	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"fiscalStartMonth": 3}	{"data": {"company_id": "comp-002", "created_at": "2025-12-29T21:43:47.329Z", "updated_at": "2025-12-29T21:43:47.329Z", "fiscal_year_start_month": 3}, "message": "Fiscal Settings saved", "success": true}	{"status":200,"duration":19}	\N
409	comp-002	USR-03	2025-12-30 00:44:38.048305	/api/tenant/finance/periods/FP202502/close	FP202502	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"id": "2", "status": "Closed", "end_date": "2025-02-27T21:00:00.000Z", "closed_by": "USR-03", "period_id": "FP202502", "company_id": "comp-002", "created_at": "2025-12-29T21:30:17.637Z", "start_date": "2025-01-31T21:00:00.000Z", "updated_at": "2025-12-29T21:44:38.035Z", "period_name": "February 2025", "closing_date": "2025-12-29T21:00:00.000Z"}, "message": "Period FP202502 closed", "success": true}	{"status":200,"duration":225}	\N
410	comp-002	USR-03	2025-12-31 09:43:12.118733	/api/tenant/finance/periods	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"id": "3", "status": "Future", "end_date": "2025-03-30T21:00:00.000Z", "closed_by": null, "period_id": "FP202503", "company_id": "comp-002", "created_at": "2025-12-31T06:43:12.103Z", "start_date": "2025-02-28T21:00:00.000Z", "updated_at": "2025-12-31T06:43:12.103Z", "period_name": "March 2025", "closing_date": null}, "message": "New Financial Period created", "success": true}	{"status":201,"duration":37}	\N
411	comp-002	USR-03	2025-12-31 09:43:15.30565	/api/tenant/finance/periods	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"id": "4", "status": "Future", "end_date": "2025-04-29T21:00:00.000Z", "closed_by": null, "period_id": "FP202504", "company_id": "comp-002", "created_at": "2025-12-31T06:43:15.297Z", "start_date": "2025-03-31T21:00:00.000Z", "updated_at": "2025-12-31T06:43:15.297Z", "period_name": "April 2025", "closing_date": null}, "message": "New Financial Period created", "success": true}	{"status":201,"duration":25}	\N
412	comp-002	USR-03	2025-12-31 09:43:23.051904	/api/tenant/finance/periods/FP202503/open	FP202503	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"id": "3", "status": "Open", "end_date": "2025-03-30T21:00:00.000Z", "closed_by": null, "period_id": "FP202503", "company_id": "comp-002", "created_at": "2025-12-31T06:43:12.103Z", "start_date": "2025-02-28T21:00:00.000Z", "updated_at": "2025-12-31T06:43:23.047Z", "period_name": "March 2025", "closing_date": null}, "message": "Period FP202503 opened", "success": true}	{"status":200,"duration":23}	\N
413	comp-002	USR-03	2025-12-31 09:43:27.014216	/api/tenant/finance/periods/FP202503/close	FP202503	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"id": "3", "status": "Closed", "end_date": "2025-03-30T21:00:00.000Z", "closed_by": "USR-03", "period_id": "FP202503", "company_id": "comp-002", "created_at": "2025-12-31T06:43:12.103Z", "start_date": "2025-02-28T21:00:00.000Z", "updated_at": "2025-12-31T06:43:27.000Z", "period_name": "March 2025", "closing_date": "2025-12-30T21:00:00.000Z"}, "message": "Period FP202503 closed", "success": true}	{"status":200,"duration":24}	\N
414	comp-002	USR-03	2025-12-31 09:44:03.180193	/api/tenant/finance/periods/FP202502/open	FP202502	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"id": "2", "status": "Open", "end_date": "2025-02-27T21:00:00.000Z", "closed_by": null, "period_id": "FP202502", "company_id": "comp-002", "created_at": "2025-12-29T21:30:17.637Z", "start_date": "2025-01-31T21:00:00.000Z", "updated_at": "2025-12-31T06:44:03.177Z", "period_name": "February 2025", "closing_date": null}, "message": "Period FP202502 opened", "success": true}	{"status":200,"duration":79}	\N
415	comp-002	USR-03	2026-01-04 14:35:22.525018	/api/tenant/crm/leads/LEAD-01	LEAD-01	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"name": "John Doe", "email": "aisha.demisse@example.com", "notes": "asdds", "status": "Contacted", "address": "Meskel Flower, Addis Ababa", "priority": "Medium", "lead_type": "Individual", "assigned_to": "Liya - Designer", "lead_source": "Referral", "referred_by": "sdfsdf", "primary_phone": "+251949134450", "service_requested": "Commercial Seating", "attachment_descriptions": [""]}	{"data": {"id": "1", "notes": "asdds", "status": "Contacted", "lead_id": "LEAD-01", "priority": "Medium", "company_id": "comp-002", "created_at": "2025-12-20T17:33:32.535Z", "updated_at": "2026-01-04T11:35:22.488Z", "assigned_to": "Liya - Designer", "attachments": [{"id": "1", "lead_id": "LEAD-01", "file_url": "/uploads/default/leads/1767526522460-ERP .pdf", "company_id": "comp-002", "description": "ERP .pdf", "uploaded_at": "2026-01-04T11:35:22.488Z"}], "lead_source": "Referral", "referred_by": "sdfsdf", "service_requested": "Commercial Seating"}, "message": "OK", "success": true}	{"status":200,"duration":159}	\N
416	comp-002	USR-03	2026-01-04 14:36:38.165645	/api/tenant/crm/leads/LEAD-01	LEAD-01	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"name": "John Doe", "email": "aisha.demisse@example.com", "notes": "asdds", "status": "Contacted", "address": "Meskel Flower, Addis Ababa", "priority": "Medium", "lead_type": "Individual", "assigned_to": "Liya - Designer", "lead_source": "Referral", "referred_by": "sdfsdf", "primary_phone": "+251949134450", "service_requested": "Commercial Seating", "existing_attachments": ["{\\"id\\":\\"1\\",\\"description\\":\\"hi it is a test\\"}"]}	{"data": {"id": "1", "notes": "asdds", "status": "Contacted", "lead_id": "LEAD-01", "priority": "Medium", "company_id": "comp-002", "created_at": "2025-12-20T17:33:32.535Z", "updated_at": "2026-01-04T11:36:38.092Z", "assigned_to": "Liya - Designer", "attachments": [{"id": "1", "lead_id": "LEAD-01", "file_url": "/uploads/default/leads/1767526522460-ERP .pdf", "company_id": "comp-002", "description": "hi it is a test", "uploaded_at": "2026-01-04T11:35:22.488Z"}], "lead_source": "Referral", "referred_by": "sdfsdf", "service_requested": "Commercial Seating"}, "message": "OK", "success": true}	{"status":200,"duration":143}	\N
417	comp-002	USR-03	2026-01-04 15:15:28.903986	/api/tenant/crm/customers/convert/LEAD-01	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"id": "1", "company_id": "comp-002", "customer_id": "CUS-01", "latest_profile": {"id": "1", "name": "John Doe", "email": "aisha.demisse@example.com", "phone": "+251949134450", "gender": null, "birthday": null, "job_title": null, "photo_url": null, "company_id": "comp-002", "created_at": "2026-01-04T12:15:28.856Z", "tin_number": null, "updated_at": "2026-01-04T12:15:28.856Z", "customer_id": "CUS-01", "contact_name": null, "contact_phone": "+251949134450", "customer_type": "Individual", "billing_address": "Meskel Flower, Addis Ababa", "shipping_address": "Meskel Flower, Addis Ababa"}}, "message": "OK", "success": true}	{"status":200,"duration":129}	\N
418	comp-002	USR-03	2026-01-04 15:21:35.529943	/api/tenant/crm/customers	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "Yabets mebratu", "email": "aisha.demisse@example.com", "phone": "+251975698689", "gender": "Male", "birthday": "2026-01-07", "tin_number": "12312312312312", "customer_type": "Individual", "billing_address": "2PMP+83X", "shipping_address": "asdasd"}	{"message": "Email already registered in customer", "success": false}	{"status":400,"duration":116}	\N
419	comp-002	USR-03	2026-01-04 15:21:55.989985	/api/tenant/crm/customers	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "Yabets mebratu", "email": "aisha.wew@example.com", "phone": "+251975698689", "gender": "Male", "birthday": "2026-01-07", "tin_number": "12312312312312", "customer_type": "Individual", "billing_address": "2PMP+83X", "shipping_address": "asdasd"}	{"data": {"id": "2", "company_id": "comp-002", "customer_id": "CUS-02", "latest_profile": {"id": "2", "name": "Yabets mebratu", "email": "aisha.wew@example.com", "phone": "+251975698689", "gender": "Male", "birthday": "2026-01-06T21:00:00.000Z", "job_title": null, "photo_url": "/uploads/Alpha_Solutions_PLC/customers/1767529315975-ic_notification.png", "company_id": "comp-002", "created_at": "2026-01-04T12:21:55.984Z", "tin_number": "12312312312312", "updated_at": "2026-01-04T12:21:55.984Z", "customer_id": "CUS-02", "contact_name": null, "contact_phone": null, "customer_type": "Individual", "billing_address": "2PMP+83X", "shipping_address": "asdasd"}}, "message": "OK", "success": true}	{"status":200,"duration":81}	\N
420	comp-002	USR-03	2026-01-04 15:21:56.039392	/api/tenant/crm/customers	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "Yabets mebratu", "email": "aisha.wew@example.com", "phone": "+251975698689", "gender": "Male", "birthday": "2026-01-07", "tin_number": "12312312312312", "customer_type": "Individual", "billing_address": "2PMP+83X", "shipping_address": "asdasd"}	{"message": "Email already registered in customer", "success": false}	{"status":400,"duration":18}	\N
421	comp-002	USR-03	2026-01-04 15:31:14.163089	/api/tenant/crm/customers/CUS-02	CUS-02	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"name": "Yabets mebratu", "email": "aisha.wew@example.com", "phone": "+251975698689", "gender": "Male", "birthday": "2026-01-06T21:00:00.000Z", "photo_url": "http://localhost:5001/uploads/Alpha_Solutions_PLC/customers/1767529315975-ic_notification.png", "tin_number": "12312312312312", "customer_type": "Individual", "billing_address": "2PMP+83X", "shipping_address": "asdasd"}	{"data": {"id": "2", "name": "Yabets mebratu", "email": "aisha.wew@example.com", "phone": "+251975698689", "gender": "Male", "birthday": "2026-01-05T21:00:00.000Z", "latitude": null, "job_title": null, "longitude": null, "photo_url": "http://localhost:5001/uploads/Alpha_Solutions_PLC/customers/1767529315975-ic_notification.png", "company_id": "comp-002", "created_at": "2026-01-04T12:21:55.984Z", "tin_number": "12312312312312", "updated_at": "2026-01-04T12:31:14.151Z", "customer_id": "CUS-02", "contact_name": null, "contact_phone": null, "customer_type": "Individual", "billing_address": "2PMP+83X", "shipping_address": "asdasd"}, "message": "OK", "success": true}	{"status":200,"duration":106}	\N
422	comp-002	USR-03	2026-01-04 15:33:29.55712	/api/tenant/crm/customers/CUS-02	CUS-02	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"name": "Yabets mebratu", "email": "aisha.wew@example.com", "phone": "+251975698689", "gender": "Male", "birthday": "2026-01-05T21:00:00.000Z", "latitude": 9.02700045647717, "longitude": 38.741799989453575, "photo_url": "http://localhost:5001/uploads/Alpha_Solutions_PLC/customers/1767529315975-ic_notification.png", "tin_number": "12312312312312", "customer_type": "Individual", "billing_address": "2PMP+83X", "shipping_address": "asdasd"}	{"data": {"id": "2", "name": "Yabets mebratu", "email": "aisha.wew@example.com", "phone": "+251975698689", "gender": "Male", "birthday": "2026-01-04T21:00:00.000Z", "latitude": "9.02700046", "job_title": null, "longitude": "38.74179999", "photo_url": "http://localhost:5001/uploads/Alpha_Solutions_PLC/customers/1767529315975-ic_notification.png", "company_id": "comp-002", "created_at": "2026-01-04T12:21:55.984Z", "tin_number": "12312312312312", "updated_at": "2026-01-04T12:33:29.545Z", "customer_id": "CUS-02", "contact_name": null, "contact_phone": null, "customer_type": "Individual", "billing_address": "2PMP+83X", "shipping_address": "asdasd"}, "message": "OK", "success": true}	{"status":200,"duration":45}	\N
423	comp-002	USR-03	2026-01-04 15:34:56.16046	/api/tenant/crm/customers/CUS-02	CUS-02	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"name": "Yabets mebratu", "email": "aisha.wew@example.com", "phone": "+251975698689", "gender": "Male", "birthday": "2026-01-04T21:00:00.000Z", "latitude": 9.033845377908087, "longitude": 38.73209454119422, "photo_url": "http://localhost:5001/uploads/Alpha_Solutions_PLC/customers/1767529315975-ic_notification.png", "tin_number": "12312312312312", "customer_type": "Individual", "billing_address": "2PMP+83X", "shipping_address": "asdasd"}	{"data": {"id": "2", "name": "Yabets mebratu", "email": "aisha.wew@example.com", "phone": "+251975698689", "gender": "Male", "birthday": "2026-01-03T21:00:00.000Z", "latitude": "9.03384538", "job_title": null, "longitude": "38.73209454", "photo_url": "http://localhost:5001/uploads/Alpha_Solutions_PLC/customers/1767529315975-ic_notification.png", "company_id": "comp-002", "created_at": "2026-01-04T12:21:55.984Z", "tin_number": "12312312312312", "updated_at": "2026-01-04T12:34:56.152Z", "customer_id": "CUS-02", "contact_name": null, "contact_phone": null, "customer_type": "Individual", "billing_address": "2PMP+83X", "shipping_address": "asdasd"}, "message": "OK", "success": true}	{"status":200,"duration":70}	\N
430	comp-002	USR-03	2026-01-04 17:33:50.020939	/api/tenant/finance/budget	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "tets", "lines": [{"amount": 12, "account_id": null, "description": "Yabets mebratu"}], "period": "today", "end_date": null, "start_date": null, "total_amount": 12, "totalSpentAmount": 2}	{"data": {"name": "tets", "lines": [{"amount": 12, "budget_id": "BUD-0005", "account_id": null, "company_id": "comp-002", "created_at": "2026-01-04T17:33:49.621664", "description": "Yabets mebratu", "budget_line_id": "BL-1767537229628-180"}], "status": "Draft", "end_date": null, "budget_id": "BUD-0005", "company_id": "comp-002", "created_at": "2026-01-04T14:33:49.621Z", "created_by": null, "start_date": null, "updated_at": "2026-01-04T14:33:49.621Z", "total_amount": "12.00"}, "message": "OK", "success": true}	{"status":200,"duration":33}	\N
549	comp-002	USR-03	2026-01-07 23:42:38.521618	/api/tenant/crm/reports/montecarlo	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2026-02-07", "startDate": "2026-01-07", "chaosIntensity": 0.92, "simulationCount": 2000}	{"error": "Too many requests from this IP, please try again after a minute"}	{"status":429,"duration":17}	\N
424	comp-002	USR-03	2026-01-04 16:36:07.65327	/api/tenant/hr/employee/EMP-002	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "interval": "", "bank_name": "cbe", "full_name": "Charlie Chaplin", "hire_date": "2025-12-11T21:00:00.000Z", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "EMP-002", "base_salary": "3000.00", "national_id": "98", "nationality": "Ethiopian", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-11-30T21:00:00.000Z", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "marital_status": "Single", "emergency_contacts": [{"name": "asdsad", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"fsdfsdf\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-12-06T21:00:00.000Z\\"}]"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2026-01-04T13:36:07.614Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-11-29T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": null, "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":134}	\N
425	comp-002	USR-03	2026-01-04 16:42:33.840678	/api/tenant/hr/employee/EMP-002	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "interval": "", "bank_name": "cbe", "full_name": "Charlie Chaplin", "hire_date": "2025-12-10T21:00:00.000Z", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "EMP-002", "base_salary": "3000.00", "national_id": "98", "nationality": "Ethiopian", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-11-29T21:00:00.000Z", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "marital_status": "Single", "emergency_contacts": [{"name": "asdsad", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"fsdfsdf\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-12-05T21:00:00.000Z\\"}]"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2026-01-04T13:42:33.720Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-11-28T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": "/uploads/Alpha_Solutions_PLC/employees/1767534153664-ic_notification.png", "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":244}	\N
426	comp-002	USR-03	2026-01-04 17:22:24.724862	/api/tenant/finance/budget	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "Annual Buget", "period": "today", "categories": [{"id": "c-11", "name": "employee", "spentAmount": 0, "budgetedAmount": 2000}, {"id": "c-47", "name": "", "spentAmount": 0, "budgetedAmount": 0}], "total_amount": 0, "totalSpentAmount": 0, "totalBudgetedAmount": 0}	{"data": {"name": "Annual Buget", "lines": [], "status": "Draft", "end_date": null, "budget_id": "BUD-0001", "company_id": "comp-002", "created_at": "2026-01-04T14:22:24.552Z", "created_by": null, "start_date": null, "updated_at": "2026-01-04T14:22:24.552Z", "total_amount": "0.00"}, "message": "OK", "success": true}	{"status":200,"duration":444}	\N
427	comp-002	USR-03	2026-01-04 17:33:46.639901	/api/tenant/finance/budget	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "tets", "lines": [{"amount": 12, "account_id": null, "description": "Yabets mebratu"}], "period": "today", "end_date": null, "start_date": null, "total_amount": 12, "totalSpentAmount": 2}	{"data": {"name": "tets", "lines": [{"amount": 12, "budget_id": "BUD-0002", "account_id": null, "company_id": "comp-002", "created_at": "2026-01-04T17:33:44.629383", "description": "Yabets mebratu", "budget_line_id": "BL-1767537224950-608"}], "status": "Draft", "end_date": null, "budget_id": "BUD-0002", "company_id": "comp-002", "created_at": "2026-01-04T14:33:44.629Z", "created_by": null, "start_date": null, "updated_at": "2026-01-04T14:33:44.629Z", "total_amount": "12.00"}, "message": "OK", "success": true}	{"status":200,"duration":3249}	\N
428	comp-002	USR-03	2026-01-04 17:33:49.319188	/api/tenant/finance/budget	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "tets", "lines": [{"amount": 12, "account_id": null, "description": "Yabets mebratu"}], "period": "today", "end_date": null, "start_date": null, "total_amount": 12, "totalSpentAmount": 2}	{"data": {"name": "tets", "lines": [{"amount": 12, "budget_id": "BUD-0003", "account_id": null, "company_id": "comp-002", "created_at": "2026-01-04T17:33:49.257251", "description": "Yabets mebratu", "budget_line_id": "BL-1767537229262-493"}], "status": "Draft", "end_date": null, "budget_id": "BUD-0003", "company_id": "comp-002", "created_at": "2026-01-04T14:33:49.257Z", "created_by": null, "start_date": null, "updated_at": "2026-01-04T14:33:49.257Z", "total_amount": "12.00"}, "message": "OK", "success": true}	{"status":200,"duration":100}	\N
429	comp-002	USR-03	2026-01-04 17:33:49.51858	/api/tenant/finance/budget	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "tets", "lines": [{"amount": 12, "account_id": null, "description": "Yabets mebratu"}], "period": "today", "end_date": null, "start_date": null, "total_amount": 12, "totalSpentAmount": 2}	{"data": {"name": "tets", "lines": [{"amount": 12, "budget_id": "BUD-0004", "account_id": null, "company_id": "comp-002", "created_at": "2026-01-04T17:33:49.502383", "description": "Yabets mebratu", "budget_line_id": "BL-1767537229509-92"}], "status": "Draft", "end_date": null, "budget_id": "BUD-0004", "company_id": "comp-002", "created_at": "2026-01-04T14:33:49.502Z", "created_by": null, "start_date": null, "updated_at": "2026-01-04T14:33:49.502Z", "total_amount": "12.00"}, "message": "OK", "success": true}	{"status":200,"duration":27}	\N
536	comp-002	USR-03	2026-01-07 19:54:37.408632	/api/tenant/hr/employee/EMP-003/promote	EMP-003	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"message": "Employee is already at the highest level (Senior Designer ). No further promotion available.", "success": false}	{"status":400,"duration":209}	\N
431	comp-002	USR-03	2026-01-04 17:33:51.180166	/api/tenant/finance/budget	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "tets", "lines": [{"amount": 12, "account_id": null, "description": "Yabets mebratu"}], "period": "today", "end_date": null, "start_date": null, "total_amount": 12, "totalSpentAmount": 2}	{"data": {"name": "tets", "lines": [{"amount": 12, "budget_id": "BUD-0006", "account_id": null, "company_id": "comp-002", "created_at": "2026-01-04T17:33:50.31976", "description": "Yabets mebratu", "budget_line_id": "BL-1767537230336-477"}], "status": "Draft", "end_date": null, "budget_id": "BUD-0006", "company_id": "comp-002", "created_at": "2026-01-04T14:33:50.319Z", "created_by": null, "start_date": null, "updated_at": "2026-01-04T14:33:50.319Z", "total_amount": "12.00"}, "message": "OK", "success": true}	{"status":200,"duration":819}	\N
436	comp-002	USR-03	2026-01-04 17:33:54.048519	/api/tenant/finance/budget	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "tets", "lines": [{"amount": 12, "account_id": null, "description": "Yabets mebratu"}], "period": "today", "end_date": null, "start_date": null, "total_amount": 12, "totalSpentAmount": 2}	{"data": {"name": "tets", "lines": [{"amount": 12, "budget_id": "BUD-0008", "account_id": null, "company_id": "comp-002", "created_at": "2026-01-04T17:33:51.480381", "description": "Yabets mebratu", "budget_line_id": "BL-1767537231489-604"}], "status": "Draft", "end_date": null, "budget_id": "BUD-0008", "company_id": "comp-002", "created_at": "2026-01-04T14:33:51.480Z", "created_by": null, "start_date": null, "updated_at": "2026-01-04T14:33:51.480Z", "total_amount": "12.00"}, "message": "OK", "success": true}	{"status":200,"duration":2528}	\N
432	comp-002	USR-03	2026-01-04 17:33:53.126385	/api/tenant/finance/budget	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "tets", "lines": [{"amount": 12, "account_id": null, "description": "Yabets mebratu"}], "period": "today", "end_date": null, "start_date": null, "total_amount": 12, "totalSpentAmount": 2}	{"data": {"name": "tets", "lines": [{"amount": 12, "budget_id": "BUD-0007", "account_id": null, "company_id": "comp-002", "created_at": "2026-01-04T17:33:51.468923", "description": "Yabets mebratu", "budget_line_id": "BL-1767537231480-349"}], "status": "Draft", "end_date": null, "budget_id": "BUD-0007", "company_id": "comp-002", "created_at": "2026-01-04T14:33:51.468Z", "created_by": null, "start_date": null, "updated_at": "2026-01-04T14:33:51.468Z", "total_amount": "12.00"}, "message": "OK", "success": true}	{"status":200,"duration":1448}	\N
433	comp-002	USR-03	2026-01-04 17:33:53.399986	/api/tenant/finance/budget	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "tets", "lines": [{"amount": 12, "account_id": null, "description": "Yabets mebratu"}], "period": "today", "end_date": null, "start_date": null, "total_amount": 12, "totalSpentAmount": 2}	{"data": {"name": "tets", "lines": [{"amount": 12, "budget_id": "BUD-0009", "account_id": null, "company_id": "comp-002", "created_at": "2026-01-04T17:33:53.266444", "description": "Yabets mebratu", "budget_line_id": "BL-1767537233284-179"}], "status": "Draft", "end_date": null, "budget_id": "BUD-0009", "company_id": "comp-002", "created_at": "2026-01-04T14:33:53.266Z", "created_by": null, "start_date": null, "updated_at": "2026-01-04T14:33:53.266Z", "total_amount": "12.00"}, "message": "OK", "success": true}	{"status":200,"duration":163}	\N
434	comp-002	USR-03	2026-01-04 17:33:53.670341	/api/tenant/finance/budget	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "tets", "lines": [{"amount": 12, "account_id": null, "description": "Yabets mebratu"}], "period": "today", "end_date": null, "start_date": null, "total_amount": 12, "totalSpentAmount": 2}	{"data": {"name": "tets", "lines": [{"amount": 12, "budget_id": "BUD-0010", "account_id": null, "company_id": "comp-002", "created_at": "2026-01-04T17:33:53.45278", "description": "Yabets mebratu", "budget_line_id": "BL-1767537233460-169"}], "status": "Draft", "end_date": null, "budget_id": "BUD-0010", "company_id": "comp-002", "created_at": "2026-01-04T14:33:53.452Z", "created_by": null, "start_date": null, "updated_at": "2026-01-04T14:33:53.452Z", "total_amount": "12.00"}, "message": "OK", "success": true}	{"status":200,"duration":86}	\N
435	comp-002	USR-03	2026-01-04 17:33:53.980947	/api/tenant/finance/budget	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "tets", "lines": [{"amount": 12, "account_id": null, "description": "Yabets mebratu"}], "period": "today", "end_date": null, "start_date": null, "total_amount": 12, "totalSpentAmount": 2}	{"data": {"name": "tets", "lines": [{"amount": 12, "budget_id": "BUD-0011", "account_id": null, "company_id": "comp-002", "created_at": "2026-01-04T17:33:53.46562", "description": "Yabets mebratu", "budget_line_id": "BL-1767537233670-960"}], "status": "Draft", "end_date": null, "budget_id": "BUD-0011", "company_id": "comp-002", "created_at": "2026-01-04T14:33:53.465Z", "created_by": null, "start_date": null, "updated_at": "2026-01-04T14:33:53.465Z", "total_amount": "12.00"}, "message": "OK", "success": true}	{"status":200,"duration":3127}	\N
437	comp-002	USR-03	2026-01-04 17:33:54.250874	/api/tenant/finance/budget	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "tets", "lines": [{"amount": 12, "account_id": null, "description": "Yabets mebratu"}], "period": "today", "end_date": null, "start_date": null, "total_amount": 12, "totalSpentAmount": 2}	{"data": {"name": "tets", "lines": [{"amount": 12, "budget_id": "BUD-0012", "account_id": null, "company_id": "comp-002", "created_at": "2026-01-04T17:33:54.234156", "description": "Yabets mebratu", "budget_line_id": "BL-1767537234241-917"}], "status": "Draft", "end_date": null, "budget_id": "BUD-0012", "company_id": "comp-002", "created_at": "2026-01-04T14:33:54.234Z", "created_by": null, "start_date": null, "updated_at": "2026-01-04T14:33:54.234Z", "total_amount": "12.00"}, "message": "OK", "success": true}	{"status":200,"duration":3998}	\N
438	comp-002	USR-03	2026-01-04 17:33:54.342438	/api/tenant/finance/budget	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "tets", "lines": [{"amount": 12, "account_id": null, "description": "Yabets mebratu"}], "period": "today", "end_date": null, "start_date": null, "total_amount": 12, "totalSpentAmount": 2}	{"data": {"name": "tets", "lines": [{"amount": 12, "budget_id": "BUD-0013", "account_id": null, "company_id": "comp-002", "created_at": "2026-01-04T17:33:54.327494", "description": "Yabets mebratu", "budget_line_id": "BL-1767537234332-681"}], "status": "Draft", "end_date": null, "budget_id": "BUD-0013", "company_id": "comp-002", "created_at": "2026-01-04T14:33:54.327Z", "created_by": null, "start_date": null, "updated_at": "2026-01-04T14:33:54.327Z", "total_amount": "12.00"}, "message": "OK", "success": true}	{"status":200,"duration":1997}	\N
439	comp-002	USR-03	2026-01-04 17:42:50.080711	/api/tenant/finance/budget	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "Yabets mebratu asdasd", "lines": [{"amount": 123, "account_id": null, "description": "tetstsad"}, {"amount": 0, "account_id": null, "description": null}, {"amount": 0, "account_id": null, "description": null}], "period": "January 2025", "end_date": null, "start_date": null, "total_amount": 123, "totalSpentAmount": 100}	{"data": {"name": "Yabets mebratu asdasd", "lines": [{"amount": 123, "budget_id": "BUD-0014", "account_id": null, "company_id": "comp-002", "created_at": "2026-01-04T17:42:49.754922", "description": "tetstsad", "budget_line_id": "BL-1767537769786-337"}, {"amount": 0, "budget_id": "BUD-0014", "account_id": null, "company_id": "comp-002", "created_at": "2026-01-04T17:42:49.754922", "description": null, "budget_line_id": "BL-1767537769794-793"}, {"amount": 0, "budget_id": "BUD-0014", "account_id": null, "company_id": "comp-002", "created_at": "2026-01-04T17:42:49.754922", "description": null, "budget_line_id": "BL-1767537769796-535"}], "status": "Draft", "end_date": null, "budget_id": "BUD-0014", "company_id": "comp-002", "created_at": "2026-01-04T14:42:49.754Z", "created_by": null, "start_date": null, "updated_at": "2026-01-04T14:42:49.754Z", "total_amount": "123.00"}, "message": "OK", "success": true}	{"status":200,"duration":526}	\N
440	comp-002	USR-03	2026-01-04 17:49:19.795119	/api/tenant/product/costing	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"rate": 200, "type": "labor", "unit": "Percentage of Direct Labor", "status": "Active", "category": "vegetable ", "description": "adasdasd", "effectiveEndDate": "2026-01-30T21:00:00.000Z", "effectiveStartDate": "2026-01-04T14:48:43.801Z", "effective_end_date": "2026-01-30", "effective_start_date": "2026-01-04"}	\N	{"status":404,"duration":74}	\N
441	comp-002	USR-03	2026-01-04 19:01:39.600493	/api/tenant/finance/coa	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"status": "Active", "balance": 0, "parent_id": null, "description": null, "account_name": "cbe", "account_type": "Asset", "report_group": "test", "account_number": "10000235678", "is_control_account": true, "is_cash_flow_relevant": true}	{"message": "column \\"next_account_number\\" does not exist", "success": false}	{"status":500,"duration":348}	\N
442	comp-002	USR-03	2026-01-04 19:03:41.126119	/api/tenant/finance/coa	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"status": "Active", "balance": 0, "parent_id": null, "description": null, "account_name": "cbe", "account_type": "Asset", "report_group": "test", "account_number": "10000235678", "is_control_account": true, "is_cash_flow_relevant": true}	{"data": {"status": "Active", "balance": "0", "is_system": false, "parent_id": null, "account_id": "ACC-0001", "company_id": "comp-002", "created_at": "2026-01-04T16:03:41.097Z", "updated_at": "2026-01-04T16:03:41.097Z", "description": null, "account_name": "cbe", "account_type": "Asset", "report_group": "test", "account_number": "10000235678", "is_control_account": true, "is_cash_flow_relevant": true}, "message": "Created", "success": true}	{"status":201,"duration":85}	\N
443	comp-002	USR-03	2026-01-04 19:03:52.924377	/api/tenant/finance/coa/ACC-0001	ACC-0001	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"status": "Active", "parent_id": null, "description": "test12e3", "account_name": "cbe", "account_type": "Asset", "report_group": "test", "account_number": "10000235678", "is_control_account": true, "is_cash_flow_relevant": true}	{"data": {"status": "Active", "balance": "0", "is_system": false, "parent_id": null, "account_id": "ACC-0001", "company_id": "comp-002", "created_at": "2026-01-04T16:03:41.097Z", "updated_at": "2026-01-04T16:03:52.917Z", "description": "test12e3", "account_name": "cbe", "account_type": "Asset", "report_group": "test", "account_number": "10000235678", "is_control_account": true, "is_cash_flow_relevant": true}, "message": "OK", "success": true}	{"status":200,"duration":195}	\N
444	comp-002	USR-03	2026-01-04 19:04:34.713023	/api/tenant/finance/journal	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"lines": [{"debit": 0, "credit": 122, "account_id": "ACC-0001", "description": "food"}, {"debit": 122, "credit": 0, "account_id": "ACC-0001", "description": "asd"}], "status": "Pending", "auto_post": true, "description": "asdas", "journal_date": "2026-01-04", "journal_number": "asdasd"}	{"message": "Transaction date 2026-01-04 does not fall within any OPEN Financial Period.", "success": false}	{"status":500,"duration":172}	\N
445	comp-002	USR-03	2026-01-04 19:25:08.756994	/api/tenant/products/boms	BOM-1767543908025-226	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "BOM-1767543908025-226", "name": "jhgf", "status": "Draft", "version": "1.0", "createdBy": "Current User", "approvedBy": null, "components": [{"id": "COMP-1767543872114", "cost": 0, "name": "oiuhg", "unit": "pcs", "quantity": 1, "partNumber": "", "manufacturer": ""}], "productCode": "oijhgpp", "creationDate": "2026-01-04", "estimatedCost": 0, "componentCount": 1, "lastModifiedDate": "2026-01-04"}	{"data": {"name": "jhgf", "tags": [], "bom_id": "BOM-1767543908025-226", "status": "Draft", "version": "1.0", "company_id": "comp-002", "components": [{"id": "COMP-1767543872114", "cost": 0, "name": "oiuhg", "unit": "pcs", "quantity": 1, "partNumber": "", "manufacturer": ""}], "created_by": null, "approved_by": null, "product_code": "oijhgpp", "creation_date": "2026-01-04T13:25:08.599Z", "estimated_cost": "0", "component_count": 1, "last_modified_date": "2026-01-04T13:25:08.599Z"}, "message": "Created", "success": true}	{"status":201,"duration":367}	\N
446	comp-002	USR-03	2026-01-04 19:30:50.271997	/api/tenant/products/boms/BOM-1767543908025-226	BOM-1767543908025-226	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"id": "BOM-1767543908025-226", "name": "jhgf", "status": "Draft", "version": "1.0", "createdBy": "Current User", "approvedBy": null, "components": [{"id": "COMP-1767543872114", "cost": "213", "meta": {}, "name": "oiuhg", "unit": "pcs", "quantity": 1, "partNumber": "ASDAS", "manufacturer": "JKBFASD"}], "productCode": "oijhgpp", "creationDate": "2026-01-04T13:25:08.599Z", "estimatedCost": 213, "componentCount": 1, "lastModifiedDate": "2026-01-04"}	{"data": {"name": "jhgf", "tags": [], "bom_id": "BOM-1767543908025-226", "status": "Draft", "version": "1.0", "company_id": "comp-002", "components": [{"id": "COMP-1767543872114", "cost": "213", "meta": {}, "name": "oiuhg", "unit": "pcs", "quantity": 1, "partNumber": "ASDAS", "manufacturer": "JKBFASD"}], "created_by": null, "approved_by": null, "product_code": "oijhgpp", "creation_date": "2026-01-04T13:25:08.599Z", "estimated_cost": "0", "component_count": 1, "last_modified_date": "2026-01-04T13:30:50.260Z"}, "message": "OK", "success": true}	{"status":200,"duration":88}	\N
447	comp-002	USR-03	2026-01-04 19:42:49.552211	/api/tenant/inventory/suppliers	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "test", "email": "myabets3@gmail.com", "notes": "", "phone": "+251975698689", "status": "Inactive", "address": "2PMP+83X", "latitude": 9.029585860030597, "longitude": 38.73864591121674, "payment_terms": "Net 7", "contact_person": "yabets"}	{"data": {"name": "test", "latitude": 9.029585860030597, "longitude": 38.73864591121674, "company_id": "comp-002", "supplier_id": "SUP-1767544969531"}, "message": "OK", "success": true}	{"status":200,"duration":99}	\N
448	comp-002	USR-03	2026-01-04 19:43:27.470215	/api/tenant/inventory/raw-materials	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"uom": "uom-001", "name": "Basic", "location": "la", "image_url": "", "cost_price": 500, "shelf_life": "", "category_id": "cat-001", "description": "", "supplier_id": "SUP-1767544969531", "current_stock": 0, "minimum_stock": 0, "specifications": "test123"}	{"message": "Missing required fields: minimum_stock", "success": false}	{"status":400,"duration":160}	\N
449	comp-002	USR-03	2026-01-04 19:43:33.7916	/api/tenant/inventory/raw-materials	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"uom": "uom-001", "name": "Basic", "location": "la", "image_url": "", "cost_price": 500, "shelf_life": "", "category_id": "cat-001", "description": "", "supplier_id": "SUP-1767544969531", "current_stock": 0, "minimum_stock": 0, "specifications": "test123"}	{"message": "Missing required fields: minimum_stock", "success": false}	{"status":400,"duration":13}	\N
450	comp-002	USR-03	2026-01-04 19:43:40.835313	/api/tenant/inventory/raw-materials	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"uom": "uom-001", "name": "Basic", "location": "la", "image_url": "", "cost_price": 500, "shelf_life": "", "category_id": "cat-001", "description": "", "supplier_id": "SUP-1767544969531", "current_stock": 2, "minimum_stock": 1, "specifications": "test123"}	{"data": {"profile": {"id": "1", "image_url": null, "company_id": "comp-002", "created_at": "2026-01-04T16:43:40.815Z", "updated_at": "2026-01-04T16:43:40.815Z", "description": null, "specifications": "test123", "raw_material_id": "RM-001"}, "company_id": "comp-002", "raw_material_id": "RM-001"}, "message": "OK", "success": true}	{"status":200,"duration":32}	\N
451	comp-002	USR-03	2026-01-04 19:48:28.870293	/api/tenant/inventory/raw-materials/RM-001	RM-001	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"uom": "kg", "name": "Basic", "location": "la", "image_url": "", "cost_price": 500, "shelf_life": "", "category_id": "cat-001", "description": "", "supplier_id": "test", "current_stock": 2, "minimum_stock": 1, "specifications": "test123"}	{"message": "invalid input syntax for type date: \\"\\"", "success": false}	{"status":400,"duration":32}	\N
452	comp-002	USR-03	2026-01-04 19:48:49.042449	/api/tenant/inventory/raw-materials/RM-001	RM-001	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"uom": "kg", "name": "Basic", "location": "la", "image_url": "", "cost_price": 500, "shelf_life": "2026-01-22", "category_id": "cat-001", "description": "", "supplier_id": "test", "current_stock": 2, "minimum_stock": 1, "specifications": "test123"}	{"data": {"id": "1", "image_url": null, "company_id": "comp-002", "created_at": "2026-01-04T16:43:40.815Z", "updated_at": "2026-01-04T16:48:49.034Z", "description": null, "specifications": "test123", "raw_material_id": "RM-001"}, "message": "OK", "success": true}	{"status":200,"duration":119}	\N
453	comp-002	USR-03	2026-01-04 20:00:39.661313	/api/tenant/products/boms	BOM-1767546039203-527	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "BOM-1767546039203-527", "name": "Office Chair", "status": "Draft", "version": "1", "createdBy": "Current User", "approvedBy": null, "components": [{"id": "COMP-1767545862186", "cost": "500.00", "name": "Basic", "unit": "sdsd", "quantity": 1, "supplier": "test", "partNumber": "", "rawMaterialId": "RM-001"}], "productCode": "test1", "creationDate": "2026-01-04", "estimatedCost": 500, "componentCount": 1, "lastModifiedDate": "2026-01-04"}	{"data": {"name": "Office Chair", "tags": [], "bom_id": "BOM-1767546039203-527", "status": "Draft", "version": "1", "company_id": "comp-002", "components": [{"id": "COMP-1767545862186", "cost": "500.00", "name": "Basic", "unit": "sdsd", "quantity": 1, "supplier": "test", "partNumber": "", "rawMaterialId": "RM-001"}], "created_by": null, "approved_by": null, "product_code": "test1", "creation_date": "2026-01-04T14:00:39.643Z", "estimated_cost": "0", "component_count": 1, "last_modified_date": "2026-01-04T14:00:39.643Z"}, "message": "Created", "success": true}	{"status":201,"duration":34}	\N
454	comp-002	USR-03	2026-01-04 20:03:30.895607	/api/tenant/products/boms/BOM-1767546039203-527	BOM-1767546039203-527	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"id": "BOM-1767546039203-527", "name": "Office Chair", "status": "Draft", "version": "1", "createdBy": "Current User", "approvedBy": null, "components": [{"id": "COMP-1767545862186", "cost": 500, "meta": {}, "name": "Basic", "unit": "sdsd", "quantity": 1, "partNumber": null, "manufacturer": null}], "productCode": "test1", "creationDate": "2026-01-04T14:00:39.643Z", "estimatedCost": 500, "componentCount": 1, "lastModifiedDate": "2026-01-04"}	{"data": {"name": "Office Chair", "tags": [], "bom_id": "BOM-1767546039203-527", "status": "Draft", "version": "1", "company_id": "comp-002", "components": [{"id": "COMP-1767545862186", "cost": 500, "meta": {}, "name": "Basic", "unit": "sdsd", "quantity": 1, "partNumber": null, "manufacturer": null}], "created_by": null, "approved_by": null, "product_code": "test1", "creation_date": "2026-01-04T14:00:39.643Z", "estimated_cost": "0", "component_count": 1, "last_modified_date": "2026-01-04T14:03:30.889Z"}, "message": "OK", "success": true}	{"status":200,"duration":19}	\N
455	comp-002	USR-03	2026-01-04 20:06:32.774281	/api/tenant/products/boms/BOM-1767546039203-527	BOM-1767546039203-527	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"id": "BOM-1767546039203-527", "name": "Office Chair", "status": "Draft", "version": "2", "createdBy": "Current User", "approvedBy": null, "components": [{"id": "COMP-1767545862186", "cost": 500, "name": "Basic", "unit": "sdsd", "quantity": 1, "supplier": "", "partNumber": "", "rawMaterialId": "COMP-1767545862186"}], "productCode": "test1", "creationDate": "2026-01-04", "estimatedCost": 500, "componentCount": 1, "lastModifiedDate": "2026-01-04"}	{"data": {"name": "Office Chair", "tags": [], "bom_id": "BOM-1767546039203-527", "status": "Draft", "version": "2", "company_id": "comp-002", "components": [{"id": "COMP-1767545862186", "cost": 500, "name": "Basic", "unit": "sdsd", "quantity": 1, "supplier": "", "partNumber": "", "rawMaterialId": "COMP-1767545862186"}], "created_by": null, "approved_by": null, "product_code": "test1", "creation_date": "2026-01-04T14:00:39.643Z", "estimated_cost": "0", "component_count": 1, "last_modified_date": "2026-01-04T14:06:32.760Z"}, "message": "OK", "success": true}	{"status":200,"duration":23}	\N
456	comp-002	USR-03	2026-01-06 23:57:27.494957	/api/tenant/products/costing	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"rate": 123, "type": "labor", "unit": "Per Unit", "status": "Active", "category": "Labor1", "description": "asdasd", "effectiveEndDate": null, "effectiveStartDate": "2026-01-06T20:56:55.395Z", "effective_end_date": null, "effective_start_date": "2026-01-06"}	{"data": {"id": 1, "rate": "123.00", "type": "labor", "unit": "Per Unit", "status": "Active", "rule_id": "RULE-8C069404", "category": "Labor1", "company_id": "comp-002", "created_at": "2026-01-06T20:57:27.032Z", "updated_at": "2026-01-06T20:57:27.032Z", "description": "asdasd", "effective_end_date": null, "effective_start_date": "2026-01-05T21:00:00.000Z"}, "message": "Created", "success": true}	{"status":201,"duration":8415}	\N
457	comp-002	USR-03	2026-01-06 23:57:28.526089	/api/tenant/products/costing	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"rate": 123, "type": "labor", "unit": "Per Unit", "status": "Active", "category": "Labor1", "description": "asdasd", "effectiveEndDate": null, "effectiveStartDate": "2026-01-06T20:56:55.395Z", "effective_end_date": null, "effective_start_date": "2026-01-06"}	{"data": {"id": 2, "rate": "123.00", "type": "labor", "unit": "Per Unit", "status": "Active", "rule_id": "RULE-6A3E750D", "category": "Labor1", "company_id": "comp-002", "created_at": "2026-01-06T20:57:28.146Z", "updated_at": "2026-01-06T20:57:28.146Z", "description": "asdasd", "effective_end_date": null, "effective_start_date": "2026-01-05T21:00:00.000Z"}, "message": "Created", "success": true}	{"status":201,"duration":4584}	\N
458	comp-002	USR-03	2026-01-06 23:59:01.976478	/api/tenant/products/costing	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"rate": 21, "type": "labor", "unit": "Per Hour", "status": "Active", "category": "asdas21", "description": "", "effectiveEndDate": null, "effectiveStartDate": "2026-01-06T20:58:44.346Z", "effective_end_date": null, "effective_start_date": "2026-01-06"}	{"data": {"id": 3, "rate": "21.00", "type": "labor", "unit": "Per Hour", "status": "Active", "rule_id": "RULE-F6C8AFA9", "category": "asdas21", "company_id": "comp-002", "created_at": "2026-01-06T20:59:01.952Z", "updated_at": "2026-01-06T20:59:01.952Z", "description": "", "effective_end_date": null, "effective_start_date": "2026-01-05T21:00:00.000Z"}, "message": "Created", "success": true}	{"status":201,"duration":3264}	\N
459	comp-002	USR-03	2026-01-07 00:00:16.810102	/api/tenant/products/boms	BOM-1767733215775-629	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "BOM-1767733215775-629", "name": "test", "status": "Draft", "version": "1.0", "createdBy": "Current User", "approvedBy": null, "components": [{"id": "COMP-1767733176323", "cost": "500.00", "name": "Basic", "unit": "kg", "quantity": "4", "supplier": "test", "partNumber": "", "rawMaterialId": "RM-001"}], "productCode": "sdf", "creationDate": "2026-01-06", "estimatedCost": 2000, "componentCount": 1, "lastModifiedDate": "2026-01-06"}	{"data": {"name": "test", "tags": [], "bom_id": "BOM-1767733215775-629", "status": "Draft", "version": "1.0", "company_id": "comp-002", "components": [{"id": "COMP-1767733176323", "cost": "500.00", "name": "Basic", "unit": "kg", "quantity": "4", "supplier": "test", "partNumber": "", "rawMaterialId": "RM-001"}], "created_by": null, "approved_by": null, "product_code": "sdf", "creation_date": "2026-01-06T18:00:16.790Z", "estimated_cost": "0", "component_count": 1, "last_modified_date": "2026-01-06T18:00:16.790Z"}, "message": "Created", "success": true}	{"status":201,"duration":575}	\N
460	comp-002	USR-03	2026-01-07 00:38:27.921332	/api/tenant/products/products	PROD-1767735464234-NE3S7	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767735464234-NE3S7", "sku": "test123", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "width": 4, "height": 4, "length": 2, "status": "Active", "weight": {"unit": "kg", "value": 2}, "category": "Outdoor Furniture", "cost_price": 0, "dimensions": {"unit": "cm", "width": 4, "height": 4, "length": 2}, "description": "test123", "weight_unit": "kg", "product_type": "customizable", "weight_value": 2, "dimension_unit": "cm", "configurableAttributes": []}	{"message": "column \\"next_product_number\\" does not exist", "success": false}	{"status":400,"duration":499}	\N
461	comp-002	USR-03	2026-01-07 00:42:28.640344	/api/tenant/products/products	PROD-1767735464234-NE3S7	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767735464234-NE3S7", "sku": "test123", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "width": 4, "height": 4, "length": 2, "status": "Active", "weight": {"unit": "kg", "value": 2}, "category": "Outdoor Furniture", "cost_price": 0, "dimensions": {"unit": "cm", "width": 4, "height": 4, "length": 2}, "description": "test123", "weight_unit": "kg", "product_type": "customizable", "weight_value": 2, "dimension_unit": "cm", "configurableAttributes": []}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":316}	\N
462	comp-002	USR-03	2026-01-07 00:43:06.752127	/api/tenant/products/products	PROD-1767735464234-NE3S7	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767735464234-NE3S7", "sku": "test123", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "width": 4, "height": 4, "length": 2, "status": "Active", "weight": {"unit": "kg", "value": 2}, "category": "Outdoor Furniture", "cost_price": 0, "dimensions": {"unit": "cm", "width": 4, "height": 4, "length": 2}, "description": "test123", "weight_unit": "kg", "product_type": "customizable", "weight_value": 2, "dimension_unit": "cm", "configurableAttributes": []}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":293}	\N
463	comp-002	USR-03	2026-01-07 00:43:29.787375	/api/tenant/products/products	PROD-1767735464234-NE3S7	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767735464234-NE3S7", "sku": "test123", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "width": 4, "height": 4, "length": 2, "status": "Active", "weight": {"unit": "kg", "value": 2}, "category": "Outdoor Furniture", "cost_price": 0, "dimensions": {"unit": "cm", "width": 4, "height": 4, "length": 2}, "description": "test123", "weight_unit": "kg", "product_type": "customizable", "weight_value": 2, "dimension_unit": "cm", "configurableAttributes": [{"id": "A-1767735793800-WPCEX", "max": 2, "min": 1, "name": "asdas", "type": "range", "unit": "cm", "description": "sadsad"}]}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":381}	\N
550	comp-002	USR-03	2026-01-07 23:43:44.048237	/api/tenant/crm/reports/montecarlo	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "chaosIntensity": 1, "simulationCount": 10000}	{"meta": {"totalRuns": 10000, "dataBaseline": 1000, "historicalCount": 90}, "params": {"days": 32, "endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "simulations": 10000, "chaosIntensity": 1, "simulationCount": 10000}, "summary": {"bestCase": 1982.6617805894807, "worstCase": 0, "volatilityIndex": 0.1975290141704977, "expectedRevenueRange": {"low": 700.3053062244281, "high": 1402.1141888791437}, "probabilityOfHittingTarget": null}, "aggregated": {"p5": [666.6766179232897, 731.1375603333577, 710.9002394138262, 630.4467927027708, 685.5652615199242, 686.8657980637779, 640.0035773421578, 664.9720520810887, 666.4328275705452, 696.6673208548963, 695.9218126929219, 655.597130573618, 654.1298292280828, 751.6592731152474, 621.132318206501, 699.8708912519163, 713.4193676127715, 617.4766549439206, 747.9056468302372, 599.8734524648208, 759.3349465440787, 638.3614482052924, 700.1085757482579, 723.7024603176617, 642.6754667516716, 691.6439570048927, 759.8249165057251, 708.3958625342719, 664.5295206564842, 681.179584351495, 678.9764790349724, 700.3053062244281], "max": [2053.612833994951, 1943.2121759085994, 2100.2422582091194, 1939.0147127541072, 2033.0680754034788, 2068.8760408448643, 1865.8914059891567, 1995.1534463866028, 2035.8548684881612, 2156.4893925763954, 1943.211277164231, 1972.8842490945012, 2003.2582483913745, 2257.2926711472905, 2140.759251752559, 2030.1717193987265, 2017.9994367994705, 2109.072389304566, 1937.9055709093914, 2232.457399212211, 1947.6312852208557, 2175.1836298283206, 1942.169517004767, 2005.862032416101, 2145.2348751536047, 2252.887637187486, 1971.8724980845886, 1950.4684862421782, 2222.690410350623, 2042.020161931408, 2164.241498084655, 1982.6617805894807], "min": [0, 187.764165119793, 28.045357024734585, 81.65900517256512, 0, 47.68729393065155, 7.987808976488282, 0, 0, 0, 106.67568300536539, 36.64690541761877, 0, 88.14328043133742, 46.75470826892831, 25.82742649930185, 0, 0, 200.56550634197367, 0, 153.01813378641316, 0, 52.11635437336463, 0, 0, 0, 63.93039434480954, 160.55219756940699, 1.3414924184594383, 124.14010038039498, 0, 0], "p95": [1332.688339147738, 1272.5039226184658, 1290.2262321234546, 1390.1468768719017, 1333.7078483210328, 1320.8878636826826, 1374.9663566764314, 1347.3576131386178, 1366.0047932642601, 1345.575041523799, 1337.5881381519782, 1387.552189698334, 1361.1291276840132, 1286.6658724391148, 1403.5744719071338, 1354.6971952315823, 1330.9452645885067, 1441.2972176887113, 1301.1097529991132, 1462.3556080262895, 1302.306388164003, 1448.344405385419, 1378.8818214150217, 1351.2306167152447, 1425.2097860149665, 1383.8282196268765, 1321.2680835568974, 1377.5924990171072, 1421.0281455281856, 1415.3656238553938, 1442.9923863832103, 1402.1141888791437], "mean": [999.4090096149506, 1003.0332690628195, 1002.4928377916241, 1006.8215445080804, 1007.988164258817, 1005.4936082930456, 1006.9765806826322, 1010.0485209241941, 1014.5266250210682, 1017.4179309283888, 1016.3683104272244, 1019.076367159551, 1015.9353142646447, 1021.0447981566774, 1018.0485594981749, 1024.7602557287335, 1024.7237162678528, 1028.3444358303655, 1026.0641181679919, 1031.3966130778929, 1032.6641527330694, 1038.7968276817742, 1036.595101690026, 1038.3111045045614, 1034.0303879340356, 1040.4613040572697, 1043.2527793943666, 1043.1221810374136, 1044.831382517699, 1046.7775758412174, 1051.234424192879, 1049.1540553856328]}}	{"status":200,"duration":2275}	\N
464	comp-002	USR-03	2026-01-07 00:43:50.068642	/api/tenant/products/products	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"sku": "test123", "uom": "Each", "name": "test", "tags": ["new", "123"], "price": "0", "width": "4", "height": "4", "length": "2", "status": "Active", "category": "Outdoor Furniture", "cost_price": "0", "description": "test123", "weight_unit": "kg", "product_type": "customizable", "weight_value": "2", "dimension_unit": "cm", "configurableAttributes": "[{\\"id\\":\\"A-1767735793800-WPCEX\\",\\"name\\":\\"asdas\\",\\"type\\":\\"range\\",\\"description\\":\\"sadsad\\",\\"min\\":1,\\"max\\":2,\\"unit\\":\\"cm\\"}]"}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":396}	\N
465	comp-002	USR-03	2026-01-07 00:44:03.130902	/api/tenant/products/products	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"sku": "test123", "uom": "Each", "name": "test", "tags": ["new"], "price": "0", "width": "4", "height": "4", "length": "2", "status": "Active", "category": "Outdoor Furniture", "cost_price": "0", "description": "test123", "weight_unit": "kg", "product_type": "customizable", "weight_value": "2", "dimension_unit": "cm", "configurableAttributes": "[{\\"id\\":\\"A-1767735793800-WPCEX\\",\\"name\\":\\"asdas\\",\\"type\\":\\"range\\",\\"description\\":\\"sadsad\\",\\"min\\":1,\\"max\\":2,\\"unit\\":\\"cm\\"}]"}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":462}	\N
466	comp-002	USR-03	2026-01-07 00:47:55.606311	/api/tenant/products/products	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"sku": "test123", "uom": "Each", "name": "test", "tags": ["new"], "price": "0", "width": "4", "height": "4", "length": "2", "status": "Active", "category": "Outdoor Furniture", "cost_price": "0", "description": "test123", "weight_unit": "kg", "product_type": "customizable", "weight_value": "2", "dimension_unit": "cm", "configurableAttributes": "[{\\"id\\":\\"A-1767735793800-WPCEX\\",\\"name\\":\\"asdas\\",\\"type\\":\\"range\\",\\"description\\":\\"sadsad\\",\\"min\\":1,\\"max\\":2,\\"unit\\":\\"cm\\"}]"}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":419}	\N
467	comp-002	USR-03	2026-01-07 00:54:29.106305	/api/tenant/products/products	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"sku": "test123", "uom": "Each", "name": "test", "tags": ["new"], "price": "0", "width": "4", "height": "4", "length": "2", "status": "Active", "category": "Outdoor Furniture", "cost_price": "0", "description": "test123", "weight_unit": "kg", "product_type": "customizable", "weight_value": "2", "dimension_unit": "cm", "configurableAttributes": "[{\\"id\\":\\"A-1767735793800-WPCEX\\",\\"name\\":\\"asdas\\",\\"type\\":\\"range\\",\\"description\\":\\"sadsad\\",\\"min\\":1,\\"max\\":2,\\"unit\\":\\"cm\\"}]"}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":309}	\N
468	comp-002	USR-03	2026-01-07 00:56:06.469583	/api/tenant/products/products	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"sku": "test123", "uom": "Each", "name": "test", "tags": ["new"], "price": "0", "width": "4", "height": "4", "length": "2", "status": "Active", "category": "Outdoor Furniture", "cost_price": "0", "description": "test123", "weight_unit": "kg", "product_type": "customizable", "weight_value": "2", "dimension_unit": "cm", "configurableAttributes": "[{\\"id\\":\\"A-1767735793800-WPCEX\\",\\"name\\":\\"asdas\\",\\"type\\":\\"range\\",\\"description\\":\\"sadsad\\",\\"min\\":1,\\"max\\":2,\\"unit\\":\\"cm\\"}]"}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":402}	\N
469	comp-002	USR-03	2026-01-07 00:57:40.455063	/api/tenant/products/products	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"sku": "test123", "uom": "Each", "name": "test", "tags": ["new"], "price": "0", "width": "4", "height": "4", "length": "2", "status": "Active", "category": "Outdoor Furniture", "cost_price": "0", "description": "test123", "weight_unit": "kg", "product_type": "customizable", "weight_value": "2", "dimension_unit": "cm", "configurableAttributes": "[{\\"id\\":\\"A-1767735793800-WPCEX\\",\\"name\\":\\"asdas\\",\\"type\\":\\"range\\",\\"description\\":\\"sadsad\\",\\"min\\":1,\\"max\\":2,\\"unit\\":\\"cm\\"}]"}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":378}	\N
470	comp-002	USR-03	2026-01-07 01:03:18.92669	/api/tenant/products/products	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"sku": "test123", "uom": "Each", "name": "test", "tags": ["new"], "price": "0", "width": "4", "height": "4", "length": "2", "status": "Active", "category": "Outdoor Furniture", "cost_price": "0", "description": "test123", "weight_unit": "kg", "product_type": "customizable", "weight_value": "2", "dimension_unit": "cm", "configurableAttributes": "[{\\"id\\":\\"A-1767735793800-WPCEX\\",\\"name\\":\\"asdas\\",\\"type\\":\\"range\\",\\"description\\":\\"sadsad\\",\\"min\\":1,\\"max\\":2,\\"unit\\":\\"cm\\"}]"}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":439}	\N
471	comp-002	USR-03	2026-01-07 01:07:40.269026	/api/tenant/products/products	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"sku": "test123", "uom": "Each", "name": "test", "tags": ["new"], "price": "0", "width": "4", "height": "4", "length": "2", "status": "Active", "category": "Outdoor Furniture", "cost_price": "0", "description": "test123", "weight_unit": "kg", "product_type": "customizable", "weight_value": "2", "dimension_unit": "cm", "configurableAttributes": "[{\\"id\\":\\"A-1767735793800-WPCEX\\",\\"name\\":\\"asdas\\",\\"type\\":\\"range\\",\\"description\\":\\"sadsad\\",\\"min\\":1,\\"max\\":2,\\"unit\\":\\"cm\\"}]"}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":471}	\N
472	comp-002	USR-03	2026-01-07 01:08:46.596253	/api/tenant/products/products	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"sku": "test123", "uom": "Each", "name": "test", "tags": ["new"], "price": "0", "width": "4", "height": "4", "length": "2", "status": "Active", "category": "Outdoor Furniture", "cost_price": "0", "description": "test123", "weight_unit": "kg", "product_type": "customizable", "weight_value": "2", "dimension_unit": "cm", "configurableAttributes": "[{\\"id\\":\\"A-1767735793800-WPCEX\\",\\"name\\":\\"asdas\\",\\"type\\":\\"range\\",\\"description\\":\\"sadsad\\",\\"min\\":1,\\"max\\":2,\\"unit\\":\\"cm\\"}]"}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":479}	\N
551	comp-002	USR-03	2026-01-07 23:45:03.513758	/api/tenant/crm/reports/montecarlo	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "chaosIntensity": 0, "simulationCount": 10000}	{"meta": {"totalRuns": 10000, "dataBaseline": 1000, "historicalCount": 90}, "params": {"days": 32, "endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "simulations": 10000, "chaosIntensity": 0, "simulationCount": 10000}, "summary": {"bestCase": 1677.0389416220291, "worstCase": 407.9139071268769, "volatilityIndex": 0.14920723128201893, "expectedRevenueRange": {"low": 791.3491386823756, "high": 1304.335663164875}, "probabilityOfHittingTarget": null}, "aggregated": {"p5": [752.7811568280482, 760.1854058908692, 749.4275917739502, 756.5025463721436, 754.4780255257064, 754.7665477753379, 766.4536731326159, 758.6309666585047, 757.6444898097725, 765.0028517739297, 765.0853670962122, 767.0744029930183, 768.7315630067509, 766.8105199417257, 773.8350105523056, 775.6236637088906, 776.8449166362951, 773.4207814622833, 776.6441329746897, 775.3286592566378, 775.8703837385714, 785.8744005272379, 781.5872731157685, 783.0519791663222, 772.3796766778555, 790.229080488821, 781.7796834809149, 788.800916420758, 791.6269939766099, 791.3922848201988, 785.6099117554757, 791.3491386823756], "max": [1549.2250374489545, 1520.2082355708285, 1543.3018332286754, 1606.5324004148843, 1584.5675881909397, 1573.088720788348, 1766.59475202128, 1600.4642033812343, 1613.262097871746, 1625.0774204376444, 1611.0149308881767, 1638.8712381513792, 1608.4591094478362, 1528.5849119330765, 1601.38391321941, 1562.658192046014, 1615.7401509369986, 1581.2489553315272, 1660.4923558964554, 1584.168463163841, 1603.9674071661466, 1625.567598434187, 1554.4807888370517, 1693.3821067412496, 1640.9820539701705, 1582.6283793689913, 1651.9509741138754, 1618.5142754480435, 1684.2416722329176, 1660.4039868378804, 1749.875561875002, 1677.0389416220291], "min": [379.307931332106, 441.9284056710154, 382.2192840311602, 452.56823220315493, 422.72990610585566, 309.40871394287115, 438.6257188310682, 398.7424471957004, 443.2350922031535, 447.27477569449945, 421.52997970901686, 429.04368854095776, 495.6628501169149, 442.6060952116478, 434.89844872606864, 443.31777691632055, 449.77576837590925, 387.84384014438683, 455.5311583973437, 494.06772424630617, 413.8154935238265, 495.74546850053184, 504.01145168025266, 406.81904123313734, 399.6943076099037, 434.7176761153411, 415.16738389126124, 440.5426158238297, 397.7658304395271, 442.32216102461837, 398.13263629687924, 407.9139071268769], "p95": [1248.7202462619523, 1252.5938540735863, 1256.2345069980163, 1257.5953711131779, 1257.9731080346646, 1251.7704198975048, 1248.1287691103178, 1259.0714915800754, 1266.0867537125698, 1267.3920808874275, 1269.5789125598117, 1270.1844446774385, 1277.5038397453047, 1274.6220591598833, 1274.2114964035118, 1275.7616380083457, 1276.1570305747925, 1277.1471372056992, 1281.8502139815694, 1290.141583010304, 1283.930362510631, 1289.811354213503, 1291.1242680984694, 1295.8155579550166, 1294.1611420388251, 1287.9746845992036, 1299.0116937857447, 1301.5655832153366, 1303.9078746472085, 1302.584118123922, 1305.7840919678902, 1304.335663164875], "mean": [998.8189761771264, 1002.001920308541, 1002.1060117000176, 1006.6313630102396, 1006.8828307184776, 1004.5248729761726, 1007.2587988677552, 1008.8954304175339, 1011.9751062852375, 1013.7579136979086, 1017.6975352249524, 1017.579063456947, 1021.4106258640064, 1019.1047103280399, 1024.4741332903209, 1025.7739475314513, 1027.3760728871073, 1026.9581239410852, 1032.1315191972024, 1031.1187618879567, 1032.372580822736, 1037.1910711362145, 1035.9714941679201, 1037.9477701572926, 1033.815588243471, 1041.2434689244149, 1042.589733267034, 1043.8946600886002, 1046.6875043819368, 1047.952256444648, 1047.00594670661, 1049.49537808287]}}	{"status":200,"duration":1964}	\N
473	comp-002	USR-03	2026-01-07 10:44:22.542483	/api/tenant/products/products	PROD-1767771822034-AABBS	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767771822034-AABBS", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "width": 5, "height": 5, "length": 3, "status": "Inactive", "weight": {"unit": "kg", "value": 23}, "category": "Bedroom Furniture", "cost_price": 0, "dimensions": {"unit": 0, "width": 5, "height": 5, "length": 3}, "description": "asdasd", "weight_unit": "kg", "product_type": "customizable", "weight_value": 23, "dimension_unit": 0, "configurableAttributes": []}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":137}	\N
474	comp-002	USR-03	2026-01-07 10:46:02.540795	/api/tenant/products/products	PROD-1767771822034-AABBS	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767771822034-AABBS", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "width": 5, "height": 5, "length": 3, "status": "Inactive", "weight": {"unit": "kg", "value": 23}, "category": "Bedroom Furniture", "cost_price": 0, "dimensions": {"unit": 0, "width": 5, "height": 5, "length": 3}, "description": "asdasd", "weight_unit": "kg", "product_type": "customizable", "weight_value": 23, "dimension_unit": 0, "configurableAttributes": []}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":141}	\N
475	comp-002	USR-03	2026-01-07 10:46:37.688395	/api/tenant/products/products	PROD-1767771822034-AABBS	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767771822034-AABBS", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "width": 5, "height": 5, "length": 3, "status": "Inactive", "weight": {"unit": "kg", "value": 23}, "category": "Bedroom Furniture", "cost_price": 0, "dimensions": {"unit": 0, "width": 5, "height": 5, "length": 3}, "description": "asdasd", "weight_unit": "kg", "product_type": "customizable", "weight_value": 23, "dimension_unit": 0, "configurableAttributes": []}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":187}	\N
476	comp-002	USR-03	2026-01-07 10:48:49.301572	/api/tenant/products/products	PROD-1767771822034-AABBS	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767771822034-AABBS", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "width": 5, "height": 5, "length": 3, "status": "Inactive", "weight": {"unit": "kg", "value": 23}, "category": "Bedroom Furniture", "cost_price": 0, "dimensions": {"unit": 0, "width": 5, "height": 5, "length": 3}, "description": "asdasd", "weight_unit": "kg", "product_type": "customizable", "weight_value": 23, "dimension_unit": 0, "configurableAttributes": []}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":166}	\N
477	comp-002	USR-03	2026-01-07 10:50:58.12814	/api/tenant/products/products	PROD-1767771822034-AABBS	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767771822034-AABBS", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "width": 5, "height": 5, "length": 3, "status": "Inactive", "weight": {"unit": "kg", "value": 23}, "category": "Bedroom Furniture", "cost_price": 0, "dimensions": {"unit": 0, "width": 5, "height": 5, "length": 3}, "description": "asdasd", "weight_unit": "kg", "product_type": "customizable", "weight_value": 23, "dimension_unit": 0, "configurableAttributes": []}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":123}	\N
478	comp-002	USR-03	2026-01-07 10:52:55.229017	/api/tenant/products/products	PROD-1767771822034-AABBS	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767771822034-AABBS", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "width": 5, "height": 5, "length": 3, "status": "Inactive", "weight": {"unit": "kg", "value": 23}, "category": "Bedroom Furniture", "cost_price": 0, "dimensions": {"unit": 0, "width": 5, "height": 5, "length": 3}, "description": "asdasd", "weight_unit": "kg", "product_type": "customizable", "weight_value": 23, "dimension_unit": 0, "configurableAttributes": []}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":218}	\N
479	comp-002	USR-03	2026-01-07 10:53:51.762013	/api/tenant/products/products	PROD-1767771822034-AABBS	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767771822034-AABBS", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "width": 5, "height": 5, "length": 3, "status": "Inactive", "weight": {"unit": "kg", "value": 23}, "category": "Bedroom Furniture", "cost_price": 0, "dimensions": {"unit": 0, "width": 5, "height": 5, "length": 3}, "description": "asdasd", "weight_unit": "kg", "product_type": "customizable", "weight_value": 23, "dimension_unit": 0, "configurableAttributes": []}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":130}	\N
480	comp-002	USR-03	2026-01-07 10:58:02.074894	/api/tenant/products/products	PROD-1767771822034-AABBS	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767771822034-AABBS", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "width": 5, "height": 5, "length": 3, "status": "Inactive", "weight": {"unit": "kg", "value": 23}, "category": "Bedroom Furniture", "cost_price": 0, "dimensions": {"unit": 0, "width": 5, "height": 5, "length": 3}, "description": "asdasd", "weight_unit": "kg", "product_type": "customizable", "weight_value": 23, "dimension_unit": 0, "configurableAttributes": []}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":213}	\N
481	comp-002	USR-03	2026-01-07 11:00:36.698929	/api/tenant/products/products	PROD-1767771822034-AABBS	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767771822034-AABBS", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "width": 5, "height": 5, "length": 3, "status": "Inactive", "weight": {"unit": "kg", "value": 23}, "category": "Bedroom Furniture", "cost_price": 0, "dimensions": {"unit": 0, "width": 5, "height": 5, "length": 3}, "description": "asdasd", "weight_unit": "kg", "product_type": "customizable", "weight_value": 23, "dimension_unit": 0, "configurableAttributes": [{"id": "A-1767772813684-VRSJS", "max": 1233, "min": 123, "name": "test", "type": "range", "unit": "cm", "description": "rewrsd"}]}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":241}	\N
482	comp-002	USR-03	2026-01-07 11:17:03.322707	/api/tenant/products/products	PROD-1767773778832-7BRZL	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767773778832-7BRZL", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "stock": 2, "width": 0, "height": 0, "length": 2, "status": "Active", "weight": {"unit": "kg", "value": 0}, "category": "Accent Chairs", "cost_price": 0, "dimensions": {"unit": "cm", "width": 0, "height": 0, "length": 2}, "description": "asass", "weight_unit": "kg", "product_type": "customizable", "weight_value": 0, "dimension_unit": "cm", "configurableAttributes": []}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":354}	\N
483	comp-002	USR-03	2026-01-07 11:20:18.498886	/api/tenant/products/products	PROD-1767773778832-7BRZL	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767773778832-7BRZL", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "stock": 2, "width": 0, "height": 0, "length": 2, "status": "Active", "weight": {"unit": "kg", "value": 0}, "category": "Accent Chairs", "cost_price": 0, "dimensions": {"unit": "cm", "width": 0, "height": 0, "length": 2}, "description": "asass", "weight_unit": "kg", "product_type": "customizable", "weight_value": 0, "dimension_unit": "cm", "configurableAttributes": []}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":143}	\N
484	comp-002	USR-03	2026-01-07 11:25:44.845535	/api/tenant/products/products	PROD-1767773778832-7BRZL	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767773778832-7BRZL", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "stock": 2, "width": 0, "height": 0, "length": 2, "status": "Active", "weight": {"unit": "kg", "value": 0}, "category": "Accent Chairs", "cost_price": 0, "dimensions": {"unit": "cm", "width": 0, "height": 0, "length": 2}, "description": "asass", "weight_unit": "kg", "product_type": "customizable", "weight_value": 0, "dimension_unit": "cm", "configurableAttributes": []}	{"message": "invalid input syntax for type integer: \\"\\"", "success": false}	{"status":400,"duration":214}	\N
485	comp-002	USR-03	2026-01-07 11:31:17.721185	/api/tenant/products/products	PROD-1767773778832-7BRZL	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767773778832-7BRZL", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "stock": 2, "width": 0, "height": 0, "length": 2, "status": "Active", "weight": {"unit": "kg", "value": 0}, "category": "Accent Chairs", "cost_price": 0, "dimensions": {"unit": "cm", "width": 0, "height": 0, "length": 2}, "description": "asass", "weight_unit": "kg", "product_type": "customizable", "weight_value": 0, "dimension_unit": "cm", "configurableAttributes": []}	{"message": "num is not defined", "success": false}	{"status":400,"duration":106}	\N
486	comp-002	USR-03	2026-01-07 11:39:00.227084	/api/tenant/products/products	PROD-1767773778832-7BRZL	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "PROD-1767773778832-7BRZL", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "stock": 2, "width": 0, "height": 0, "length": 2, "status": "Active", "weight": {"unit": "kg", "value": 0}, "category": "Accent Chairs", "cost_price": 0, "dimensions": {"unit": "cm", "width": 0, "height": 0, "length": 2}, "description": "asass", "weight_unit": "kg", "product_type": "customizable", "weight_value": 0, "dimension_unit": "cm", "configurableAttributes": []}	{"data": {"sku": "test", "uom": "Each", "tags": ["new", "123"], "price": "0.00", "stock": 2, "width": "0.00", "height": "0.00", "length": "2.00", "status": "Active", "category": "Accent Chairs", "company_id": "comp-002", "cost_price": "0.00", "created_at": "2026-01-07T08:39:00.175Z", "product_id": "PRD-1767775140175-D2TA", "updated_at": "2026-01-07T08:39:00.175Z", "category_id": null, "description": "asass", "weight_unit": "kg", "product_name": "test", "product_type": "customizable", "weight_value": "0.00", "dimension_unit": "cm"}, "message": "Created", "success": true}	{"status":201,"duration":166}	\N
487	comp-002	USR-03	2026-01-07 11:39:54.322529	/api/tenant/products/products/PRD-1767775140175-D2TA/status	PRD-1767775140175-D2TA	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PATCH	{"status": "Inactive"}	{"data": {"sku": "test", "uom": "Each", "tags": ["new", "123"], "price": "0.00", "stock": 2, "width": "0.00", "height": "0.00", "length": "2.00", "status": "Inactive", "category": "Accent Chairs", "company_id": "comp-002", "cost_price": "0.00", "created_at": "2026-01-07T08:39:00.175Z", "product_id": "PRD-1767775140175-D2TA", "updated_at": "2026-01-07T08:39:54.221Z", "category_id": null, "description": "asass", "weight_unit": "kg", "product_name": "test", "product_type": "customizable", "weight_value": "0.00", "dimension_unit": "cm"}, "message": "OK", "success": true}	{"status":200,"duration":115}	\N
552	comp-002	USR-03	2026-01-07 23:46:51.049494	/api/tenant/crm/reports/montecarlo	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "chaosIntensity": 0, "simulationCount": 10000}	{"meta": {"totalRuns": 10000, "dataBaseline": 1000, "historicalCount": 90}, "params": {"days": 32, "endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "simulations": 10000, "chaosIntensity": 0, "simulationCount": 10000}, "summary": {"bestCase": 1720.678225143913, "worstCase": 450.4013914533432, "volatilityIndex": 0.15159017095103675, "expectedRevenueRange": {"low": 791.1992944745642, "high": 1309.6469647956112}, "probabilityOfHittingTarget": null}, "aggregated": {"p5": [754.9409557205673, 755.0939072123567, 754.3910797351434, 757.9186973895611, 755.0206439546419, 756.6480869827932, 767.1143163841705, 759.2078003325425, 756.4129508793706, 767.5221117627193, 764.5685824642384, 767.4694731323459, 768.8223059105018, 773.6908042544906, 765.9156161707978, 767.8965336404373, 775.6077524968165, 776.1740484998136, 775.313566037188, 778.1256638046598, 776.6461086114174, 784.1541659811735, 781.2967174209623, 779.1974312055526, 782.7298412872142, 777.9242946159537, 785.2019769844143, 786.969510058197, 787.7926143893699, 788.8815373283346, 789.4538379919977, 791.1992944745642], "max": [1641.525417482983, 1661.5125264148032, 1565.8968852693183, 1600.2922228687034, 1537.1208303554317, 1569.1836828812588, 1665.9779118368301, 1633.0662024199028, 1580.884658248519, 1604.8666631642673, 1613.7421647269807, 1559.5093516917052, 1577.984286536251, 1637.0549453054068, 1588.742842974836, 1556.7565911468407, 1623.0580410382313, 1641.1401621929276, 1628.663891481919, 1622.8418259386353, 1622.1990348876443, 1585.4158407385412, 1555.3197120931995, 1626.408633267729, 1618.559725394538, 1541.3508781751655, 1679.5040397546077, 1576.3428227839677, 1627.2848224082986, 1588.9295134272852, 1650.5588102153233, 1720.678225143913], "min": [377.4729030959827, 448.4205318511338, 407.4744745426832, 432.52476882125904, 418.4849886673045, 463.36664854615265, 416.536608185565, 449.8546982499299, 389.71263190811374, 469.2423804329362, 400.81768334800165, 467.8796683134059, 434.5009215026606, 402.3474720379884, 489.2916124762727, 487.83113511680517, 498.8826318276838, 471.0613888530238, 414.74852658933764, 481.1482735075373, 456.3934443326341, 389.0273309327026, 489.55570887239435, 431.6287547088681, 433.22991602870513, 431.93395564835646, 481.36641696837887, 451.87854761598487, 439.81766201238156, 479.0630714620944, 475.2494179207164, 450.4013914533432], "p95": [1246.1139018953972, 1250.0280389835166, 1251.2512283078536, 1254.685805206564, 1253.363018525964, 1246.5042127571364, 1255.6000254255248, 1260.2968240864466, 1258.655225318052, 1270.2362103009857, 1263.6929837915104, 1269.082127988295, 1271.3005016371053, 1273.6002002219248, 1268.6784529662086, 1274.8698777114146, 1280.6253197352569, 1281.4500075869505, 1284.5765921176057, 1285.7123108100698, 1290.4802221124996, 1290.0812725653902, 1291.293842976878, 1291.9303775535202, 1295.2341525315937, 1294.8268227265473, 1301.1621035900612, 1302.5367316270836, 1304.6766113501644, 1311.419971436041, 1310.1697025497997, 1309.6469647956112], "mean": [1001.0932082889034, 1004.4538733731292, 1004.3888869568858, 1006.1059096487468, 1006.3475374406347, 1004.3077958721142, 1009.4019139729514, 1010.1666318736706, 1011.7242605308696, 1017.7721831438905, 1017.1277936911548, 1017.9016884503507, 1019.8953430991156, 1022.0850107841168, 1020.9721520254722, 1022.7667461821202, 1029.2121916149706, 1028.502064766765, 1030.8306799855707, 1030.8731733039278, 1033.042014257778, 1033.265315527436, 1033.7337790897075, 1036.7370476945246, 1039.1010578729158, 1037.1175439210442, 1041.6296773161416, 1044.0360873752475, 1046.296878042026, 1049.6083003502063, 1049.9725413588483, 1049.2511582767077]}}	{"status":200,"duration":907}	\N
488	comp-002	USR-03	2026-01-07 11:39:54.917005	/api/tenant/products/products/PRD-1767775140175-D2TA/status	PRD-1767775140175-D2TA	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PATCH	{"status": "Active"}	{"data": {"sku": "test", "uom": "Each", "tags": ["new", "123"], "price": "0.00", "stock": 2, "width": "0.00", "height": "0.00", "length": "2.00", "status": "Active", "category": "Accent Chairs", "company_id": "comp-002", "cost_price": "0.00", "created_at": "2026-01-07T08:39:00.175Z", "product_id": "PRD-1767775140175-D2TA", "updated_at": "2026-01-07T08:39:54.915Z", "category_id": null, "description": "asass", "weight_unit": "kg", "product_name": "test", "product_type": "customizable", "weight_value": "0.00", "dimension_unit": "cm"}, "message": "OK", "success": true}	{"status":200,"duration":14}	\N
489	comp-002	USR-03	2026-01-07 11:40:12.919824	/api/tenant/products/products/PRD-1767775140175-D2TA	PRD-1767775140175-D2TA	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "price": "0", "stock": "2", "width": "0.00", "height": "0.00", "length": "2.00", "status": "Active", "category": "Accent Chairs", "cost_price": "0.00", "description": "asass", "weight_unit": "kg", "product_type": "customizable", "weight_value": "0.00", "dimension_unit": "cm", "configurableAttributes": "[]"}	{"data": {"sku": "test", "uom": "Each", "tags": ["new", "123"], "price": "0.00", "stock": 2, "width": "0.00", "height": "0.00", "length": "2.00", "status": "Active", "category": "Accent Chairs", "company_id": "comp-002", "cost_price": "0.00", "created_at": "2026-01-07T08:39:00.175Z", "product_id": "PRD-1767775140175-D2TA", "updated_at": "2026-01-07T08:40:12.820Z", "category_id": null, "description": "asass", "weight_unit": "kg", "product_name": "test", "product_type": "customizable", "weight_value": "0.00", "dimension_unit": "cm"}, "message": "OK", "success": true}	{"status":200,"duration":203}	\N
490	comp-002	USR-03	2026-01-07 11:51:11.86802	/api/tenant/products/products/PRD-1767775140175-D2TA	PRD-1767775140175-D2TA	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "price": "0", "stock": "2", "width": "0.00", "height": "0.00", "length": "2.00", "status": "Active", "category": "Accent Chairs", "cost_price": "0.00", "description": "asass", "weight_unit": "kg", "product_type": "customizable", "weight_value": "0.00", "dimension_unit": "cm", "configurableAttributes": "[{\\"id\\":\\"A-1767775275874-GVDGR\\",\\"name\\":\\"leg\\",\\"type\\":\\"range\\",\\"description\\":\\"\\",\\"min\\":0,\\"max\\":0,\\"unit\\":\\"\\"}]"}	{"data": {"sku": "test", "uom": "Each", "tags": ["new", "123"], "price": "0.00", "stock": 2, "width": "0.00", "height": "0.00", "length": "2.00", "status": "Active", "category": "Accent Chairs", "company_id": "comp-002", "cost_price": "0.00", "created_at": "2026-01-07T08:39:00.175Z", "product_id": "PRD-1767775140175-D2TA", "updated_at": "2026-01-07T08:51:11.852Z", "category_id": null, "description": "asass", "weight_unit": "kg", "product_name": "test", "product_type": "customizable", "weight_value": "0.00", "dimension_unit": "cm"}, "message": "OK", "success": true}	{"status":200,"duration":42}	\N
491	comp-002	USR-03	2026-01-07 11:53:50.604207	/api/tenant/products/products/PRD-1767775140175-D2TA	PRD-1767775140175-D2TA	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "price": "0", "stock": "2", "width": "0.00", "height": "0.00", "length": "2.00", "status": "Active", "category": "Accent Chairs", "cost_price": "0.00", "description": "asass", "weight_unit": "kg", "product_type": "customizable", "weight_value": "0.00", "dimension_unit": "cm", "configurableAttributes": "[]"}	{"data": {"sku": "test", "uom": "Each", "tags": ["new", "123"], "price": "0.00", "stock": 2, "width": "0.00", "height": "0.00", "length": "2.00", "status": "Active", "category": "Accent Chairs", "company_id": "comp-002", "cost_price": "0.00", "created_at": "2026-01-07T08:39:00.175Z", "product_id": "PRD-1767775140175-D2TA", "updated_at": "2026-01-07T08:53:50.505Z", "category_id": null, "description": "asass", "weight_unit": "kg", "product_name": "test", "product_type": "customizable", "weight_value": "0.00", "dimension_unit": "cm"}, "message": "OK", "success": true}	{"status":200,"duration":141}	\N
492	comp-002	USR-03	2026-01-07 11:57:17.306506	/api/tenant/products/products/PRD-1767775140175-D2TA/status	PRD-1767775140175-D2TA	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PATCH	{"status": "Inactive"}	{"data": {"sku": "test", "uom": "Each", "tags": ["new", "123"], "price": "0.00", "stock": 2, "width": "0.00", "height": "0.00", "length": "2.00", "status": "Inactive", "category": "Accent Chairs", "company_id": "comp-002", "cost_price": "0.00", "created_at": "2026-01-07T08:39:00.175Z", "product_id": "PRD-1767775140175-D2TA", "updated_at": "2026-01-07T08:57:17.295Z", "category_id": null, "description": "asass", "weight_unit": "kg", "product_name": "test", "product_type": "customizable", "weight_value": "0.00", "dimension_unit": "cm"}, "message": "OK", "success": true}	{"status":200,"duration":71}	\N
493	comp-002	USR-03	2026-01-07 11:58:15.806936	/api/tenant/products/products/PRD-1767775140175-D2TA	PRD-1767775140175-D2TA	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"id": "PRD-1767775140175-D2TA", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [{"existingUrl": "http://localhost:5001/uploads/Alpha_Solutions_PLC/products/1767776030479-ChatGPT%20Image%20Dec%2010,%202025,%2001_15_52%20AM.png"}], "stock": 2, "width": "0.00", "height": "0.00", "length": "2.00", "status": "Inactive", "weight": {"unit": "kg", "value": 123}, "category": "Accent Chairs", "cost_price": "0.00", "dimensions": {"unit": "cm", "width": "0.00", "height": "0.00", "length": "2.00"}, "description": "asass", "weight_unit": "kg", "product_type": "customizable", "weight_value": 123, "dimension_unit": "cm", "configurableAttributes": [{"id": "A-1767776277210-6ZYCH", "max": 12, "min": 34, "name": "lenfth", "type": "range", "unit": "cm", "description": "teest"}]}	{"data": {"sku": "test", "uom": "Each", "tags": ["new", "123"], "price": null, "stock": 2, "width": "0.00", "height": "0.00", "length": "2.00", "status": "Inactive", "category": "Accent Chairs", "company_id": "comp-002", "cost_price": "0.00", "created_at": "2026-01-07T08:39:00.175Z", "product_id": "PRD-1767775140175-D2TA", "updated_at": "2026-01-07T08:58:15.792Z", "category_id": null, "description": "asass", "weight_unit": "kg", "product_name": "test", "product_type": "customizable", "weight_value": "123.00", "dimension_unit": "cm"}, "message": "OK", "success": true}	{"status":200,"duration":204}	\N
494	comp-002	USR-03	2026-01-07 12:00:07.74783	/api/tenant/products/products/PRD-1767775140175-D2TA	PRD-1767775140175-D2TA	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "price": "0", "stock": "2", "width": "0.00", "height": "0.00", "length": "2.00", "status": "Inactive", "category": "Accent Chairs", "cost_price": "0.00", "description": "asass", "weight_unit": "kg", "product_type": "customizable", "weight_value": "123.00", "dimension_unit": "cm", "configurableAttributes": "[]"}	{"data": {"sku": "test", "uom": "Each", "tags": ["new", "123"], "price": "0.00", "stock": 2, "width": "0.00", "height": "0.00", "length": "2.00", "status": "Inactive", "category": "Accent Chairs", "company_id": "comp-002", "cost_price": "0.00", "created_at": "2026-01-07T08:39:00.175Z", "product_id": "PRD-1767775140175-D2TA", "updated_at": "2026-01-07T09:00:07.650Z", "category_id": null, "description": "asass", "weight_unit": "kg", "product_name": "test", "product_type": "customizable", "weight_value": "123.00", "dimension_unit": "cm"}, "message": "OK", "success": true}	{"status":200,"duration":115}	\N
495	comp-002	USR-03	2026-01-07 12:28:50.743694	/api/tenant/products/products/PRD-1767775140175-D2TA	PRD-1767775140175-D2TA	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"id": "PRD-1767775140175-D2TA", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [{"existingUrl": "http://localhost:5001/uploads/Alpha_Solutions_PLC/products/1767776407599-duck.png"}], "stock": 2, "width": "0.00", "height": "0.00", "length": "2.00", "status": "Inactive", "weight": {"unit": "kg", "value": "123.00"}, "category": "Accent Chairs", "cost_price": "0.00", "dimensions": {"unit": "cm", "width": "0.00", "height": "0.00", "length": "2.00"}, "description": "asass", "weight_unit": "kg", "product_type": "customizable", "weight_value": "123.00", "dimension_unit": "cm", "configurableAttributes": [{"id": "A-1767777565595-EPMWS", "max": 23, "min": 12, "name": "test", "type": "range", "unit": "cm", "description": "asdasd"}]}	{"data": {"sku": "test", "uom": "Each", "tags": ["new", "123"], "price": null, "stock": 2, "width": "0.00", "height": "0.00", "length": "2.00", "status": "Inactive", "category": "Accent Chairs", "company_id": "comp-002", "cost_price": "0.00", "created_at": "2026-01-07T08:39:00.175Z", "product_id": "PRD-1767775140175-D2TA", "updated_at": "2026-01-07T09:28:50.644Z", "category_id": null, "description": "asass", "weight_unit": "kg", "product_name": "test", "product_type": "customizable", "weight_value": "123.00", "dimension_unit": "cm"}, "message": "OK", "success": true}	{"status":200,"duration":1173}	\N
496	comp-002	USR-03	2026-01-07 12:29:28.640936	/api/tenant/products/products/PRD-1767775140175-D2TA	PRD-1767775140175-D2TA	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"id": "PRD-1767775140175-D2TA", "sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "type": "customizable", "media": [], "stock": 2, "width": 12, "height": 14, "length": "2.00", "status": "Inactive", "weight": {"unit": "kg", "value": "123.00"}, "category": "Accent Chairs", "cost_price": "0.00", "dimensions": {"unit": "cm", "width": 12, "height": 14, "length": "2.00"}, "description": "asass", "weight_unit": "kg", "product_type": "customizable", "weight_value": "123.00", "dimension_unit": "cm", "configurableAttributes": [{"id": "A-1767777565595-EPMWS", "max": 23, "min": 12, "name": "test", "type": "range", "unit": "cm", "description": "asdasd"}]}	{"data": {"sku": "test", "uom": "Each", "tags": ["new", "123"], "price": null, "stock": 2, "width": "12.00", "height": "14.00", "length": "2.00", "status": "Inactive", "category": "Accent Chairs", "company_id": "comp-002", "cost_price": "0.00", "created_at": "2026-01-07T08:39:00.175Z", "product_id": "PRD-1767775140175-D2TA", "updated_at": "2026-01-07T09:29:28.610Z", "category_id": null, "description": "asass", "weight_unit": "kg", "product_name": "test", "product_type": "customizable", "weight_value": "123.00", "dimension_unit": "cm"}, "message": "OK", "success": true}	{"status":200,"duration":92}	\N
497	comp-002	USR-03	2026-01-07 12:29:48.644532	/api/tenant/products/products/PRD-1767775140175-D2TA	PRD-1767775140175-D2TA	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"sku": "test", "uom": "Each", "name": "test", "tags": ["new", "123"], "price": "0", "stock": "2", "width": "12.00", "height": "14.00", "length": "2.00", "status": "Inactive", "category": "Accent Chairs", "cost_price": "0.00", "description": "asass", "weight_unit": "kg", "product_type": "customizable", "weight_value": "123.00", "dimension_unit": "cm", "configurableAttributes": "[{\\"id\\":\\"A-1767777565595-EPMWS\\",\\"name\\":\\"test\\",\\"type\\":\\"range\\",\\"description\\":\\"asdasd\\",\\"min\\":12,\\"max\\":23,\\"unit\\":\\"cm\\"}]"}	{"data": {"sku": "test", "uom": "Each", "tags": ["new", "123"], "price": "0.00", "stock": 2, "width": "12.00", "height": "14.00", "length": "2.00", "status": "Inactive", "category": "Accent Chairs", "company_id": "comp-002", "cost_price": "0.00", "created_at": "2026-01-07T08:39:00.175Z", "product_id": "PRD-1767775140175-D2TA", "updated_at": "2026-01-07T09:29:48.638Z", "category_id": null, "description": "asass", "weight_unit": "kg", "product_name": "test", "product_type": "customizable", "weight_value": "123.00", "dimension_unit": "cm"}, "message": "OK", "success": true}	{"status":200,"duration":199}	\N
498	comp-002	USR-03	2026-01-07 12:30:42.476461	/api/tenant/products/products/PRD-1767775140175-D2TA/status	PRD-1767775140175-D2TA	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PATCH	{"status": "Active"}	{"data": {"sku": "test", "uom": "Each", "tags": ["new", "123"], "price": "0.00", "stock": 2, "width": "12.00", "height": "14.00", "length": "2.00", "status": "Active", "category": "Accent Chairs", "company_id": "comp-002", "cost_price": "0.00", "created_at": "2026-01-07T08:39:00.175Z", "product_id": "PRD-1767775140175-D2TA", "updated_at": "2026-01-07T09:30:42.462Z", "category_id": null, "description": "asass", "weight_unit": "kg", "product_name": "test", "product_type": "customizable", "weight_value": "123.00", "dimension_unit": "cm"}, "message": "OK", "success": true}	{"status":200,"duration":77}	\N
499	comp-002	USR-03	2026-01-07 12:31:39.602008	/api/tenant/products/designs	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "test", "description": "tesdasd", "associatedEntity": "PRD-1767775140175-D2TA"}	{"message": "column \\"next_design_number\\" does not exist", "success": false}	{"status":400,"duration":417}	\N
624	comp-002	USR-02	2026-01-08 20:13:22.643351	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"bot_token": "6880109646:AAELsHVuUEYyx77XnGOlDvATki8yiSUXij0", "is_active": true, "owner_chat_id": "6880109646"}	{"data": {"bot_token": "6880109646:AAELsHVuUEYyx77XnGOlDvATki8yiSUXij0", "is_active": true, "company_id": "comp-002", "created_at": "2026-01-08T16:57:40.957Z", "updated_at": "2026-01-08T17:13:22.624Z", "bot_username": null, "owner_chat_id": "6880109646"}, "success": true}	{"status":200,"duration":13}	asd
500	comp-002	USR-03	2026-01-07 12:33:14.059031	/api/tenant/products/designs	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "test", "description": "tesdasd", "associatedEntity": "PRD-1767775140175-D2TA"}	{"data": {"id": "1", "tags": null, "status": "Active", "metadata": null, "design_id": "DSG-1767778394026-PZXA", "image_url": "/uploads/Alpha_Solutions_PLC/products/1767778393986-Untitled.glb", "company_id": "comp-002", "created_at": "2026-01-07T09:33:14.027Z", "created_by": null, "image_urls": ["/uploads/Alpha_Solutions_PLC/products/1767778393986-Untitled.glb"], "updated_at": "2026-01-07T09:33:14.027Z", "description": "tesdasd", "design_name": "test", "reviewer_notes": []}, "message": "Created", "success": true}	{"status":201,"duration":289}	\N
501	comp-002	USR-03	2026-01-07 12:36:46.290611	/api/tenant/products/designs/DSG-1767778394026-PZXA/status	DSG-1767778394026-PZXA	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PATCH	{"status": "Archived"}	{"data": {"id": "1", "tags": null, "status": "Archived", "metadata": null, "design_id": "DSG-1767778394026-PZXA", "image_url": "/uploads/Alpha_Solutions_PLC/products/1767778393986-Untitled.glb", "company_id": "comp-002", "created_at": "2026-01-07T09:33:14.027Z", "created_by": null, "image_urls": ["/uploads/Alpha_Solutions_PLC/products/1767778393986-Untitled.glb"], "updated_at": "2026-01-07T09:36:46.202Z", "description": "tesdasd", "design_name": "test", "reviewer_notes": [{"note": null, "created_at": "2026-01-07T09:36:46.200Z", "reviewer_id": null, "reviewer_name": null}]}, "message": "OK", "success": true}	{"status":200,"duration":232}	\N
502	comp-002	USR-03	2026-01-07 12:36:48.222083	/api/tenant/products/designs/DSG-1767778394026-PZXA/status	DSG-1767778394026-PZXA	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PATCH	{"status": "Active"}	{"data": {"id": "1", "tags": null, "status": "Active", "metadata": null, "design_id": "DSG-1767778394026-PZXA", "image_url": "/uploads/Alpha_Solutions_PLC/products/1767778393986-Untitled.glb", "company_id": "comp-002", "created_at": "2026-01-07T09:33:14.027Z", "created_by": null, "image_urls": ["/uploads/Alpha_Solutions_PLC/products/1767778393986-Untitled.glb"], "updated_at": "2026-01-07T09:36:48.207Z", "description": "tesdasd", "design_name": "test", "reviewer_notes": [{"note": null, "created_at": "2026-01-07T09:36:46.200Z", "reviewer_id": null, "reviewer_name": null}, {"note": null, "created_at": "2026-01-07T09:36:48.206Z", "reviewer_id": null, "reviewer_name": null}]}, "message": "OK", "success": true}	{"status":200,"duration":61}	\N
503	comp-002	USR-03	2026-01-07 12:56:16.138307	/api/tenant/products/designs	DTEMP-1767779732759-2JW8A	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"id": "DTEMP-1767779732759-2JW8A", "name": "yabets", "tags": ["test", "123", "45645"], "type": "Interior Style", "status": "Draft", "version": "1.0", "description": "dsadas", "lastUpdated": "2026-01-07", "associatedEntity": "PRD-1767775140175-D2TA", "applicableProducts": "[]"}	{"data": {"id": "2", "tags": ["test", "123", "45645"], "status": "Draft", "metadata": null, "design_id": "DSG-1767779776061-NT3E", "image_url": "/uploads/Alpha_Solutions_PLC/products/1767779775980-test.glb", "company_id": "comp-002", "created_at": "2026-01-07T09:56:16.061Z", "created_by": null, "image_urls": ["/uploads/Alpha_Solutions_PLC/products/1767779775980-test.glb"], "updated_at": "2026-01-07T09:56:16.061Z", "description": "dsadas", "design_name": "yabets", "reviewer_notes": []}, "message": "Created", "success": true}	{"status":201,"duration":478}	\N
504	comp-002	USR-03	2026-01-07 14:04:23.093352	/api/tenant/products/designs	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "aASF", "tags": ["new", "123"], "type": "Component Design", "status": "Draft", "version": "1.0", "description": "ETD", "lastUpdated": "2026-01-07", "associatedEntity": "PRD-1767775140175-D2TA", "applicableProducts": "[]"}	{"data": {"id": "3", "tags": ["new", "123"], "status": "Draft", "metadata": null, "design_id": "DSG-1767783862955-MAPA", "image_url": "/uploads/Alpha_Solutions_PLC/products/1767783862731-Untitled.glb", "company_id": "comp-002", "created_at": "2026-01-07T11:04:22.955Z", "created_by": null, "image_urls": ["/uploads/Alpha_Solutions_PLC/products/1767783862731-Untitled.glb", "/uploads/Alpha_Solutions_PLC/products/1767783862781-Untitled.skp"], "updated_at": "2026-01-07T11:04:22.955Z", "description": "ETD", "design_name": "aASF", "reviewer_notes": []}, "message": "Created", "success": true}	{"status":201,"duration":757}	\N
505	comp-002	USR-03	2026-01-07 17:18:44.214729	/api/tenant/hr/onboarding/templates/1	1	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	DELETE	\N	{"data": {"message": "Deleted"}, "message": "OK", "success": true}	{"status":200,"duration":609}	\N
506	comp-002	USR-03	2026-01-07 17:48:35.433934	/api/tenant/hr/departments	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "HR", "description": "hireing new hr"}	{"data": {"id": "4", "name": "HR", "company_id": "comp-002", "created_at": "2026-01-07T14:48:34.973Z", "updated_at": "2026-01-07T14:48:34.973Z", "description": "hireing new hr", "department_id": "DEPT-314833"}, "success": true}	{"status":200,"duration":701}	\N
507	comp-002	USR-03	2026-01-07 17:49:06.934246	/api/tenant/hr/departments/DEPT-314833/jobs	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"title": "test1", "description": "sadasd"}	{"data": {"id": "4", "title": "test1", "job_id": "JOB-346701", "salary_to": null, "company_id": "comp-002", "created_at": "2026-01-07T14:49:06.867Z", "updated_at": "2026-01-07T14:49:06.867Z", "description": "sadasd", "salary_from": null, "department_id": "DEPT-314833"}, "success": true}	{"status":200,"duration":238}	\N
508	comp-002	USR-03	2026-01-07 18:05:26.541668	/api/tenant/hr/departments/DEPT-314833/jobs/JOB-346701/levels	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"level_name": "test123", "max_salary": "5000", "min_salary": "2000", "level_order": 123, "promotion_condition": "min sales 2000 birr"}	\N	{"status":500,"duration":476}	\N
509	comp-002	USR-03	2026-01-07 18:05:30.931387	/api/tenant/hr/departments/DEPT-314833/jobs/JOB-346701/levels	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"level_name": "test123", "max_salary": "5000", "min_salary": "2000", "level_order": 123, "promotion_condition": "min sales 2000 birr"}	\N	{"status":500,"duration":16}	\N
625	comp-002	USR-02	2026-01-08 20:13:23.623105	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "6880109646", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Bot blocked by user or kicked from chat.", "success": false}	{"status":400,"duration":166}	asd
510	comp-002	USR-03	2026-01-07 18:07:41.330415	/api/tenant/hr/departments/DEPT-314833/jobs/JOB-346701/levels	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"level_name": "test123", "max_salary": "5000", "min_salary": "2000", "level_order": 123, "promotion_condition": "min sales 2000 birr"}	{"data": {"id": "1", "job_id": "JOB-346701", "level_id": "LVL-461230", "company_id": "comp-002", "created_at": "2026-01-07T15:07:41.232Z", "level_name": "test123", "max_salary": "5000.00", "min_salary": "2000.00", "updated_at": "2026-01-07T15:07:41.232Z", "level_order": 123, "department_id": "DEPT-314833", "promotion_condition": "min sales 2000 birr"}, "success": true}	{"status":200,"duration":97}	\N
511	comp-002	USR-03	2026-01-07 18:08:32.26106	/api/tenant/hr/departments/DEPT-314833/jobs/JOB-346701/levels/LVL-461230	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"level_name": "Junior 3D Desiner", "max_salary": "5000.00", "min_salary": "2000.00", "level_order": 123, "promotion_condition": "min sales 2000 birr"}	{"data": {"id": "1", "job_id": "JOB-346701", "level_id": "LVL-461230", "company_id": "comp-002", "created_at": "2026-01-07T15:07:41.232Z", "level_name": "Junior 3D Desiner", "max_salary": "5000.00", "min_salary": "2000.00", "updated_at": "2026-01-07T15:08:32.156Z", "level_order": 123, "department_id": "DEPT-314833", "promotion_condition": "min sales 2000 birr"}, "success": true}	{"status":200,"duration":329}	\N
512	comp-002	USR-03	2026-01-07 18:08:45.858591	/api/tenant/hr/departments/DEPT-314833/jobs/JOB-346701	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	DELETE	\N	{"removed": true, "success": true}	{"status":200,"duration":331}	\N
513	comp-002	USR-03	2026-01-07 18:09:46.534793	/api/tenant/hr/departments/DEPT-333274/jobs/JOB-522946/levels	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"level_name": "Junior 3D Designer", "max_salary": "10000", "min_salary": "5000", "level_order": 1, "promotion_condition": "test birr"}	{"data": {"id": "2", "job_id": "JOB-522946", "level_id": "LVL-586085", "company_id": "comp-002", "created_at": "2026-01-07T15:09:46.462Z", "level_name": "Junior 3D Designer", "max_salary": "10000.00", "min_salary": "5000.00", "updated_at": "2026-01-07T15:09:46.462Z", "level_order": 1, "department_id": "DEPT-333274", "promotion_condition": "test birr"}, "success": true}	{"status":200,"duration":451}	\N
514	comp-002	USR-03	2026-01-07 18:10:22.972407	/api/tenant/hr/departments/DEPT-333274/jobs/JOB-522946/levels	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"level_name": "Designer", "max_salary": "40000", "min_salary": "50000", "level_order": 2, "promotion_condition": ""}	{"data": {"id": "3", "job_id": "JOB-522946", "level_id": "LVL-622694", "company_id": "comp-002", "created_at": "2026-01-07T15:10:22.903Z", "level_name": "Designer", "max_salary": "40000.00", "min_salary": "50000.00", "updated_at": "2026-01-07T15:10:22.903Z", "level_order": 2, "department_id": "DEPT-333274", "promotion_condition": null}, "success": true}	{"status":200,"duration":280}	\N
515	comp-002	USR-03	2026-01-07 18:10:39.072491	/api/tenant/hr/departments/DEPT-333274/jobs/JOB-522946/levels	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"level_name": "Senior Designer ", "max_salary": "", "min_salary": "", "level_order": 3, "promotion_condition": ""}	{"data": {"id": "4", "job_id": "JOB-522946", "level_id": "LVL-638684", "company_id": "comp-002", "created_at": "2026-01-07T15:10:38.985Z", "level_name": "Senior Designer ", "max_salary": null, "min_salary": null, "updated_at": "2026-01-07T15:10:38.985Z", "level_order": 3, "department_id": "DEPT-333274", "promotion_condition": null}, "success": true}	{"status":200,"duration":377}	\N
516	comp-002	USR-03	2026-01-07 18:10:39.380217	/api/tenant/hr/departments/DEPT-333274/jobs/JOB-522946/levels	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"level_name": "Senior Designer ", "max_salary": "", "min_salary": "", "level_order": 3, "promotion_condition": ""}	\N	{"status":500,"duration":450}	\N
517	comp-002	USR-03	2026-01-07 19:26:06.198063	/api/tenant/hr/employee/EMP-002	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "aisha.demisse@example.com", "gender": "Male", "job_id": "JOB-522946", "status": "active", "address": "Bole Road, Addis Ababa", "interval": "", "bank_name": "cbe", "full_name": "Charlie Chaplin", "hire_date": "2025-12-09T21:00:00.000Z", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "EMP-002", "base_salary": "3000.00", "national_id": "98", "nationality": "Ethiopian", "job_level_id": "LVL-586085", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-11-28T21:00:00.000Z", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "job_level_name": "Junior 3D Designer", "marital_status": "Single", "emergency_contacts": [{"name": "asdsad", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"fsdfsdf\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-12-04T21:00:00.000Z\\"}]"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2026-01-07T16:26:06.134Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-11-27T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": null, "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":202}	\N
518	comp-002	USR-03	2026-01-07 19:29:57.943865	/api/tenant/hr/employee	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"email": "abeltamrat@gmail.com", "gender": "Male", "job_id": "JOB-522946", "status": "active", "address": "merkato", "bank_name": "cbe", "full_name": "Yabets Mebratu", "hire_date": "2026-01-05", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "EMP-001", "base_salary": "2314", "national_id": "", "nationality": "Ethiopian", "job_level_id": "LVL-586085", "phone_number": "+251949234556", "contract_type": "Fixed-term", "date_of_birth": "2026-01-04", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "deputy_manager": "EMP-002", "job_level_name": "Junior 3D Designer", "marital_status": "Widowed", "emergency_contacts": [{"name": "Yabets Mebratu", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "bank_account_number": "10000345729", "skills_certifications": "[{\\"skill_name\\":\\"Winner Mentality\\"},{\\"skill_name\\":\\"loser\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2026-01-05\\"}]"}	\N	{"status":500,"duration":1095}	\N
519	comp-002	USR-03	2026-01-07 19:30:01.903838	/api/tenant/hr/employee	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"email": "abeltamrat@gmail.com", "gender": "Male", "job_id": "JOB-522946", "status": "active", "address": "merkato", "bank_name": "cbe", "full_name": "Yabets Mebratu", "hire_date": "2026-01-05", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "EMP-001", "base_salary": "2314", "national_id": "", "nationality": "Ethiopian", "job_level_id": "LVL-586085", "phone_number": "+251949234556", "contract_type": "Fixed-term", "date_of_birth": "2026-01-04", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "deputy_manager": "EMP-002", "job_level_name": "Junior 3D Designer", "marital_status": "Widowed", "emergency_contacts": [{"name": "Yabets Mebratu", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "bank_account_number": "10000345729", "skills_certifications": "[{\\"skill_name\\":\\"Winner Mentality\\"},{\\"skill_name\\":\\"loser\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2026-01-05\\"}]"}	\N	{"status":500,"duration":38}	\N
520	comp-002	USR-03	2026-01-07 19:30:02.246025	/api/tenant/hr/employee	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"email": "abeltamrat@gmail.com", "gender": "Male", "job_id": "JOB-522946", "status": "active", "address": "merkato", "bank_name": "cbe", "full_name": "Yabets Mebratu", "hire_date": "2026-01-05", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "EMP-001", "base_salary": "2314", "national_id": "", "nationality": "Ethiopian", "job_level_id": "LVL-586085", "phone_number": "+251949234556", "contract_type": "Fixed-term", "date_of_birth": "2026-01-04", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "deputy_manager": "EMP-002", "job_level_name": "Junior 3D Designer", "marital_status": "Widowed", "emergency_contacts": [{"name": "Yabets Mebratu", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "bank_account_number": "10000345729", "skills_certifications": "[{\\"skill_name\\":\\"Winner Mentality\\"},{\\"skill_name\\":\\"loser\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2026-01-05\\"}]"}	\N	{"status":500,"duration":22}	\N
521	comp-002	USR-03	2026-01-07 19:32:20.589727	/api/tenant/hr/employee	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"email": "abeltamrat@gmail.com", "gender": "Male", "job_id": "JOB-522946", "status": "active", "address": "merkato", "bank_name": "cbe", "full_name": "Yabets Mebratu", "hire_date": "2026-01-05", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "EMP-001", "base_salary": "2314", "national_id": "", "nationality": "Ethiopian", "job_level_id": "LVL-586085", "phone_number": "+251949234556", "contract_type": "Fixed-term", "date_of_birth": "2026-01-04", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "deputy_manager": "EMP-002", "job_level_name": "Junior 3D Designer", "marital_status": "Widowed", "emergency_contacts": [{"name": "Yabets Mebratu", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "bank_account_number": "10000345729", "skills_certifications": "[{\\"skill_name\\":\\"Winner Mentality\\"},{\\"skill_name\\":\\"loser\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2026-01-05\\"}]"}	{"data": {"employee_id": "EMP-003", "employment_detail_id": "2"}, "message": "Created", "success": true}	{"status":201,"duration":218}	\N
522	comp-002	USR-03	2026-01-07 19:37:23.806146	/api/tenant/hr/employee/EMP-003	EMP-003	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "abeltamrat@gmail.com", "gender": "Male", "job_id": "JOB-522946", "status": "active", "address": "merkato", "interval": "", "bank_name": "cbe", "full_name": "Yabets Mebratu", "hire_date": "2026-01-04T21:00:00.000Z", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "", "base_salary": "2314.00", "national_id": "123", "nationality": "Ethiopian", "job_level_id": "LVL-586085", "phone_number": "+251949234556", "contract_type": "Permanent", "date_of_birth": "2026-01-03T21:00:00.000Z", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "job_level_name": "Junior 3D Designer", "marital_status": "Widowed", "emergency_contacts": [{"name": "Yabets Mebratu", "phone": "wrqweqwe", "national_id": "", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "10000345729", "skills_certifications": "[{\\"skill_name\\":\\"Winner Mentality\\"},{\\"skill_name\\":\\"loser\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2026-01-04T21:00:00.000Z\\"}]"}	{"data": {"name": "Yabets Mebratu", "email": "abeltamrat@gmail.com", "gender": "Male", "status": "active", "address": "merkato", "company_id": "comp-002", "created_at": "2026-01-07T16:32:20.392Z", "updated_at": "2026-01-07T16:37:23.752Z", "employee_id": "EMP-003", "nationality": "Ethiopian", "phone_number": "+251949234556", "date_of_birth": "2026-01-02T21:00:00.000Z", "marital_status": "Widowed", "profile_photo_url": null, "national_id_number": "123", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":123}	\N
523	comp-002	USR-03	2026-01-07 19:41:03.273909	/api/tenant/hr/employee/EMP-003/status	EMP-003	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PATCH	{"status": "inactive"}	{"data": {"name": "Yabets Mebratu", "email": "abeltamrat@gmail.com", "gender": "Male", "status": "inactive", "address": "merkato", "company_id": "comp-002", "created_at": "2026-01-07T16:32:20.392Z", "updated_at": "2026-01-07T16:41:03.236Z", "employee_id": "EMP-003", "nationality": "Ethiopian", "phone_number": "+251949234556", "date_of_birth": "2026-01-02T21:00:00.000Z", "marital_status": "Widowed", "profile_photo_url": null, "national_id_number": "123", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":287}	\N
524	comp-002	USR-03	2026-01-07 19:41:07.46363	/api/tenant/hr/employee/EMP-003/status	EMP-003	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PATCH	{"status": "active"}	{"data": {"name": "Yabets Mebratu", "email": "abeltamrat@gmail.com", "gender": "Male", "status": "active", "address": "merkato", "company_id": "comp-002", "created_at": "2026-01-07T16:32:20.392Z", "updated_at": "2026-01-07T16:41:07.448Z", "employee_id": "EMP-003", "nationality": "Ethiopian", "phone_number": "+251949234556", "date_of_birth": "2026-01-02T21:00:00.000Z", "marital_status": "Widowed", "profile_photo_url": null, "national_id_number": "123", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":17}	\N
626	comp-002	USR-02	2026-01-08 20:13:39.882625	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "6880109646", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Bot blocked by user or kicked from chat.", "success": false}	{"status":400,"duration":321}	asd
525	comp-002	USR-03	2026-01-07 19:41:16.252618	/api/tenant/hr/employee/EMP-003	EMP-003	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "abeltamrat@gmail.com", "gender": "Male", "job_id": "JOB-522946", "status": "active", "address": "merkato", "interval": "", "bank_name": "cbe", "full_name": "Yabets Mebratu", "hire_date": "2026-01-03T21:00:00.000Z", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "", "base_salary": "2314.00", "national_id": "123", "nationality": "Ethiopian", "job_level_id": "LVL-586085", "phone_number": "+251949234556", "contract_type": "Permanent", "date_of_birth": "2026-01-02T21:00:00.000Z", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "job_level_name": "Junior 3D Designer", "marital_status": "Widowed", "emergency_contacts": [{"name": "Yabets Mebratu", "phone": "wrqweqwe", "national_id": "", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "10000345729", "skills_certifications": "[{\\"skill_name\\":\\"Winner Mentality\\"},{\\"skill_name\\":\\"loser\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2026-01-03T21:00:00.000Z\\"}]"}	{"data": {"name": "Yabets Mebratu", "email": "abeltamrat@gmail.com", "gender": "Male", "status": "active", "address": "merkato", "company_id": "comp-002", "created_at": "2026-01-07T16:32:20.392Z", "updated_at": "2026-01-07T16:41:16.242Z", "employee_id": "EMP-003", "nationality": "Ethiopian", "phone_number": "+251949234556", "date_of_birth": "2026-01-01T21:00:00.000Z", "marital_status": "Widowed", "profile_photo_url": null, "national_id_number": "123", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":14}	\N
526	comp-002	USR-03	2026-01-07 19:44:18.934432	/api/tenant/hr/employee/EMP-003/promote	EMP-003	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"message": "Employee promoted from Junior 3D Designer to Designer", "success": true, "newLevel": {"level_id": "LVL-622694", "level_name": "Designer", "max_salary": "40000.00", "min_salary": "50000.00", "level_order": 2}, "previousLevel": {"level_id": "LVL-586085", "level_name": "Junior 3D Designer", "level_order": 1}, "employmentDetail": {"id": "3", "job_id": "JOB-522946", "bank_name": "cbe", "hire_date": "2026-01-02T21:00:00.000Z", "job_title": "3D designer", "company_id": "comp-002", "created_at": "2026-01-07T16:44:18.784Z", "department": "test", "reports_to": null, "updated_at": null, "base_salary": "2314.00", "employee_id": "EMP-003", "job_level_id": "LVL-622694", "contract_type": "Permanent", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "deputy_manager": null, "effective_from": "2026-01-06T21:00:00.000Z", "job_level_name": "Designer", "bank_account_number": "10000345729"}}, "message": "OK", "success": true}	{"status":200,"duration":287}	\N
527	comp-002	USR-03	2026-01-07 19:44:28.553179	/api/tenant/hr/employee/EMP-003/promote	EMP-003	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"message": "Employee promoted from Designer to Senior Designer ", "success": true, "newLevel": {"level_id": "LVL-638684", "level_name": "Senior Designer ", "max_salary": null, "min_salary": null, "level_order": 3}, "previousLevel": {"level_id": "LVL-622694", "level_name": "Designer", "level_order": 2}, "employmentDetail": {"id": "4", "job_id": "JOB-522946", "bank_name": "cbe", "hire_date": "2026-01-02T21:00:00.000Z", "job_title": "3D designer", "company_id": "comp-002", "created_at": "2026-01-07T16:44:28.524Z", "department": "test", "reports_to": null, "updated_at": null, "base_salary": "2314.00", "employee_id": "EMP-003", "job_level_id": "LVL-638684", "contract_type": "Permanent", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "deputy_manager": null, "effective_from": "2026-01-06T21:00:00.000Z", "job_level_name": "Senior Designer ", "bank_account_number": "10000345729"}}, "message": "OK", "success": true}	{"status":200,"duration":32}	\N
528	comp-002	USR-03	2026-01-07 19:44:34.390013	/api/tenant/hr/employee/EMP-003/promote	EMP-003	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"message": "Employee is already at the highest level (Senior Designer ). No further promotion available.", "success": false}	{"status":400,"duration":122}	\N
529	comp-002	USR-03	2026-01-07 19:46:49.438032	/api/tenant/hr/employee/EMP-003/promote	EMP-003	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"message": "Employee is already at the highest level (Senior Designer ). No further promotion available.", "success": false}	{"status":400,"duration":13}	\N
530	comp-002	USR-03	2026-01-07 19:48:15.076095	/api/tenant/hr/employee/EMP-002	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "aisha.demisse@example.com", "gender": "Male", "job_id": "JOB-522946", "status": "active", "address": "Bole Road, Addis Ababa", "interval": "", "bank_name": "cbe", "full_name": "Charlie Chaplin", "hire_date": "2025-12-08T21:00:00.000Z", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "EMP-002", "base_salary": "3000.00", "national_id": "98", "nationality": "Ethiopian", "job_level_id": "LVL-586085", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-11-27T21:00:00.000Z", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "job_level_name": "Junior 3D Designer", "marital_status": "Single", "emergency_contacts": [{"name": "asdsad", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"fsdfsdf\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-12-03T21:00:00.000Z\\"}]"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2026-01-07T16:48:14.931Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-11-26T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": null, "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":155}	\N
546	comp-002	USR-03	2026-01-07 21:16:11.978551	/api/tenant/crm/reports/montecarlo	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "chaosIntensity": 0.81, "simulationCount": 2000}	{"params": {"days": 32, "endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "simulations": 2000, "chaosIntensity": 0.81, "simulationCount": 2000}, "summary": {"bestCase": 0, "worstCase": 0, "volatilityIndex": 0, "expectedRevenueRange": {"low": 0, "high": 0}, "probabilityOfHittingTarget": null}, "aggregated": {"p5": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], "max": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], "min": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], "p95": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], "mean": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]}}	{"status":200,"duration":870}	\N
531	comp-002	USR-03	2026-01-07 19:48:40.84728	/api/tenant/hr/employee/EMP-002	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "aisha.demisse@example.com", "gender": "Male", "job_id": "JOB-522946", "status": "active", "address": "Bole Road, Addis Ababa", "interval": "", "bank_name": "cbe", "full_name": "Charlie Chaplin", "hire_date": "2025-12-07T21:00:00.000Z", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "EMP-002", "base_salary": "3000.00", "national_id": "98", "nationality": "Ethiopian", "job_level_id": "LVL-622694", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-11-26T21:00:00.000Z", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "job_level_name": "Designer", "marital_status": "Single", "emergency_contacts": [{"name": "asdsad", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"fsdfsdf\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-12-02T21:00:00.000Z\\"}]"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2026-01-07T16:48:40.835Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-11-25T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": null, "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":15}	\N
532	comp-002	USR-03	2026-01-07 19:48:51.796997	/api/tenant/hr/employee/EMP-003	EMP-003	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "abeltamrat@gmail.com", "gender": "Male", "job_id": "JOB-522946", "status": "active", "address": "merkato", "interval": "", "bank_name": "cbe", "full_name": "Yabets Mebratu", "hire_date": "2026-01-02T21:00:00.000Z", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "", "base_salary": "2314.00", "national_id": "123", "nationality": "Ethiopian", "job_level_id": "LVL-586085", "phone_number": "+251949234556", "contract_type": "Permanent", "date_of_birth": "2026-01-01T21:00:00.000Z", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "job_level_name": "Junior 3D Designer", "marital_status": "Widowed", "emergency_contacts": [{"name": "Yabets Mebratu", "phone": "wrqweqwe", "national_id": "", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "10000345729", "skills_certifications": "[{\\"skill_name\\":\\"Winner Mentality\\"},{\\"skill_name\\":\\"loser\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2026-01-02T21:00:00.000Z\\"}]"}	{"data": {"name": "Yabets Mebratu", "email": "abeltamrat@gmail.com", "gender": "Male", "status": "active", "address": "merkato", "company_id": "comp-002", "created_at": "2026-01-07T16:32:20.392Z", "updated_at": "2026-01-07T16:48:51.768Z", "employee_id": "EMP-003", "nationality": "Ethiopian", "phone_number": "+251949234556", "date_of_birth": "2025-12-31T21:00:00.000Z", "marital_status": "Widowed", "profile_photo_url": null, "national_id_number": "123", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":36}	\N
533	comp-002	USR-03	2026-01-07 19:50:04.271307	/api/tenant/hr/employee/EMP-003/promote	EMP-003	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"message": "Employee is already at the highest level (Senior Designer ). No further promotion available.", "success": false}	{"status":400,"duration":40}	\N
534	comp-002	USR-03	2026-01-07 19:50:54.187728	/api/tenant/hr/employee/EMP-002	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "aisha.demisse@example.com", "gender": "Male", "job_id": "JOB-522946", "status": "active", "address": "Bole Road, Addis Ababa", "interval": "", "bank_name": "cbe", "full_name": "Charlie Chaplin", "hire_date": "2025-12-06T21:00:00.000Z", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "EMP-002", "base_salary": "3000.00", "national_id": "98", "nationality": "Ethiopian", "job_level_id": "LVL-586085", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-11-25T21:00:00.000Z", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "job_level_name": "Junior 3D Designer", "marital_status": "Single", "emergency_contacts": [{"name": "asdsad", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"fsdfsdf\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-12-01T21:00:00.000Z\\"}]"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2026-01-07T16:50:54.167Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-11-24T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": null, "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":41}	\N
535	comp-002	USR-03	2026-01-07 19:53:19.664053	/api/tenant/hr/employee/EMP-003	EMP-003	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "abeltamrat@gmail.com", "gender": "Male", "job_id": "JOB-522946", "status": "active", "address": "merkato", "interval": "", "bank_name": "cbe", "full_name": "Yabets Mebratu", "hire_date": "2026-01-01T21:00:00.000Z", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "", "base_salary": "2314.00", "national_id": "123", "nationality": "Ethiopian", "job_level_id": "LVL-638684", "phone_number": "+251949234556", "contract_type": "Permanent", "date_of_birth": "2025-12-31T21:00:00.000Z", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "job_level_name": "Senior Designer ", "marital_status": "Single", "emergency_contacts": [{"name": "Yabets Mebratu", "phone": "wrqweqwe", "national_id": "", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "10000345729", "skills_certifications": "[{\\"skill_name\\":\\"Winner Mentality\\"},{\\"skill_name\\":\\"loser\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2026-01-01T21:00:00.000Z\\"}]"}	{"data": {"name": "Yabets Mebratu", "email": "abeltamrat@gmail.com", "gender": "Male", "status": "active", "address": "merkato", "company_id": "comp-002", "created_at": "2026-01-07T16:32:20.392Z", "updated_at": "2026-01-07T16:53:19.560Z", "employee_id": "EMP-003", "nationality": "Ethiopian", "phone_number": "+251949234556", "date_of_birth": "2025-12-30T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": null, "national_id_number": "123", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":109}	\N
537	comp-002	USR-03	2026-01-07 20:03:37.570785	/api/tenant/inventory/fixed-assets	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"notes": "asfasdasffsdf", "status": "In Use", "category": "Vehicles", "location": "la", "asset_name": "test", "assigned_to": "Yabets Mebratu", "current_value": 123123, "serial_number": "sn-23-df-34", "acquisition_date": "2026-01-08", "acquisition_value": 232134, "useful_life_years": 12, "depreciation_method": "Straight-line"}	{"data": {"notes": "asfasdasffsdf", "status": "In Use", "asset_id": "ASSET-001", "category": "Vehicles", "location": "la", "asset_name": "test", "company_id": "comp-002", "created_at": "2026-01-07T17:03:37.504Z", "assigned_to": "Yabets Mebratu", "current_value": "123123.00", "serial_number": "sn-23-df-34", "acquisition_date": "2026-01-07T21:00:00.000Z", "acquisition_value": "232134.00", "useful_life_years": 12, "depreciation_method": "Straight-line"}, "message": "OK", "success": true}	{"status":200,"duration":185}	\N
538	comp-002	USR-03	2026-01-07 20:07:38.993849	/api/tenant/inventory/maintenance	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"cost": 500, "date": "2026-01-05", "type": "Corrective", "notes": "asdasd", "relatedId": "ASSET-001", "description": "asasd", "performedBy": "Yabets", "relatedType": "fixed_asset"}	{"id": "1", "cost": "500.00", "notes": "asdasd", "company_id": "comp-002", "created_at": "2026-01-07T17:07:38.980Z", "related_id": "ASSET-001", "updated_at": null, "description": "asasd", "performed_by": "Yabets", "related_type": "fixed_asset", "maintenance_date": "2026-01-04T21:00:00.000Z", "maintenance_type": "Corrective"}	{"status":201,"duration":171}	\N
539	comp-002	USR-03	2026-01-07 20:11:12.079038	/api/tenant/hr/employee/EMP-002/promote	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"data": {"message": "Employee promoted from Junior 3D Designer to Designer", "success": true, "newLevel": {"level_id": "LVL-622694", "level_name": "Designer", "max_salary": "40000.00", "min_salary": "50000.00", "level_order": 2}, "previousLevel": {"level_id": "LVL-586085", "level_name": "Junior 3D Designer", "level_order": 1}, "employmentDetail": {"id": "5", "job_id": "JOB-522946", "bank_name": "cbe", "hire_date": "2025-12-05T21:00:00.000Z", "job_title": "3D designer", "company_id": "comp-002", "created_at": "2026-01-07T17:11:12.038Z", "department": "test", "reports_to": "EMP-002", "updated_at": null, "base_salary": "3000.00", "employee_id": "EMP-002", "job_level_id": "LVL-622694", "contract_type": "Permanent", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "deputy_manager": null, "effective_from": "2026-01-06T21:00:00.000Z", "job_level_name": "Designer", "bank_account_number": "1000234567"}}, "message": "OK", "success": true}	{"status":200,"duration":43}	\N
540	comp-002	USR-03	2026-01-07 20:11:34.133716	/api/tenant/hr/employee/EMP-003/promote	EMP-003	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"message": "Employee is already at the highest level (Senior Designer ). No further promotion available.", "success": false}	{"status":400,"duration":21}	\N
541	comp-002	USR-03	2026-01-07 20:16:03.270518	/api/tenant/crm/leads	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "Yabets Mebratu", "email": "abeltamrat@gmail.com", "status": "New", "address": "merkato", "priority": "Medium", "lead_type": "Individual", "assigned_to": "Liya - Designer", "lead_source": "Website", "referred_by": "sdfsdf", "primary_phone": "+251949134450", "service_requested": "Office Fit-Out"}	{"message": "A lead with phone number +251949134450 already exists.", "success": false}	{"status":400,"duration":148}	\N
542	comp-002	USR-03	2026-01-07 20:16:19.174256	/api/tenant/crm/leads	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "Yabets Mebratu", "email": "abeltamrat@gmail.com", "status": "New", "address": "merkato", "priority": "Medium", "lead_type": "Individual", "assigned_to": "Liya - Designer", "lead_source": "Website", "referred_by": "sdfsdf", "primary_phone": "+251949134450", "service_requested": "Office Fit-Out"}	{"message": "A lead with phone number +251949134450 already exists.", "success": false}	{"status":400,"duration":21}	\N
543	comp-002	USR-03	2026-01-07 20:43:39.879542	/api/tenant/crm/reports/montecarlo	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "chaosIntensity": 0.5, "simulationCount": 2011}	{"params": {"days": 32, "endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "simulations": 2011, "chaosIntensity": 0.5, "simulationCount": 2011}, "summary": {"bestCase": 0, "worstCase": 0, "volatilityIndex": 0, "expectedRevenueRange": {"low": 0, "high": 0}, "probabilityOfHittingTarget": null}, "aggregated": {"p5": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], "max": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], "min": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], "p95": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], "mean": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]}}	{"status":200,"duration":2982}	\N
544	comp-002	USR-03	2026-01-07 21:08:33.411314	/api/tenant/crm/orders	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"status": "Confirmed", "deposit": "", "lead_id": "LEAD-01", "quote_id": "QUO-001", "createdAt": "2026-01-07T18:08:32.648Z", "orderDate": "2026-01-07", "orderItems": [{"name": "qweas", "quantity": 1, "unit_price": 12}], "assigned_to": "", "attachments": [], "totalAmount": 12, "deliveryDate": "2026-01-20", "projectManager": "", "deliveryAddress": "Meskel Flower, Addis Ababa", "specialInstructions": "asd"}	{"data": {"id": "2", "items": [{"id": "2", "order_id": "ORD-002", "quantity": 1, "quote_id": "QUO-001", "company_id": "comp-002", "created_at": "2026-01-07T18:08:33.141Z", "unit_price": "12.00", "updated_at": "2026-01-07T18:08:33.141Z", "description": null, "product_name": "qweas"}], "notes": "asd", "status": "Confirmed", "lead_id": "LEAD-01", "order_id": "ORD-002", "quote_id": "QUO-001", "company_id": "comp-002", "created_at": "2026-01-07T18:08:33.141Z", "order_date": "2026-01-06T21:00:00.000Z", "updated_at": "2026-01-07T18:08:33.141Z", "total_amount": "12.00", "delivery_date": "2026-01-19T21:00:00.000Z", "delivery_address": "Meskel Flower, Addis Ababa"}, "message": "Created", "success": true}	{"status":201,"duration":698}	\N
545	comp-002	USR-03	2026-01-07 21:08:39.973016	/api/tenant/crm/orders/ORD-001	ORD-001	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	DELETE	\N	{"data": {"deleted": true}, "message": "OK", "success": true}	{"status":200,"duration":212}	\N
547	comp-002	USR-03	2026-01-07 23:42:02.677341	/api/tenant/crm/reports/montecarlo	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "chaosIntensity": 0.5, "simulationCount": 2000}	{"meta": {"totalRuns": 2000, "dataBaseline": 1000, "historicalCount": 90}, "params": {"days": 32, "endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "simulations": 2000, "chaosIntensity": 0.5, "simulationCount": 2000}, "summary": {"bestCase": 1819.3061488857447, "worstCase": 301.44968965561907, "volatilityIndex": 0.17556949092313165, "expectedRevenueRange": {"low": 739.7386750557224, "high": 1350.5072505256562}, "probabilityOfHittingTarget": null}, "aggregated": {"p5": [720.3034953396314, 742.5867902319816, 640.9053300073248, 797.3122111318053, 680.4547040585858, 717.943287038117, 813.6301411045442, 733.2486072193093, 708.4101110724858, 738.7957651012186, 730.6984750029372, 681.3323159648717, 803.7005189673553, 704.4389184008088, 735.8554976580683, 765.493780169048, 696.8163718811325, 741.9843818118424, 715.6208491494161, 730.170331908861, 813.1424293437825, 724.2135152117498, 759.5748297878629, 814.074195250073, 737.5823241604106, 769.7793707310392, 843.1900306254205, 707.5086754043748, 777.7065060157961, 721.1756798872784, 742.2476632066699, 739.7386750557224], "max": [1581.5086622158524, 1555.0517612340432, 1641.130693762058, 1472.7097720352442, 1633.5653892884611, 1736.512387004236, 1398.8216216336264, 1723.5435937842303, 1683.33591331045, 1629.8089349763288, 1642.984743193783, 1750.0022801673974, 1605.5372720131597, 1773.0326902282727, 1632.4817587648267, 1667.349409862687, 1660.260632135679, 1629.716923575962, 1742.790659310886, 1753.7635072201188, 1584.4128705919281, 1652.8051435733664, 1721.441959515911, 1673.4751718393097, 1804.218122392062, 1766.6035253266894, 1471.0790170813355, 1793.7738197530775, 1692.5305238303004, 1799.8077184452573, 1723.8671990215148, 1819.3061488857447], "min": [373.2270203156396, 200.02915475478198, 80.23739276328877, 557.9739305854581, 295.0566276379802, 404.95703862521736, 573.3029344043924, 366.0550386866262, 389.4196784603545, 395.7241580798292, 426.27994076184166, 224.88065469769572, 574.5082776000502, 371.465554751313, 334.41713550341365, 440.9693795647296, 388.088842314688, 339.2765577512887, 312.36505101443674, 279.50081376165144, 534.1594574637634, 402.5795259699652, 241.49519733640238, 483.033594891304, 225.54284768745026, 387.36428506821926, 659.654989066747, 377.9417758931787, 332.7610170055535, 402.7356982027377, 371.5039867620002, 301.44968965561907], "p95": [1281.9630633448176, 1258.8507643467892, 1332.60057188122, 1215.4895080472036, 1324.1227347468268, 1305.0819446079176, 1198.5218744442368, 1316.9561851852327, 1312.0800158718357, 1277.054212933023, 1290.2603888705478, 1355.3385294548787, 1255.5117473973262, 1331.976990204632, 1313.9437335774146, 1287.5782790753822, 1369.3400131773992, 1313.9849504590757, 1349.5276993256268, 1325.838794133468, 1252.17941440673, 1342.5680794416696, 1321.202935513702, 1256.0178622233686, 1357.4830342271148, 1348.3365196756288, 1260.489799831357, 1394.8811620977888, 1330.3640402110966, 1361.1724932635782, 1356.477407526925, 1350.5072505256562], "mean": [1000.6435411214974, 1003.0985322270685, 992.535887118417, 1003.9094825953816, 1004.6126534248124, 1009.9316859443405, 1008.2229175297997, 1018.1117970982928, 1016.941446028207, 1012.1101121585604, 1017.0437141980431, 1013.2967856515187, 1023.8858552365308, 1023.8319437525608, 1015.286885673119, 1023.5510127729578, 1021.5851865457812, 1025.0419459798804, 1027.915377465031, 1025.2201856964316, 1033.7520406206309, 1032.9816994279365, 1035.5502113458992, 1034.7661439146837, 1047.4266165988688, 1047.3658938006843, 1046.4718007422236, 1050.7676116674907, 1050.3761746159848, 1044.6472622731142, 1051.1210744918878, 1048.1741317814683]}}	{"status":200,"duration":2697}	\N
553	comp-002	USR-03	2026-01-07 23:47:30.234713	/api/tenant/crm/orders/ORD-002	ORD-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"status": "Confirmed", "deposit": "", "lead_id": "LEAD-01", "quote_id": "QUO-001", "createdAt": "2026-01-07T20:47:29.425Z", "orderDate": "2026-01-06", "orderItems": [{"name": "qweas", "quantity": "12", "unit_price": "1000"}], "assigned_to": "", "attachments": [], "totalAmount": 12000, "deliveryDate": "2026-01-19", "projectManager": "", "deliveryAddress": "Meskel Flower, Addis Ababa", "specialInstructions": "asd"}	{"data": {"id": "2", "items": [{"id": "3", "order_id": "ORD-002", "quantity": 12, "quote_id": "QUO-001", "company_id": "comp-002", "created_at": "2026-01-07T20:47:30.156Z", "unit_price": "1000.00", "updated_at": "2026-01-07T20:47:30.156Z", "description": null, "product_name": "qweas"}], "notes": "asd", "status": "Confirmed", "lead_id": "LEAD-01", "order_id": "ORD-002", "quote_id": "QUO-001", "company_id": "comp-002", "created_at": "2026-01-07T18:08:33.141Z", "order_date": "2026-01-06T21:00:00.000Z", "updated_at": "2026-01-07T20:47:30.156Z", "total_amount": "12000.00", "delivery_date": "2026-01-18T21:00:00.000Z", "delivery_address": "Meskel Flower, Addis Ababa"}, "message": "OK", "success": true}	{"status":200,"duration":463}	\N
554	comp-002	USR-03	2026-01-07 23:47:54.461251	/api/tenant/crm/reports/montecarlo	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "chaosIntensity": 0, "simulationCount": 10000}	{"meta": {"totalRuns": 10000, "dataBaseline": 1000, "historicalCount": 90}, "params": {"days": 32, "endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "simulations": 10000, "chaosIntensity": 0, "simulationCount": 10000}, "summary": {"bestCase": 1631.8639812209572, "worstCase": 326.98037072292766, "volatilityIndex": 0.15194861762697218, "expectedRevenueRange": {"low": 788.5756026895115, "high": 1306.2136387045205}, "probabilityOfHittingTarget": null}, "aggregated": {"p5": [757.451624810194, 754.4308132156478, 751.9030228047696, 758.4783561491197, 756.1809963622559, 760.135311425283, 766.281562490739, 764.8114427856999, 757.9918585054332, 766.5344315117337, 768.9292786698962, 769.8260890952381, 764.1293062665111, 768.8248684726233, 772.3183889459481, 765.8722643833089, 779.841882288827, 776.0075790995885, 773.5647929804655, 775.320199398239, 775.7173384454587, 779.2220946905499, 784.9538202750174, 776.8184425171872, 783.6161369221186, 784.4378696644662, 781.9820732506581, 784.6892068375076, 788.070073785667, 787.8721821115304, 790.8512432334895, 788.5756026895115], "max": [1649.709531223917, 1620.1224508633893, 1529.6628417273002, 1558.787127271929, 1653.2923520526524, 1521.5042463459263, 1644.8833560296935, 1617.6857287094442, 1572.447463923123, 1578.8347471246284, 1642.8916098952266, 1552.0446983924376, 1544.045674138604, 1576.486025826928, 1582.3338103598087, 1560.863565137609, 1594.7359113171474, 1604.469384463586, 1688.043540449547, 1580.0306174068546, 1611.0012205479238, 1698.751962238106, 1827.9318363263098, 1642.8968154433098, 1637.5030754789675, 1606.952730598433, 1662.636709686475, 1584.9786831092238, 1608.6302728336111, 1648.7952412858772, 1579.5778663324618, 1631.8639812209572], "min": [490.899842811328, 471.045356105746, 346.37045704420245, 394.45663678460926, 317.2626640530432, 392.699182538229, 353.9495373836336, 422.2148035504199, 446.122444611627, 464.001805741436, 459.2323314749152, 421.5490418833118, 349.2585816583588, 424.5950433453037, 505.8929753301222, 393.4834605134869, 517.0426431018057, 389.9958765015083, 432.67843763622443, 311.00352674603414, 442.4724968080593, 445.6039413936503, 473.88301444259423, 417.53896786431835, 359.35947961663203, 425.0173040850491, 469.1012783571681, 492.6186350366777, 475.09692368472463, 427.0113192907205, 405.1688727217902, 326.98037072292766], "p95": [1236.9225378749422, 1248.1181255013776, 1252.3683241397146, 1249.5739606593806, 1249.439616065819, 1257.0242020695857, 1261.4970790409352, 1265.0686395492446, 1263.8427188724795, 1269.5747822439903, 1265.7095839087885, 1260.9264087342792, 1269.1227829644902, 1270.754830936651, 1277.7922373517586, 1283.8969356601574, 1276.6210344391911, 1277.8264755155901, 1280.1898949115284, 1284.322434633123, 1282.7296172774281, 1289.2724670644554, 1290.917777072791, 1292.7271004984386, 1292.8986568999537, 1298.7226686393105, 1299.830220737749, 1297.9668245928885, 1303.7450491504715, 1300.6011009396948, 1305.650597730484, 1306.2136387045205], "mean": [999.7523693150487, 1000.8789644031226, 1002.8019853746481, 1005.4629667964668, 1005.0675510064515, 1008.6286968975879, 1011.2610995074463, 1011.5303880307421, 1013.0887898366017, 1016.4601091757374, 1015.9429698105549, 1016.4221213034253, 1018.8718876013941, 1021.5685073431831, 1023.5060708108936, 1025.0298369594937, 1028.7087360902765, 1026.9778331512678, 1027.9766338844686, 1030.9521465399496, 1030.896749413626, 1034.0330335364374, 1037.3496324378782, 1035.5496997962694, 1037.5370987664362, 1041.9241886051489, 1041.7554245404547, 1041.4888890963011, 1043.4901412584775, 1044.2210586776448, 1047.6047068691116, 1049.1984898955545]}}	{"status":200,"duration":4164}	\N
555	comp-002	USR-03	2026-01-07 23:48:12.429481	/api/tenant/crm/reports/montecarlo	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "chaosIntensity": 0.69, "simulationCount": 10000}	{"meta": {"totalRuns": 10000, "dataBaseline": 1000, "historicalCount": 90}, "params": {"days": 32, "endDate": "2026-02-07", "companyId": "comp-002", "startDate": "2026-01-07", "simulations": 10000, "chaosIntensity": 0.69, "simulationCount": 10000}, "summary": {"bestCase": 2127.4779049253884, "worstCase": 74.9114999312726, "volatilityIndex": 0.19277733641428094, "expectedRevenueRange": {"low": 723.2263786571006, "high": 1386.7100991654254}, "probabilityOfHittingTarget": null}, "aggregated": {"p5": [668.5707691529562, 730.5741012429736, 737.7844354052553, 665.9135771157445, 687.3143545687274, 711.3597317712985, 706.5523151527748, 687.1066743613384, 690.4896615365852, 727.2528141217798, 684.177055359555, 707.9022322691744, 721.4423046746748, 695.9598946067891, 760.4884455219528, 674.5366295576691, 775.8108377403678, 681.1470059149037, 757.3974558233618, 750.8644726602018, 691.1834345961281, 713.0131385151916, 737.798546155736, 685.4995062034959, 781.4176848369378, 753.6835367705921, 718.4939653885435, 745.3179117464723, 694.0220827223638, 772.9855281316476, 735.7774273961073, 723.2263786571006], "max": [1858.2197543013795, 1916.6685867541612, 1989.236933434563, 1766.2037971475393, 2001.2984988746734, 1753.0544757291414, 1891.0087937837393, 1794.4890505672884, 2011.5683476724907, 1849.309736674328, 1924.5086247805013, 1872.8183756008586, 2063.4193300424126, 1928.4738637232922, 1843.3530091652638, 1828.4404356285086, 1872.7849831578487, 1923.618276111471, 1878.5671747544989, 1741.8451796743175, 1894.7765194117126, 1895.109167602482, 1879.863539982077, 1992.8753985610738, 1870.7301231907916, 1977.454765982065, 1957.9149481834374, 2063.180309397981, 1894.3882091733658, 1854.6713480948279, 1765.2178518381393, 2127.4779049253884], "min": [0, 78.99183974761297, 306.16765153734116, 225.87534506534837, 121.13552713248794, 18.565562228443127, 199.78646434541372, 201.27620643162652, 144.63685077578293, 191.51685218859734, 180.7250543346089, 243.34219671916992, 238.49262791263163, 245.01302231632508, 234.30308881922952, 184.7720051721128, 131.94838566595217, 133.2872474437786, 150.35696519377984, 205.8081808167833, 143.62055854047048, 118.36543230541122, 277.4818842354033, 56.78037415654069, 188.62735627094958, 83.05598682994389, 83.14895589164018, 75.40111179426162, 175.1928381765839, 227.09751735790064, 84.85603273983202, 74.9114999312726], "p95": [1325.238719244333, 1267.6158422222022, 1269.062905506542, 1337.0395102789714, 1310.5834684081046, 1303.8627047611974, 1307.4453199911109, 1333.3999462494173, 1332.1332323919944, 1301.185080637127, 1339.4862147239744, 1343.9480955710535, 1317.7584087703808, 1348.5358002795697, 1292.3901336449949, 1357.9237881043116, 1282.4709009163385, 1378.645354653856, 1308.8428253957727, 1315.3594491156286, 1363.907355934336, 1357.2921833565802, 1333.4464142137952, 1385.4604461819342, 1286.6233036474046, 1346.9218735629556, 1353.8429128679436, 1352.463370731173, 1386.1452400837916, 1334.8736360981165, 1357.772422031318, 1386.7100991654254], "mean": [995.9995468595946, 1001.4345085601764, 1003.7436165212795, 1005.8653959770575, 1003.3396892352654, 1008.7735607233429, 1009.2395437162377, 1009.1099155634837, 1010.0027648882744, 1013.9488160218483, 1013.4904508869013, 1018.8913701707477, 1019.5955832552906, 1019.8492642273814, 1022.5465918576531, 1022.0497093698253, 1028.5782896784594, 1031.053244568627, 1030.6242917400737, 1030.9896455952107, 1031.3203886036658, 1035.8011815140437, 1034.7734480073061, 1032.9602096849271, 1036.8012647057944, 1043.7778728407702, 1037.2330447204502, 1041.4435418071134, 1045.1266467656344, 1048.4183135865726, 1049.1249993915972, 1050.8765641837356]}}	{"status":200,"duration":4647}	\N
556	comp-002	USR-03	2026-01-07 23:51:50.772231	/api/tenant/inventory/categories/uoms	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "meter"}	{"name": "meter", "uom_id": "uom-002", "company_id": "comp-002"}	{"status":201,"duration":635}	\N
557	comp-002	USR-03	2026-01-07 23:52:27.84988	/api/tenant/inventory/categories	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "Yess"}	{"name": "Yess", "company_id": "comp-002", "category_id": "cat-002"}	{"status":201,"duration":203}	\N
558	comp-002	USR-03	2026-01-07 23:56:05.742543	/api/tenant/inventory/tools-machinery	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"cost": "1232", "name": "Yabets Mebratu", "type": "Hand Tool/Power Tool", "notes": "adsadas", "status": "Under Maintenance", "location": "1", "assigned_to": "EMP-003", "manufacturer": "asdsda", "model_number": "asdas", "purchase_date": "2025-11-17", "serial_number": "zczxzxc", "last_maintenance_date": "2026-01-05", "next_maintenance_date": "2026-01-22"}	{"id": 1, "cost": "1232.00", "name": "Yabets Mebratu", "type": "Hand Tool/Power Tool", "notes": "adsadas", "status": "Under Maintenance", "asset_id": "tool-001", "location": "1", "image_url": "/uploads/Alpha_Solutions_PLC/tools/1767819365502-ChatGPT Image Dec 10, 2025, 01_15_52 AM.png", "company_id": "comp-002", "created_at": "2026-01-07T20:56:05.616Z", "updated_at": "2026-01-07T20:56:05.616Z", "assigned_to": "EMP-003", "manufacturer": "asdsda", "model_number": "asdas", "purchase_date": "2025-11-16T21:00:00.000Z", "serial_number": "zczxzxc", "last_maintenance_date": "2026-01-04T21:00:00.000Z", "next_maintenance_date": "2026-01-21T21:00:00.000Z"}	{"status":201,"duration":626}	\N
559	comp-002	USR-03	2026-01-07 23:58:23.861317	/api/tenant/inventory/tools-machinery/1	1	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"cost": "1232.00", "name": "CNC ROUTER", "type": "Hand Tool/Power Tool", "notes": "adsadas", "status": "Under Maintenance", "asset_id": "tool-001", "location": "1", "assigned_to": "EMP-003", "manufacturer": "asdsda", "model_number": "asdas", "purchase_date": "2025-11-16", "serial_number": "zczxzxc", "last_maintenance_date": "2026-01-04", "next_maintenance_date": "2026-01-21"}	{"id": 1, "cost": "1232.00", "name": "CNC ROUTER", "type": "Hand Tool/Power Tool", "notes": "adsadas", "status": "Under Maintenance", "asset_id": "tool-001", "location": "1", "image_url": null, "company_id": "comp-002", "created_at": "2026-01-07T20:56:05.616Z", "updated_at": "2026-01-07T20:58:23.852Z", "assigned_to": "EMP-003", "manufacturer": "asdsda", "model_number": "asdas", "purchase_date": "2025-11-15T21:00:00.000Z", "serial_number": "zczxzxc", "last_maintenance_date": "2026-01-03T21:00:00.000Z", "next_maintenance_date": "2026-01-20T21:00:00.000Z"}	{"status":200,"duration":290}	\N
560	comp-002	USR-03	2026-01-07 23:58:39.17751	/api/tenant/inventory/tools-machinery/1	1	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"cost": "1232.00", "name": "CNC ROUTER", "type": "Hand Tool/Power Tool", "notes": "adsadas", "status": "Under Maintenance", "asset_id": "tool-001", "location": "1", "assigned_to": "EMP-003", "manufacturer": "asdsda", "model_number": "asdas", "purchase_date": "2025-11-15", "serial_number": "zczxzxc", "last_maintenance_date": "2026-01-03", "next_maintenance_date": "2026-01-20"}	{"id": 1, "cost": "1232.00", "name": "CNC ROUTER", "type": "Hand Tool/Power Tool", "notes": "adsadas", "status": "Under Maintenance", "asset_id": "tool-001", "location": "1", "image_url": "/uploads/Alpha_Solutions_PLC/tools/1767819519092-ChatGPT Image Dec 10, 2025, 01_15_52 AM.png", "company_id": "comp-002", "created_at": "2026-01-07T20:56:05.616Z", "updated_at": "2026-01-07T20:58:39.174Z", "assigned_to": "EMP-003", "manufacturer": "asdsda", "model_number": "asdas", "purchase_date": "2025-11-14T21:00:00.000Z", "serial_number": "zczxzxc", "last_maintenance_date": "2026-01-02T21:00:00.000Z", "next_maintenance_date": "2026-01-19T21:00:00.000Z"}	{"status":200,"duration":99}	\N
568	comp-002	USR-03	2026-01-08 00:36:57.590991	/api/tenant/hr/departments/DEPT-716852/jobs/JOB-743097/levels	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"level_name": "Advanced Sales", "max_salary": "10000", "min_salary": "8900", "level_order": 3, "promotion_condition": ""}	{"data": {"id": "8", "job_id": "JOB-743097", "level_id": "LVL-817457", "company_id": "comp-002", "created_at": "2026-01-07T21:36:57.575Z", "level_name": "Advanced Sales", "max_salary": "10000.00", "min_salary": "8900.00", "updated_at": "2026-01-07T21:36:57.575Z", "level_order": 3, "department_id": "DEPT-716852", "promotion_condition": null}, "success": true}	{"status":200,"duration":134}	\N
561	comp-002	USR-03	2026-01-08 00:03:59.691292	/api/tenant/projects/projects	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "test", "type": "Customer Order", "budget": 12000, "status": "Draft", "endDate": "2026-01-28", "customer": "John Doe", "progress": 3, "managerId": "mgr-001", "startDate": "2026-01-07", "department": "HR", "manager_id": "mgr-001", "description": "qweas", "approvalChain": "", "priorityLevel": "Medium", "qcCheckpoints": "", "uploadedFiles": [], "linkedProducts": "qweas", "roleOrSkillTags": "", "toolAssignments": [{"toolTypeId": "tool-type-002", "assignments": [{"id": 1767819820045, "endDate": "", "endTime": "", "startDate": "2026-01-27", "startTime": "", "assignedEmployeeId": "EMP-002"}]}], "customerComments": "", "deliveryLocation": "askasd", "estimatedOverhead": "", "notesInstructions": "", "requiredToolTypes": ["tool-type-002"], "estimatedLaborCost": "", "estimated_overhead": 0, "knownRisksWarnings": "", "linkedSalesOrderId": "ORD-002", "productionLocation": "1", "projectTeamMembers": [{"employeeId": "EMP-002", "roleOrSkillTags": "test"}], "designApprovalNeeded": "No", "estimated_labor_cost": 0, "estimatedProfitMargin": "", "billOfMaterialsVersion": "", "triggerMaterialRequest": "Yes", "estimated_profit_margin": 0, "qcResponsibleEmployeeId": "", "customRequirementsUploads": "", "linkedDesignFileTemplateId": "", "qc_responsible_employee_id": null, "linkedShowroomOrProjectSite": "", "paymentReceivedDepositStatus": "Not Received", "toolQuantityReservationWindow": ""}	\N	{"status":500,"duration":446}	\N
562	comp-002	USR-03	2026-01-08 00:04:49.690804	/api/tenant/projects/projects	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "test", "type": "Customer Order", "budget": 12000, "status": "Draft", "endDate": "2026-01-28", "customer": "John Doe", "progress": 3, "managerId": "mgr-001", "startDate": "2026-01-07", "department": "HR", "manager_id": "mgr-001", "description": "qweas", "approvalChain": "", "priorityLevel": "Medium", "qcCheckpoints": "", "uploadedFiles": [], "linkedProducts": "qweas", "roleOrSkillTags": "", "toolAssignments": [], "customerComments": "", "deliveryLocation": "askasd", "estimatedOverhead": "", "notesInstructions": "", "requiredToolTypes": [], "estimatedLaborCost": "", "estimated_overhead": 0, "knownRisksWarnings": "", "linkedSalesOrderId": "ORD-002", "productionLocation": "1", "projectTeamMembers": [{"employeeId": "EMP-002", "roleOrSkillTags": "test"}], "designApprovalNeeded": "No", "estimated_labor_cost": 0, "estimatedProfitMargin": "", "billOfMaterialsVersion": "", "triggerMaterialRequest": "Yes", "estimated_profit_margin": 0, "qcResponsibleEmployeeId": "", "customRequirementsUploads": "", "linkedDesignFileTemplateId": "", "qc_responsible_employee_id": null, "linkedShowroomOrProjectSite": "", "paymentReceivedDepositStatus": "Not Received", "toolQuantityReservationWindow": ""}	{"data": {"id": 2, "name": "test", "type": "Customer Order", "items": [], "budget": "12000", "status": "Draft", "customer": "John Doe", "due_date": null, "progress": "3", "company_id": "comp-002", "created_at": "2026-01-07T21:04:49.345Z", "department": "HR", "manager_id": null, "project_id": "PRJ-002", "start_date": null, "updated_at": "2026-01-07T21:04:49.345Z", "description": "qweas", "approval_chain": null, "priority_level": null, "qc_checkpoints": null, "linked_products": null, "customer_comments": null, "delivery_location": null, "estimated_overhead": null, "notes_instructions": null, "role_or_skill_tags": null, "production_location": null, "required_tool_types": null, "estimated_labor_cost": null, "known_risks_warnings": null, "linked_sales_order_id": null, "design_approval_needed": null, "estimated_profit_margin": null, "trigger_material_request": null, "bill_of_materials_version": null, "qc_responsible_employee_id": null, "custom_requirements_uploads": null, "linked_design_file_template_id": null, "linked_showroom_or_project_site": null, "payment_received_deposit_status": null, "tool_quantity_reservation_window": null}, "message": "Created", "success": true}	{"status":201,"duration":385}	\N
563	comp-002	USR-03	2026-01-08 00:24:59.521658	/api/tenant/hr/employee/EMP-002	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "aisha.demisse@example.com", "gender": "Male", "job_id": "JOB-522946", "status": "active", "address": "Bole Road, Addis Ababa", "interval": "", "bank_name": "cbe", "full_name": "Charlie Chaplin", "hire_date": "2025-12-05T21:00:00.000Z", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "EMP-002", "base_salary": "3000.00", "national_id": "98", "nationality": "Ethiopian", "job_level_id": "LVL-622694", "phone_number": "949134450", "contract_type": "Permanent", "date_of_birth": "2025-11-24T21:00:00.000Z", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "job_level_name": "Designer", "marital_status": "Single", "emergency_contacts": [{"name": "asdsad", "phone": "wrqweqwe", "national_id": "12", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "1000234567", "skills_certifications": "[{\\"skill_name\\":\\"fsdfsdf\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-11-30T21:00:00.000Z\\"}]"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2026-01-07T21:24:59.099Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-11-23T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": "/uploads/Alpha_Solutions_PLC/employees/1767821099072-duck.png", "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":339}	\N
564	comp-002	USR-03	2026-01-08 00:35:16.950699	/api/tenant/hr/departments	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "Marketing", "description": "market the flow"}	{"data": {"id": "5", "name": "Marketing", "company_id": "comp-002", "created_at": "2026-01-07T21:35:16.929Z", "updated_at": "2026-01-07T21:35:16.929Z", "description": "market the flow", "department_id": "DEPT-716852"}, "success": true}	{"status":200,"duration":168}	\N
565	comp-002	USR-03	2026-01-08 00:35:43.190852	/api/tenant/hr/departments/DEPT-716852/jobs	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"title": "Sales", "description": "sells a material for consumer"}	{"data": {"id": "5", "title": "Sales", "job_id": "JOB-743097", "salary_to": null, "company_id": "comp-002", "created_at": "2026-01-07T21:35:43.168Z", "updated_at": "2026-01-07T21:35:43.168Z", "description": "sells a material for consumer", "salary_from": null, "department_id": "DEPT-716852"}, "success": true}	{"status":200,"duration":94}	\N
566	comp-002	USR-03	2026-01-08 00:36:11.961	/api/tenant/hr/departments/DEPT-716852/jobs/JOB-743097/levels	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"level_name": "Junior Sales", "max_salary": "5000", "min_salary": "3000", "level_order": 1, "promotion_condition": ""}	{"data": {"id": "6", "job_id": "JOB-743097", "level_id": "LVL-771825", "company_id": "comp-002", "created_at": "2026-01-07T21:36:11.938Z", "level_name": "Junior Sales", "max_salary": "5000.00", "min_salary": "3000.00", "updated_at": "2026-01-07T21:36:11.938Z", "level_order": 1, "department_id": "DEPT-716852", "promotion_condition": null}, "success": true}	{"status":200,"duration":140}	\N
567	comp-002	USR-03	2026-01-08 00:36:37.485425	/api/tenant/hr/departments/DEPT-716852/jobs/JOB-743097/levels	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"level_name": "Sales", "max_salary": "6500", "min_salary": "5000", "level_order": 2, "promotion_condition": ""}	{"data": {"id": "7", "job_id": "JOB-743097", "level_id": "LVL-797300", "company_id": "comp-002", "created_at": "2026-01-07T21:36:37.468Z", "level_name": "Sales", "max_salary": "6500.00", "min_salary": "5000.00", "updated_at": "2026-01-07T21:36:37.468Z", "level_order": 2, "department_id": "DEPT-716852", "promotion_condition": null}, "success": true}	{"status":200,"duration":182}	\N
569	comp-002	USR-03	2026-01-08 00:37:43.379382	/api/tenant/hr/departments/DEPT-314833	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	DELETE	\N	{"removed": true, "success": true}	{"status":200,"duration":20}	\N
571	comp-002	USR-03	2026-01-08 00:57:20.817405	/api/tenant/hr/employee/EMP-002/status	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PATCH	{"status": "inactive"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "inactive", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2026-01-07T21:57:20.776Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-11-23T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": "/uploads/Alpha_Solutions_PLC/employees/1767821099072-duck.png", "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":66}	\N
572	comp-002	USR-03	2026-01-08 00:57:26.481817	/api/tenant/hr/employee/EMP-002/status	EMP-002	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PATCH	{"status": "active"}	{"data": {"name": "Charlie Chaplin", "email": "aisha.demisse@example.com", "gender": "Male", "status": "active", "address": "Bole Road, Addis Ababa", "company_id": "comp-002", "created_at": "2025-12-20T18:05:59.738Z", "updated_at": "2026-01-07T21:57:26.334Z", "employee_id": "EMP-002", "nationality": "Ethiopian", "phone_number": "949134450", "date_of_birth": "2025-11-23T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": "/uploads/Alpha_Solutions_PLC/employees/1767821099072-duck.png", "national_id_number": "98", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":28}	\N
573	comp-002	USR-03	2026-01-08 00:59:17.077388	/api/tenant/inventory/raw-materials/RM-001	RM-001	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"uom": "kg", "name": "Basic", "location": "la", "cost_price": "500", "shelf_life": "2026-01-21", "category_id": "cat-001", "description": "", "supplier_id": "test", "current_stock": "2", "minimum_stock": "1", "specifications": "test123"}	{"data": {"id": "1", "image_url": "/uploads/Alpha_Solutions_PLC/rawMaterials/1767823156811-Gemini_Generated_Image_vs869ovs869ovs86.png", "company_id": "comp-002", "created_at": "2026-01-04T16:43:40.815Z", "updated_at": "2026-01-07T21:59:17.035Z", "description": null, "specifications": "test123", "raw_material_id": "RM-001"}, "message": "OK", "success": true}	{"status":200,"duration":621}	\N
574	comp-002	USR-03	2026-01-08 01:02:54.389517	/api/tenant/inventory/raw-material-movements	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"notes": null, "quantity": 12, "supplier": "SUP-1767544969531", "toLocation": "LA", "fromLocation": null, "movementDate": "2026-01-07", "movementType": "Inbound", "rawMaterialId": "RM-001", "adjustmentType": null, "sourceDocument": "asdasd", "adjustmentReason": null, "responsiblePerson": "asdassadasd", "departmentOrProject": null, "destinationDocument": null}	{"notes": null, "quantity": "12.00", "supplier": "SUP-1767544969531", "company_id": "comp-002", "created_at": "2026-01-07T22:02:54.014Z", "movement_id": "1", "to_location": "LA", "from_location": null, "movement_date": "2026-01-06T21:00:00.000Z", "movement_type": "Inbound", "adjustment_type": null, "raw_material_id": "RM-001", "source_document": "asdasd", "adjustment_reason": null, "responsible_person": "asdassadasd", "destination_document": null, "department_or_project": null}	{"status":201,"duration":1079}	\N
575	comp-002	USR-03	2026-01-08 11:39:48.723954	/api/tenant/crm/customers/CUS-01	CUS-01	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"name": "John Doe", "email": "aisha.demisse@example.com", "phone": "+251949134450", "gender": "Female", "birthday": "2026-01-06", "latitude": "9.025474635846928", "longitude": "38.730806919083285", "tin_number": "asdasd", "customer_type": "Individual", "billing_address": "Meskel Flower, Addis Ababa", "shipping_address": "Meskel Flower, Addis Ababa"}	{"data": {"id": "1", "name": "John Doe", "email": "aisha.demisse@example.com", "phone": "+251949134450", "gender": "Female", "birthday": "2026-01-05T21:00:00.000Z", "latitude": "9.02547464", "job_title": null, "longitude": "38.73080692", "photo_url": "/uploads/Alpha_Solutions_PLC/customers/1767861588449-NotebookLM Mind Map.png", "company_id": "comp-002", "created_at": "2026-01-04T12:15:28.856Z", "tin_number": "asdasd", "updated_at": "2026-01-08T08:39:48.601Z", "customer_id": "CUS-01", "contact_name": null, "contact_phone": null, "customer_type": "Individual", "billing_address": "Meskel Flower, Addis Ababa", "shipping_address": "Meskel Flower, Addis Ababa"}, "message": "OK", "success": true}	{"status":200,"duration":639}	\N
576	comp-002	USR-03	2026-01-08 11:40:52.790678	/api/tenant/crm/reports/montecarlo	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2026-02-08", "companyId": "comp-002", "startDate": "2026-01-08", "chaosIntensity": 0.8, "simulationCount": 2000}	{"meta": {"totalRuns": 2000, "dataBaseline": 133.33333333333334, "historicalCount": 90}, "params": {"days": 32, "endDate": "2026-02-08", "companyId": "comp-002", "startDate": "2026-01-08", "simulations": 2000, "chaosIntensity": 0.8, "simulationCount": 2000}, "summary": {"bestCase": 257.62324505257646, "worstCase": 25.062626105138264, "volatilityIndex": 0.19242439260000113, "expectedRevenueRange": {"low": 89.58027911102815, "high": 182.6476390100321}, "probabilityOfHittingTarget": null}, "aggregated": {"p5": [85.88899386249288, 90.27205991032224, 83.8465158154037, 97.23335544610579, 96.16899733906217, 76.19845930238246, 114.46383211515297, 89.5358948015411, 90.39319755960013, 97.89719133059839, 92.25961744735712, 82.38596185395988, 102.9078616461241, 82.53184400447469, 110.09289717824593, 84.02454725636217, 108.2006435503696, 83.01080506303823, 99.24320418197593, 98.71140526370723, 87.48628370617003, 97.58253869666024, 83.21863641908654, 105.0437840412107, 90.84968190779979, 91.35644288283964, 91.95958375663498, 115.76494289431008, 90.33390663162928, 94.9695108572791, 86.75781502529465, 89.58027911102815], "max": [225.5597690226681, 216.87998882164032, 273.604525151242, 226.6526667974993, 236.4013288332245, 248.98915078094137, 185.6682130113556, 235.22732203770727, 235.71286828977463, 229.34036635822696, 223.83951752805598, 234.40932793834423, 211.77507353877652, 256.15853223237866, 198.1929453739494, 252.5801797498213, 194.67995587751787, 233.85384317461865, 221.6172709865548, 225.8302564829574, 247.73761978886364, 221.60828279472122, 245.45569647515873, 213.78962224817548, 247.14981279015115, 245.1332441983659, 247.9035778764786, 188.0590792065818, 245.18324544970477, 244.18903229294173, 261.01210928893784, 257.62324505257646], "min": [13.562178623911151, 45.80523567856905, 20.37569889454784, 40.3495754050241, 55.63546080066108, 6.784777508678133, 83.3321658856664, 40.826819430655945, 29.024548616639166, 41.762802696141975, 51.292887644689316, 4.541138062509447, 63.70425389952338, 29.986597880883835, 69.17410090917387, 35.346492073276224, 76.8004927677145, 27.701330313051017, 35.47873447403312, 38.04185919531456, 21.569544302505207, 45.456885424232, 25.081667135712266, 63.71002831852897, 0, 19.75931799169831, 32.61075131841578, 92.86641811581387, 16.708182376016524, 19.825696167984887, 31.678823889601972, 25.062626105138264], "p95": [178.81157788535853, 175.1993899741319, 180.2392275966903, 172.00601274300521, 172.39711061191213, 188.08203773429403, 155.74880145939153, 176.7360128820875, 178.3014681402849, 170.90493383383068, 177.68813462554897, 188.3600464203946, 168.1538624892757, 193.8101182211277, 161.37508851742888, 191.47683533187643, 163.26910532060734, 191.016028191845, 169.628535940072, 171.955894412804, 188.84068121084508, 176.3241610290042, 192.92802330606455, 172.90636605140958, 184.30087800659476, 184.63591718245786, 186.2648000408021, 161.08696622043664, 188.38859760939965, 183.68625935036883, 187.15599816540637, 182.6476390100321], "mean": [132.90876162086226, 132.97391390439125, 132.1217309296989, 134.33652643592393, 134.2274442539205, 132.88134376762838, 134.62000149704676, 134.61163143422394, 134.16956059574042, 134.80133135648256, 135.0351293609706, 135.8639400873797, 135.1063234639676, 136.1475308229472, 136.61182668358853, 137.98815968746916, 136.95236572678843, 137.71482419400974, 135.95668876863564, 137.0479886679542, 138.15407446585883, 137.69678404463502, 138.15240154544125, 138.50023679023838, 137.73786269025666, 138.68664152069076, 139.23235308881868, 138.67533332390153, 139.6685291370487, 139.75228375688195, 138.9594835907849, 137.78385462724867]}}	{"status":200,"duration":1876}	\N
577	comp-002	USR-03	2026-01-08 11:40:59.045934	/api/tenant/crm/reports/montecarlo	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2026-02-08", "companyId": "comp-002", "startDate": "2026-01-08", "chaosIntensity": 1, "simulationCount": 2000}	{"meta": {"totalRuns": 2000, "dataBaseline": 133.33333333333334, "historicalCount": 90}, "params": {"days": 32, "endDate": "2026-02-08", "companyId": "comp-002", "startDate": "2026-01-08", "simulations": 2000, "chaosIntensity": 1, "simulationCount": 2000}, "summary": {"bestCase": 263.09599517677793, "worstCase": 0, "volatilityIndex": 0.24044337080602673, "expectedRevenueRange": {"low": 85.16191039064283, "high": 195.22971906567815}, "probabilityOfHittingTarget": null}, "aggregated": {"p5": [76.68743654497564, 93.06597805083115, 94.10205903325459, 71.9258334959782, 111.45855856716962, 83.61038978657191, 84.08234794948045, 112.52014844121788, 84.88634710401045, 86.92306575422181, 108.92841550393501, 78.37905202283937, 95.0102905060379, 99.43420550713839, 80.53440168297394, 103.53194830066029, 70.93160564279901, 124.38558557390505, 97.52697491321292, 73.43537743397867, 111.83659151571682, 86.45314179456514, 88.28951816159693, 118.86642888436889, 86.043255476255, 86.45914630404329, 85.1276900658596, 108.36071569872432, 78.75820899660356, 102.22229510838488, 94.53766883817636, 85.16191039064283], "max": [244.23096713503753, 232.30263081315547, 219.85955829993054, 259.46789807645405, 194.60241381528698, 307.9589069792554, 264.83364907471923, 195.98617299712046, 239.393165282581, 264.83134713281646, 204.62387776027825, 257.01890058975556, 220.00150735767477, 225.76464966829815, 264.509154700237, 204.3020177111299, 257.1537137349711, 164.25710283970957, 225.37105121953118, 270.0893347157812, 197.9133446437344, 295.9399624642492, 259.1853451518601, 183.2845574575722, 245.667307222881, 282.82124082112693, 259.5234105145771, 213.91279876547208, 284.33525590729477, 254.88272662615987, 247.72006688509686, 263.09599517677793], "min": [5.541810727677529, 20.918320924412626, 35.443185851538104, 15.130687584342382, 70.93640281717802, 6.065186643941814, 7.643796765153681, 86.356750000477, 0, 11.1357945105852, 56.79217286993092, 0, 26.763335759233357, 39.46869248887113, 32.385696246972955, 71.98235001069514, 15.875984381554304, 106.448567302332, 51.99337783440113, 3.0264570510860835, 70.60589213679165, 0, 14.455315930093136, 90.26805760177685, 1.574514805240483, 23.75937365852002, 9.972125136253567, 68.43017894658846, 4.050641129268769, 42.422435021251204, 47.99994932362682, 0], "p95": [192.49731430992932, 172.9983023246516, 172.72620329653336, 194.61052954105287, 156.31484352579938, 183.9503960156357, 186.44262960559558, 158.3111234507303, 184.45158901817373, 186.31631473843362, 161.87662492808226, 190.22261372422318, 175.62627842565183, 174.19177171643108, 192.95934039563198, 169.80322666765267, 201.19985531727792, 149.5018630145594, 176.36025382878833, 198.8139910289143, 162.4639976726744, 187.8498638246852, 188.41672932221383, 157.77805742638776, 188.01315745737713, 185.54702971440702, 187.18672537107986, 168.24662549419395, 197.4189221488859, 176.72826975581057, 181.95636336143954, 195.22971906567815], "mean": [133.34684864273808, 133.64543687522095, 133.54774432524408, 133.83982746882026, 134.07120916437702, 134.1287392093827, 135.04975950287118, 135.0064435876378, 134.71665656543834, 134.69722442590552, 135.55038025530754, 135.71820818987064, 135.59737953054807, 136.74137953120257, 136.9853365212165, 136.63108309443484, 137.03387429966742, 136.7021806586216, 137.11142232377958, 137.56097210802753, 137.70832358689543, 137.44617445895605, 138.34381785089712, 138.34138982052846, 137.7071360211119, 138.08295067988988, 138.45657296188892, 138.89616859941768, 138.86366388129386, 139.5408939947889, 139.21584746102005, 139.93925437540952]}}	{"status":200,"duration":456}	\N
578	comp-002	USR-03	2026-01-08 11:41:03.690455	/api/tenant/crm/reports/montecarlo	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"endDate": "2026-02-08", "startDate": "2026-01-08", "chaosIntensity": 0, "simulationCount": 2000}	{"error": "Too many requests from this IP, please try again after a minute"}	{"status":429,"duration":11}	\N
579	comp-002	USR-03	2026-01-08 12:15:36.653579	/api/tenant/inventory/categories	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "opok-"}	{"name": "opok-", "company_id": "comp-002", "category_id": "cat-003"}	{"status":201,"duration":690}	\N
580	comp-002	USR-03	2026-01-08 12:26:55.293445	/api/tenant/products/products/PRD-1767775140175-D2TA/status	PRD-1767775140175-D2TA	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PATCH	{"status": "Inactive"}	{"data": {"sku": "test", "uom": "Each", "tags": ["new", "123"], "price": "0.00", "stock": 2, "width": "12.00", "height": "14.00", "length": "2.00", "status": "Inactive", "category": "Accent Chairs", "company_id": "comp-002", "cost_price": "0.00", "created_at": "2026-01-07T08:39:00.175Z", "product_id": "PRD-1767775140175-D2TA", "updated_at": "2026-01-08T09:26:55.102Z", "category_id": null, "description": "asass", "weight_unit": "kg", "product_name": "test", "product_type": "customizable", "weight_value": "123.00", "dimension_unit": "cm"}, "message": "OK", "success": true}	{"status":200,"duration":423}	\N
581	comp-002	USR-03	2026-01-08 12:26:56.779133	/api/tenant/products/products/PRD-1767775140175-D2TA/status	PRD-1767775140175-D2TA	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PATCH	{"status": "Active"}	{"data": {"sku": "test", "uom": "Each", "tags": ["new", "123"], "price": "0.00", "stock": 2, "width": "12.00", "height": "14.00", "length": "2.00", "status": "Active", "category": "Accent Chairs", "company_id": "comp-002", "cost_price": "0.00", "created_at": "2026-01-07T08:39:00.175Z", "product_id": "PRD-1767775140175-D2TA", "updated_at": "2026-01-08T09:26:56.774Z", "category_id": null, "description": "asass", "weight_unit": "kg", "product_name": "test", "product_type": "customizable", "weight_value": "123.00", "dimension_unit": "cm"}, "message": "OK", "success": true}	{"status":200,"duration":58}	\N
582	comp-002	USR-03	2026-01-08 12:49:47.125341	/api/tenant/products/advanced/nesting/jobs/undefined/status	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"status": "Optimizing"}	\N	{"status":500,"duration":3068}	\N
583	comp-002	USR-03	2026-01-08 14:50:38.850158	/api/tenant/hr/employee/EMP-003	EMP-003	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"email": "abeltamrat@gmail.com", "gender": "Male", "job_id": "JOB-522946", "status": "active", "address": "merkato", "interval": "", "bank_name": "cbe", "full_name": "Yabets Mebratu", "hire_date": "2025-12-31T21:00:00.000Z", "job_title": "3D designer", "new_skill": "", "department": "test", "reports_to": "", "base_salary": "2314.00", "national_id": "123", "nationality": "Ethiopian", "job_level_id": "LVL-638684", "phone_number": "+251949234556", "contract_type": "Permanent", "date_of_birth": "2025-12-30T21:00:00.000Z", "department_id": "DEPT-333274", "employee_type": "full_time", "pay_frequency": "Monthly", "work_location": "la", "job_level_name": "Senior Designer ", "marital_status": "Single", "emergency_contacts": [{"name": "Yabets Mebratu", "phone": "wrqweqwe", "national_id": "", "relationship": "asdas"}], "part_time_schedule": "[]", "bank_account_number": "10000345729", "create_user_account": "true", "skills_certifications": "[{\\"skill_name\\":\\"Winner Mentality\\"},{\\"skill_name\\":\\"loser\\"},{\\"certification_name\\":\\"\\\\\\\\asd\\\\\\\\zs\\",\\"issued_by\\":\\"sdf\\",\\"expiry_date\\":\\"2025-12-31T21:00:00.000Z\\"}]"}	{"data": {"name": "Yabets Mebratu", "email": "abeltamrat@gmail.com", "gender": "Male", "status": "active", "address": "merkato", "company_id": "comp-002", "created_at": "2026-01-07T16:32:20.392Z", "updated_at": "2026-01-08T11:50:38.594Z", "employee_id": "EMP-003", "nationality": "Ethiopian", "phone_number": "+251949234556", "date_of_birth": "2025-12-29T21:00:00.000Z", "marital_status": "Single", "profile_photo_url": null, "national_id_number": "123", "national_id_attachment": null}, "message": "OK", "success": true}	{"status":200,"duration":385}	\N
584	comp-002	USR-03	2026-01-08 15:31:40.215994	/api/tenant/system/role	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "dfgdf", "description": "dsfdsf", "permissions": ["tenant.read.all"]}	{"data": {"id": "1", "name": "dfgdf", "company_id": "comp-002", "created_at": "2026-01-08T12:31:40.027Z", "updated_at": "2026-01-08T12:31:40.027Z", "permissions": ["tenant.read.all"]}, "message": "OK", "success": true}	{"status":200,"duration":519}	\N
585	comp-002	USR-03	2026-01-08 15:31:49.389294	/api/tenant/system/role/assign/7	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"roles": ["dfgdf"]}	\N	{"status":500,"duration":67}	\N
586	comp-002	USR-03	2026-01-08 15:34:31.122602	/api/tenant/system/role/assign/7	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"roles": ["dfgdf"]}	\N	{"status":500,"duration":162}	\N
587	comp-002	USR-03	2026-01-08 15:34:47.542753	/api/tenant/system/role/assign/7	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"roles": ["dfgdf"]}	\N	{"status":500,"duration":951}	\N
588	comp-002	USR-03	2026-01-08 15:53:49.604871	/api/tenant/system/role/assign/7	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"roles": ["dfgdf"]}	\N	{"status":500,"duration":794}	\N
589	comp-002	USR-03	2026-01-08 15:53:50.650479	/api/tenant/system/role/assign/7	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"roles": ["dfgdf"]}	\N	{"status":500,"duration":1080}	\N
590	comp-002	USR-03	2026-01-08 15:55:54.712877	/api/tenant/system/role/assign/7	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"roles": ["dfgdf"]}	\N	{"status":500,"duration":31}	\N
591	comp-002	USR-03	2026-01-08 15:56:30.199529	/api/tenant/system/role/assign/USR-000004	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"roles": ["dfgdf"]}	{"data": {"id": "4", "roles": ["dfgdf"], "user_id": "USR-000004", "company_id": "comp-002", "created_at": "2026-01-08T12:56:29.781Z", "updated_at": "2026-01-08T12:56:29.781Z"}, "message": "OK", "success": true}	{"status":200,"duration":431}	\N
592	comp-002	USR-03	2026-01-08 15:56:36.292379	/api/tenant/system/role/assign/USR-000004	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"roles": ["dfgdf"]}	{"data": {"id": "4", "roles": ["dfgdf"], "user_id": "USR-000004", "company_id": "comp-002", "created_at": "2026-01-08T12:56:29.781Z", "updated_at": "2026-01-08T12:56:29.781Z"}, "message": "OK", "success": true}	{"status":200,"duration":184}	\N
593	comp-002	USR-03	2026-01-08 16:08:39.180845	/api/tenant/system/role/1	1	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"id": "1", "name": "dfgdf", "company_id": "comp-002", "created_at": "2026-01-08T12:31:40.027Z", "updated_at": "2026-01-08T12:31:40.027Z", "permissions": ["tenant.read.all", "roles.delete.all", "roles.update.all", "users.delete.all"]}	{"data": {"id": "1", "name": "dfgdf", "company_id": "comp-002", "created_at": "2026-01-08T12:31:40.027Z", "updated_at": "2026-01-08T12:31:40.027Z", "permissions": ["tenant.read.all", "roles.delete.all", "roles.update.all", "users.delete.all"]}, "message": "OK", "success": true}	{"status":200,"duration":1287}	\N
621	comp-002	USR-02	2026-01-08 20:09:06.712874	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "7392811713", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Telegram error: ETELEGRAM: 400 Bad Request: chat not found (Is the Chat ID correct?)", "success": false}	{"status":400,"duration":220}	asd
594	comp-002	USR-02	2026-01-08 17:49:36.791089	/api/tenant/system/role	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "Sub Admin", "description": "Lower Admin", "permissions": ["tenant.update.all", "tenant.read.all", "users.read.all", "users.delete.all", "roles.update.all", "roles.delete.all", "roles.read.all", "users.update.all", "customers.delete.own_only", "customers.delete.all", "customers.update.all", "customers.create", "customers.read.own_only", "customers.update.own_only", "leads.delete.own_only", "leads.update.own_only", "leads.delete.all", "customers.read.all", "leads.update.all", "leads.create", "leads.read.all", "leads.read.own_only"]}	{"data": {"id": "2", "name": "Sub Admin", "company_id": "comp-002", "created_at": "2026-01-08T14:49:36.771Z", "updated_at": "2026-01-08T14:49:36.771Z", "permissions": ["tenant.update.all", "tenant.read.all", "users.read.all", "users.delete.all", "roles.update.all", "roles.delete.all", "roles.read.all", "users.update.all", "customers.delete.own_only", "customers.delete.all", "customers.update.all", "customers.create", "customers.read.own_only", "customers.update.own_only", "leads.delete.own_only", "leads.update.own_only", "leads.delete.all", "customers.read.all", "leads.update.all", "leads.create", "leads.read.all", "leads.read.own_only"]}, "message": "OK", "success": true}	{"status":200,"duration":280}	\N
595	comp-002	USR-02	2026-01-08 17:49:47.987035	/api/tenant/system/role/assign/USR-03	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"roles": ["Sub Admin"]}	{"data": {"id": "5", "roles": ["Sub Admin"], "user_id": "USR-03", "company_id": "comp-002", "created_at": "2026-01-08T14:49:47.978Z", "updated_at": "2026-01-08T14:49:47.978Z"}, "message": "OK", "success": true}	{"status":200,"duration":195}	\N
596	comp-002	USR-02	2026-01-08 17:54:57.861959	/api/tenant/system/role/1	1	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"id": "1", "name": "dfgdf", "company_id": "comp-002", "created_at": "2026-01-08T12:31:40.027Z", "updated_at": "2026-01-08T12:31:40.027Z", "permissions": []}	{"data": {"id": "1", "name": "dfgdf", "company_id": "comp-002", "created_at": "2026-01-08T12:31:40.027Z", "updated_at": "2026-01-08T12:31:40.027Z", "permissions": []}, "message": "OK", "success": true}	{"status":200,"duration":184}	\N
597	comp-002	USR-02	2026-01-08 17:54:58.150157	/api/tenant/system/role/1	1	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"id": "1", "name": "dfgdf", "company_id": "comp-002", "created_at": "2026-01-08T12:31:40.027Z", "updated_at": "2026-01-08T12:31:40.027Z", "permissions": []}	{"data": {"id": "1", "name": "dfgdf", "company_id": "comp-002", "created_at": "2026-01-08T12:31:40.027Z", "updated_at": "2026-01-08T12:31:40.027Z", "permissions": []}, "message": "OK", "success": true}	{"status":200,"duration":16}	\N
598	comp-002	USR-02	2026-01-08 17:55:05.8119	/api/tenant/system/role/assign/USR-02	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"roles": ["dfgdf"]}	{"data": {"id": "6", "roles": ["dfgdf"], "user_id": "USR-02", "company_id": "comp-002", "created_at": "2026-01-08T14:55:05.796Z", "updated_at": "2026-01-08T14:55:05.796Z"}, "message": "OK", "success": true}	{"status":200,"duration":22}	\N
599	comp-002	USR-02	2026-01-08 18:09:48.736894	CRM - Customers	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "Yabets Mebratu", "email": "test@123.as", "phone": "+251982354345", "gender": "Male", "birthday": "2026-01-07", "latitude": "9.035477120176585", "longitude": "38.73707640452884", "tin_number": "103243423", "customer_type": "Individual", "billing_address": "merkato", "shipping_address": "asdasad"}	{"data": {"id": "3", "company_id": "comp-002", "customer_id": "CUS-03", "latest_profile": {"id": "3", "name": "Yabets Mebratu", "email": "test@123.as", "phone": "+251982354345", "gender": "Male", "birthday": "2026-01-06T21:00:00.000Z", "latitude": "9.03547712", "job_title": null, "longitude": "38.73707640", "photo_url": "/uploads/Alpha_Solutions_PLC/customers/1767884988111-ChatGPT Image Dec 10, 2025, 01_15_52 AM.png", "company_id": "comp-002", "created_at": "2026-01-08T15:09:48.458Z", "tin_number": "103243423", "updated_at": "2026-01-08T15:09:48.458Z", "customer_id": "CUS-03", "contact_name": null, "contact_phone": null, "customer_type": "Individual", "billing_address": "merkato", "shipping_address": "asdasad"}}, "message": "OK", "success": true}	{"status":200,"duration":1052}	\N
600	comp-002	USR-02	2026-01-08 18:14:36.918117	Inventory - Raw Materials	RM-001	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"uom": "kg", "name": "Basic", "location": "la", "image_url": "http://localhost:5001/uploads/Alpha_Solutions_PLC/rawMaterials/1767823156811-Gemini_Generated_Image_vs869ovs869ovs86.png", "cost_price": 500, "shelf_life": "2026-01-20", "category_id": "cat-001", "description": "", "supplier_id": "test", "current_stock": 14, "minimum_stock": 1, "specifications": "test123"}	{"data": {"id": "1", "image_url": "http://localhost:5001/uploads/Alpha_Solutions_PLC/rawMaterials/1767823156811-Gemini_Generated_Image_vs869ovs869ovs86.png", "company_id": "comp-002", "created_at": "2026-01-04T16:43:40.815Z", "updated_at": "2026-01-08T15:14:36.668Z", "description": null, "specifications": "test123", "raw_material_id": "RM-001"}, "message": "OK", "success": true}	{"status":200,"duration":124}	\N
622	comp-002	USR-02	2026-01-08 20:09:42.698253	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"bot_token": "6880109646:AAELsHVuUEYyx77XnGOlDvATki8yiSUXij0", "is_active": true, "owner_chat_id": "8439840668"}	{"data": {"bot_token": "6880109646:AAELsHVuUEYyx77XnGOlDvATki8yiSUXij0", "is_active": true, "company_id": "comp-002", "created_at": "2026-01-08T16:57:40.957Z", "updated_at": "2026-01-08T17:09:42.681Z", "bot_username": null, "owner_chat_id": "8439840668"}, "success": true}	{"status":200,"duration":14}	asd
606	comp-002	USR-02	2026-01-08 18:30:56.494716	CRM - Customers	CUS-03	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"name": "Yabets Mebratu", "email": "test@123.as", "phone": "+251982354345", "gender": "Male", "birthday": "2026-01-04T21:00:00.000Z", "latitude": 9.03547712, "longitude": 38.7370764, "photo_url": "http://localhost:5001/uploads/Alpha_Solutions_PLC/customers/1767884988111-ChatGPT%20Image%20Dec%2010,%202025,%2001_15_52%20AM.png", "tin_number": "103243423", "customer_type": "Individual", "billing_address": "merkato", "shipping_address": "asdasad"}	{"data": {"id": "3", "name": "Yabets Mebratu", "email": "test@123.as", "phone": "+251982354345", "gender": "Male", "birthday": "2026-01-03T21:00:00.000Z", "latitude": "9.03547712", "job_title": null, "longitude": "38.73707640", "photo_url": "http://localhost:5001/uploads/Alpha_Solutions_PLC/customers/1767884988111-ChatGPT%20Image%20Dec%2010,%202025,%2001_15_52%20AM.png", "company_id": "comp-002", "created_at": "2026-01-08T15:09:48.458Z", "tin_number": "103243423", "updated_at": "2026-01-08T15:30:56.413Z", "customer_id": "CUS-03", "contact_name": null, "contact_phone": null, "customer_type": "Individual", "billing_address": "merkato", "shipping_address": "asdasad"}, "message": "OK", "success": true}	{"status":200,"duration":320}	\N
623	comp-002	USR-02	2026-01-08 20:09:43.707436	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "8439840668", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Telegram error: ETELEGRAM: 400 Bad Request: chat not found (Is the Chat ID correct?)", "success": false}	{"status":400,"duration":227}	asd
607	comp-002	USR-02	2026-01-08 18:34:58.530415	CRM - Leads	LEAD-01	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"name": "John Doe", "email": "aisha.demisse@example.com", "notes": "asdds", "status": "Contacted", "address": "Meskel Flower, Addis Ababa", "priority": "Medium", "lead_type": "Individual", "assigned_to": "Liya - Designer", "lead_source": "Referral", "referred_by": "sdfsdf", "primary_phone": "+251949134450", "service_requested": "Commercial Seating", "existing_attachments": ["{\\"id\\":\\"1\\",\\"description\\":\\"hi it is a test\\"}"]}	{"data": {"id": "1", "notes": "asdds", "status": "Contacted", "lead_id": "LEAD-01", "priority": "Medium", "company_id": "comp-002", "created_at": "2025-12-20T17:33:32.535Z", "updated_at": "2026-01-08T15:34:58.509Z", "assigned_to": "Liya - Designer", "attachments": [{"id": "1", "lead_id": "LEAD-01", "file_url": "/uploads/default/leads/1767526522460-ERP .pdf", "company_id": "comp-002", "description": "hi it is a test", "uploaded_at": "2026-01-04T11:35:22.488Z"}], "lead_source": "Referral", "referred_by": "sdfsdf", "service_requested": "Commercial Seating"}, "message": "OK", "success": true}	{"status":200,"duration":93}	asd
608	comp-002	USR-02	2026-01-08 19:33:55.747179	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"name": "order conformation", "content": "sadsada asdsad", "variables": []}	{"data": {"id": "3", "name": "order conformation", "content": "sadsada asdsad", "variables": [], "company_id": "comp-002", "created_at": "2026-01-08T16:33:55.645Z", "updated_at": "2026-01-08T16:33:55.645Z"}, "success": true}	{"status":201,"duration":409}	asd
609	comp-002	USR-02	2026-01-08 19:34:09.634748	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"message": "sadsada asdsad", "recipients": ["EMP-003"]}	{"status": "pending", "success": true, "queued_at": "2026-01-08T16:34:09.526Z", "message_id": "MSG-1767890049525-95efa2bb", "recipients_count": 1}	{"status":200,"duration":162}	asd
610	comp-002	USR-02	2026-01-08 19:57:35.744932	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"message": "Automation rules executed", "success": true}	{"status":200,"duration":84}	asd
611	comp-002	USR-02	2026-01-08 19:57:41.041079	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"bot_token": "", "is_active": true, "owner_chat_id": ""}	{"data": {"bot_token": "", "is_active": true, "company_id": "comp-002", "created_at": "2026-01-08T16:57:40.957Z", "updated_at": "2026-01-08T16:57:40.957Z", "bot_username": null, "owner_chat_id": ""}, "success": true}	{"status":200,"duration":84}	asd
612	comp-002	USR-02	2026-01-08 19:57:56.526593	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"bot_token": "1843294324", "is_active": true, "owner_chat_id": "12321312"}	{"data": {"bot_token": "1843294324", "is_active": true, "company_id": "comp-002", "created_at": "2026-01-08T16:57:40.957Z", "updated_at": "2026-01-08T16:57:56.509Z", "bot_username": null, "owner_chat_id": "12321312"}, "success": true}	{"status":200,"duration":60}	asd
613	comp-002	USR-02	2026-01-08 19:58:17.115522	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "12321312", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "EFATAL: Error: getaddrinfo ENOTFOUND api.telegram.org", "success": false}	{"status":500,"duration":11449}	asd
614	comp-002	USR-02	2026-01-08 20:01:12.82591	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"bot_token": "7413224610:AAHRodo7hz75QsgoK_jKVIxsPLbi3-c6FPA", "is_active": true, "owner_chat_id": "12321312"}	{"data": {"bot_token": "7413224610:AAHRodo7hz75QsgoK_jKVIxsPLbi3-c6FPA", "is_active": true, "company_id": "comp-002", "created_at": "2026-01-08T16:57:40.957Z", "updated_at": "2026-01-08T17:01:12.806Z", "bot_username": null, "owner_chat_id": "12321312"}, "success": true}	{"status":200,"duration":66}	asd
615	comp-002	USR-02	2026-01-08 20:03:55.108934	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"bot_token": "7413224610:AAHRodo7hz75QsgoK_jKVIxsPLbi3-c6FPA", "is_active": true, "owner_chat_id": "7392811713"}	{"data": {"bot_token": "7413224610:AAHRodo7hz75QsgoK_jKVIxsPLbi3-c6FPA", "is_active": true, "company_id": "comp-002", "created_at": "2026-01-08T16:57:40.957Z", "updated_at": "2026-01-08T17:03:55.089Z", "bot_username": null, "owner_chat_id": "7392811713"}, "success": true}	{"status":200,"duration":15}	asd
616	comp-002	USR-02	2026-01-08 20:03:56.27247	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "7392811713", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "ETELEGRAM: 404 Not Found", "success": false}	{"status":500,"duration":150}	asd
617	comp-002	USR-02	2026-01-08 20:06:56.687221	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "7392811713", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Invalid Telegram Bot Token. Please check your settings.", "success": false}	{"status":400,"duration":782}	asd
618	comp-002	USR-02	2026-01-08 20:08:07.044054	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"bot_token": "6880109646:AAELsHVuUEYyx77XnGOlDvATki8yiSUXij0", "is_active": true, "owner_chat_id": "7392811713"}	{"data": {"bot_token": "6880109646:AAELsHVuUEYyx77XnGOlDvATki8yiSUXij0", "is_active": true, "company_id": "comp-002", "created_at": "2026-01-08T16:57:40.957Z", "updated_at": "2026-01-08T17:08:07.035Z", "bot_username": null, "owner_chat_id": "7392811713"}, "success": true}	{"status":200,"duration":5}	asd
619	comp-002	USR-02	2026-01-08 20:08:11.999417	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "7392811713", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Telegram error: ETELEGRAM: 400 Bad Request: chat not found (Is the Chat ID correct?)", "success": false}	{"status":400,"duration":2975}	asd
620	comp-002	USR-02	2026-01-08 20:09:05.861531	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"bot_token": "6880109646:AAELsHVuUEYyx77XnGOlDvATki8yiSUXij0", "is_active": true, "owner_chat_id": "7392811713"}	{"data": {"bot_token": "6880109646:AAELsHVuUEYyx77XnGOlDvATki8yiSUXij0", "is_active": true, "company_id": "comp-002", "created_at": "2026-01-08T16:57:40.957Z", "updated_at": "2026-01-08T17:09:05.851Z", "bot_username": null, "owner_chat_id": "7392811713"}, "success": true}	{"status":200,"duration":3}	asd
627	comp-002	USR-02	2026-01-08 20:16:49.232101	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"bot_token": "1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso", "is_active": true, "owner_chat_id": "1597641361"}	{"data": {"bot_token": "1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso", "is_active": true, "company_id": "comp-002", "created_at": "2026-01-08T16:57:40.957Z", "updated_at": "2026-01-08T17:16:49.226Z", "bot_username": null, "owner_chat_id": "1597641361"}, "success": true}	{"status":200,"duration":4}	asd
628	comp-002	USR-02	2026-01-08 20:16:51.680987	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "1597641361", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Telegram error: ETELEGRAM: 400 Bad Request: chat not found (Is the Chat ID correct?)", "success": false}	{"status":400,"duration":188}	asd
629	comp-002	USR-02	2026-01-08 20:16:54.795634	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"bot_token": "1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso", "is_active": true, "owner_chat_id": "1597641361"}	{"data": {"bot_token": "1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso", "is_active": true, "company_id": "comp-002", "created_at": "2026-01-08T16:57:40.957Z", "updated_at": "2026-01-08T17:16:54.746Z", "bot_username": null, "owner_chat_id": "1597641361"}, "success": true}	{"status":200,"duration":49}	asd
630	comp-002	USR-02	2026-01-08 20:16:56.457376	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "1597641361", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Telegram error: ETELEGRAM: 400 Bad Request: chat not found (Is the Chat ID correct?)", "success": false}	{"status":400,"duration":308}	asd
631	comp-002	USR-02	2026-01-08 20:18:24.1251	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "1597641361", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Telegram error: ETELEGRAM: 400 Bad Request: chat not found (Is the Chat ID correct?)", "success": false}	{"status":400,"duration":381}	asd
632	comp-002	USR-02	2026-01-08 20:18:43.229286	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"message": "Automation rules executed", "success": true}	{"status":200,"duration":158}	asd
633	comp-002	USR-02	2026-01-08 20:19:33.04316	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "1597641361", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Telegram error: ETELEGRAM: 400 Bad Request: chat not found (Is the Chat ID correct?)", "success": false}	{"status":400,"duration":208}	asd
634	comp-002	USR-02	2026-01-08 20:19:35.627398	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"bot_token": "1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso", "is_active": true, "owner_chat_id": "1597641361"}	{"data": {"bot_token": "1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso", "is_active": true, "company_id": "comp-002", "created_at": "2026-01-08T16:57:40.957Z", "updated_at": "2026-01-08T17:19:35.609Z", "bot_username": null, "owner_chat_id": "1597641361"}, "success": true}	{"status":200,"duration":14}	asd
635	comp-002	USR-02	2026-01-08 20:19:37.456108	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"bot_token": "1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso", "is_active": false, "owner_chat_id": "1597641361"}	{"data": {"bot_token": "1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso", "is_active": false, "company_id": "comp-002", "created_at": "2026-01-08T16:57:40.957Z", "updated_at": "2026-01-08T17:19:37.439Z", "bot_username": null, "owner_chat_id": "1597641361"}, "success": true}	{"status":200,"duration":12}	asd
636	comp-002	USR-02	2026-01-08 20:19:38.79542	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "1597641361", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Telegram error: ETELEGRAM: 400 Bad Request: chat not found (Is the Chat ID correct?)", "success": false}	{"status":400,"duration":201}	asd
637	comp-002	USR-02	2026-01-08 20:19:41.355522	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"bot_token": "1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso", "is_active": true, "owner_chat_id": "1597641361"}	{"data": {"bot_token": "1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso", "is_active": true, "company_id": "comp-002", "created_at": "2026-01-08T16:57:40.957Z", "updated_at": "2026-01-08T17:19:41.339Z", "bot_username": null, "owner_chat_id": "1597641361"}, "success": true}	{"status":200,"duration":11}	asd
638	comp-002	USR-02	2026-01-08 20:20:30.409226	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "1597641361", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Bot blocked by user or kicked from chat.", "success": false}	{"status":400,"duration":3381}	asd
639	comp-002	USR-02	2026-01-08 20:20:30.579456	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "1597641361", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Bot blocked by user or kicked from chat.", "success": false}	{"status":400,"duration":517}	asd
640	comp-002	USR-02	2026-01-08 20:20:31.463785	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"bot_token": "1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso", "is_active": true, "owner_chat_id": "1597641361"}	{"data": {"bot_token": "1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso", "is_active": true, "company_id": "comp-002", "created_at": "2026-01-08T16:57:40.957Z", "updated_at": "2026-01-08T17:20:31.458Z", "bot_username": null, "owner_chat_id": "1597641361"}, "success": true}	{"status":200,"duration":3}	asd
641	comp-002	USR-02	2026-01-08 20:21:32.154256	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"bot_token": "1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso", "is_active": true, "owner_chat_id": "1471470726"}	{"data": {"bot_token": "1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso", "is_active": true, "company_id": "comp-002", "created_at": "2026-01-08T16:57:40.957Z", "updated_at": "2026-01-08T17:21:32.139Z", "bot_username": null, "owner_chat_id": "1471470726"}, "success": true}	{"status":200,"duration":12}	asd
643	comp-002	USR-02	2026-01-08 20:21:46.693967	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	PUT	{"bot_token": "1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso", "is_active": true, "owner_chat_id": "1471470726"}	{"data": {"bot_token": "1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso", "is_active": true, "company_id": "comp-002", "created_at": "2026-01-08T16:57:40.957Z", "updated_at": "2026-01-08T17:21:46.685Z", "bot_username": null, "owner_chat_id": "1471470726"}, "success": true}	{"status":200,"duration":49}	asd
644	comp-002	USR-02	2026-01-08 20:21:49.454927	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "1471470726", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Test message sent", "success": true}	{"status":200,"duration":370}	asd
645	comp-002	USR-02	2026-01-08 20:21:50.937006	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "1471470726", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Test message sent", "success": true}	{"status":200,"duration":188}	asd
646	comp-002	USR-02	2026-01-08 20:22:56.664132	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "1471470726", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Test message sent", "success": true}	{"status":200,"duration":220}	asd
647	comp-002	USR-02	2026-01-08 20:23:03.290971	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "1471470726", "message": "🔔 <b>Test Message</b>\\n\\nYour Telegram bot is correctly configured!"}	{"message": "Test message sent", "success": true}	{"status":200,"duration":299}	asd
648	comp-002	USR-02	2026-01-08 20:23:13.082372	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	\N	{"message": "Automation rules executed", "success": true}	{"status":200,"duration":4}	asd
649	comp-002	USR-02	2026-01-08 20:49:25.778094	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "1471470726", "message": "🔔 <b>Protocol Test</b>\\n\\nYour Telegram bot is synchronized and ready for fleet-wide broadcasts! Secure link established."}	{"message": "Test message sent", "success": true}	{"status":200,"duration":1691}	asd
650	comp-002	USR-02	2026-01-08 23:59:02.220995	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "1471470726", "message": "🔔 <b>Protocol Test</b>\\n\\nYour Telegram bot is synchronized and ready for fleet-wide broadcasts! Secure link established."}	{"message": "Test message sent", "success": true}	{"status":200,"duration":763}	asd
651	comp-002	USR-02	2026-01-08 23:59:02.866068	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "1471470726", "message": "🔔 <b>Protocol Test</b>\\n\\nYour Telegram bot is synchronized and ready for fleet-wide broadcasts! Secure link established."}	{"message": "Test message sent", "success": true}	{"status":200,"duration":230}	asd
652	comp-002	USR-02	2026-01-09 00:08:44.125106	Notifications	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"chatId": "1471470726", "message": "🔔 <b>Protocol Test</b>\\n\\nYour Telegram bot is synchronized and ready for fleet-wide broadcasts! Secure link established."}	{"message": "Test message sent", "success": true}	{"status":200,"duration":240}	asd
653	comp-002	USR-02	2026-01-10 00:42:05.750776	Products	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"rate": 123, "type": "labor", "unit": "Per Hour", "status": "Active", "category": "asdsd", "description": "asdasdasd", "effectiveEndDate": null, "effectiveStartDate": "2026-01-09T21:41:53.179Z", "effective_end_date": null, "effective_start_date": "2026-01-09"}	{"data": {"id": 4, "rate": "123.00", "type": "labor", "unit": "Per Hour", "status": "Active", "rule_id": "RULE-962529DF", "category": "asdsd", "company_id": "comp-002", "created_at": "2026-01-09T21:42:05.586Z", "updated_at": "2026-01-09T21:42:05.586Z", "description": "asdasdasd", "effective_end_date": null, "effective_start_date": "2026-01-08T21:00:00.000Z"}, "message": "Created", "success": true}	{"status":201,"duration":313}	asd
654	comp-002	USR-02	2026-01-10 00:51:24.299311	Products	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	POST	{"rate": 23123, "type": "overhead", "unit": "Per Hour", "status": "Active", "category": "asdsdas", "description": "asdasd", "effectiveEndDate": null, "effectiveStartDate": "2026-01-09T21:51:13.896Z", "effective_end_date": null, "effective_start_date": "2026-01-09"}	{"data": {"id": 5, "rate": "23123.00", "type": "overhead", "unit": "Per Hour", "status": "Active", "rule_id": "RULE-CA06E1AD", "category": "asdsdas", "company_id": "comp-002", "created_at": "2026-01-09T21:51:24.238Z", "updated_at": "2026-01-09T21:51:24.238Z", "description": "asdasd", "effective_end_date": null, "effective_start_date": "2026-01-08T21:00:00.000Z"}, "message": "Created", "success": true}	{"status":201,"duration":301}	asd
\.


--
-- Data for Name: bom_components; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bom_components (company_id, bom_id, component_id, name, quantity, unit, manufacturer, part_number, cost, meta) FROM stdin;
comp-002	BOM-1767543908025-226	COMP-1767543872114	oiuhg	1	pcs	JKBFASD	ASDAS	213	{}
comp-002	BOM-1767546039203-527	COMP-1767545862186	Basic	1	sdsd	\N	\N	500	{}
comp-002	BOM-1767733215775-629	COMP-1767733176323	Basic	4	kg	\N	\N	500.00	{}
\.


--
-- Data for Name: boms; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.boms (company_id, bom_id, name, product_code, version, status, components, estimated_cost, component_count, created_by, approved_by, creation_date, last_modified_date, tags, product_id) FROM stdin;
comp-002	BOM-1767543908025-226	jhgf	oijhgpp	1.0	Draft	[{"id": "COMP-1767543872114", "cost": "213", "meta": {}, "name": "oiuhg", "unit": "pcs", "quantity": 1, "partNumber": "ASDAS", "manufacturer": "JKBFASD"}]	0	1	\N	\N	2026-01-04 16:25:08.599	2026-01-04 16:30:50.26	[]	\N
comp-002	BOM-1767546039203-527	Office Chair	test1	2	Draft	[{"id": "COMP-1767545862186", "cost": 500, "name": "Basic", "unit": "sdsd", "quantity": 1, "supplier": "", "partNumber": "", "rawMaterialId": "COMP-1767545862186"}]	0	1	\N	\N	2026-01-04 17:00:39.643	2026-01-04 17:06:32.76	[]	\N
comp-002	BOM-1767733215775-629	test	sdf	1.0	Draft	[{"id": "COMP-1767733176323", "cost": "500.00", "name": "Basic", "unit": "kg", "quantity": "4", "supplier": "test", "partNumber": "", "rawMaterialId": "RM-001"}]	0	1	\N	\N	2026-01-06 21:00:16.79	2026-01-06 21:00:16.79	[]	\N
\.


--
-- Data for Name: budget_lines; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.budget_lines (company_id, budget_id, budget_line_id, account_id, description, amount, created_at) FROM stdin;
comp-002	BUD-0002	BL-1767537224950-608	\N	Yabets mebratu	12.00	2026-01-04 17:33:44.629383
comp-002	BUD-0003	BL-1767537229262-493	\N	Yabets mebratu	12.00	2026-01-04 17:33:49.257251
comp-002	BUD-0004	BL-1767537229509-92	\N	Yabets mebratu	12.00	2026-01-04 17:33:49.502383
comp-002	BUD-0005	BL-1767537229628-180	\N	Yabets mebratu	12.00	2026-01-04 17:33:49.621664
comp-002	BUD-0006	BL-1767537230336-477	\N	Yabets mebratu	12.00	2026-01-04 17:33:50.31976
comp-002	BUD-0007	BL-1767537231480-349	\N	Yabets mebratu	12.00	2026-01-04 17:33:51.468923
comp-002	BUD-0008	BL-1767537231489-604	\N	Yabets mebratu	12.00	2026-01-04 17:33:51.480381
comp-002	BUD-0009	BL-1767537233284-179	\N	Yabets mebratu	12.00	2026-01-04 17:33:53.266444
comp-002	BUD-0010	BL-1767537233460-169	\N	Yabets mebratu	12.00	2026-01-04 17:33:53.45278
comp-002	BUD-0011	BL-1767537233670-960	\N	Yabets mebratu	12.00	2026-01-04 17:33:53.46562
comp-002	BUD-0012	BL-1767537234241-917	\N	Yabets mebratu	12.00	2026-01-04 17:33:54.234156
comp-002	BUD-0013	BL-1767537234332-681	\N	Yabets mebratu	12.00	2026-01-04 17:33:54.327494
comp-002	BUD-0014	BL-1767537769786-337	\N	tetstsad	123.00	2026-01-04 17:42:49.754922
comp-002	BUD-0014	BL-1767537769794-793	\N	\N	0.00	2026-01-04 17:42:49.754922
comp-002	BUD-0014	BL-1767537769796-535	\N	\N	0.00	2026-01-04 17:42:49.754922
\.


--
-- Data for Name: budgets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.budgets (company_id, budget_id, name, start_date, end_date, status, total_amount, created_by, created_at, updated_at) FROM stdin;
comp-002	BUD-0001	Annual Buget	\N	\N	Draft	0.00	\N	2026-01-04 17:22:24.55237	2026-01-04 17:22:24.55237
comp-002	BUD-0002	tets	\N	\N	Draft	12.00	\N	2026-01-04 17:33:44.629383	2026-01-04 17:33:44.629383
comp-002	BUD-0003	tets	\N	\N	Draft	12.00	\N	2026-01-04 17:33:49.257251	2026-01-04 17:33:49.257251
comp-002	BUD-0004	tets	\N	\N	Draft	12.00	\N	2026-01-04 17:33:49.502383	2026-01-04 17:33:49.502383
comp-002	BUD-0005	tets	\N	\N	Draft	12.00	\N	2026-01-04 17:33:49.621664	2026-01-04 17:33:49.621664
comp-002	BUD-0006	tets	\N	\N	Draft	12.00	\N	2026-01-04 17:33:50.31976	2026-01-04 17:33:50.31976
comp-002	BUD-0007	tets	\N	\N	Draft	12.00	\N	2026-01-04 17:33:51.468923	2026-01-04 17:33:51.468923
comp-002	BUD-0008	tets	\N	\N	Draft	12.00	\N	2026-01-04 17:33:51.480381	2026-01-04 17:33:51.480381
comp-002	BUD-0009	tets	\N	\N	Draft	12.00	\N	2026-01-04 17:33:53.266444	2026-01-04 17:33:53.266444
comp-002	BUD-0010	tets	\N	\N	Draft	12.00	\N	2026-01-04 17:33:53.45278	2026-01-04 17:33:53.45278
comp-002	BUD-0011	tets	\N	\N	Draft	12.00	\N	2026-01-04 17:33:53.46562	2026-01-04 17:33:53.46562
comp-002	BUD-0012	tets	\N	\N	Draft	12.00	\N	2026-01-04 17:33:54.234156	2026-01-04 17:33:54.234156
comp-002	BUD-0013	tets	\N	\N	Draft	12.00	\N	2026-01-04 17:33:54.327494	2026-01-04 17:33:54.327494
comp-002	BUD-0014	Yabets mebratu asdasd	\N	\N	Draft	123.00	\N	2026-01-04 17:42:49.754922	2026-01-04 17:42:49.754922
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.categories (company_id, category_id, name) FROM stdin;
comp-002	cat-001	test
comp-002	cat-002	Yess
comp-002	cat-003	opok-
\.


--
-- Data for Name: chart_of_accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chart_of_accounts (company_id, account_id, account_number, account_name, account_type, description, parent_id, balance, is_cash_flow_relevant, is_control_account, is_system, status, report_group, created_at, updated_at) FROM stdin;
comp-002	ACC-0001	10000235678	cbe	Asset	test12e3	\N	0	t	t	f	Active	test	2026-01-04 19:03:41.097959	2026-01-04 19:03:52.917827
\.


--
-- Data for Name: companies; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.companies (company_id, company_name, created_at, token_secret, next_user_number, next_customer_number, next_lead_number, next_asset_number, next_raw_material_number, next_attendance_number, next_tool_assignment_number, next_quote_number, next_order_number, next_employee_number, next_project_number, next_journal_number, next_budget_number, next_account_number, next_product_number, onboarding_status, current_step, onboarding_data) FROM stdin;
comp-003	let Solutions PLC	2025-12-20 20:08:05.572524	\N	3	0	0	0	0	0	1	0	0	0	1	1	0	0	0	initiated	1	{}
comp-006	Kinswoods	2026-01-09 14:46:07.168722	\N	3	0	0	0	0	0	1	0	0	0	1	1	0	0	0	completed	7	{}
comp-004	let Solutions PLC	2025-12-20 20:11:19.239667	\N	3	0	0	0	0	0	1	0	0	0	1	1	0	0	0	initiated	1	{}
comp-002	Alpha Solutions PLC	2025-12-18 13:22:56.339523	\N	4	3	1	1	1	0	2	1	2	3	2	1	14	1	0	initiated	1	{}
comp-005		2026-01-09 14:24:30.348462	\N	3	0	0	0	0	0	1	0	0	0	1	1	0	0	0	initiated	1	{}
\.


--
-- Data for Name: company_profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.company_profiles (id, company_id, company_name, legal_name, registration_number, physical_address, default_currency, industry, business_model, pricing_tier, company_logo, tin_document, business_license, trade_license, status, created_at, updated_at) FROM stdin;
1	comp-002	Alpha Solutions PLC	fwe	we	rew	ETB	Furniture Manufacturing	Mixed	tier-01	\N	\N	\N	\N	Trial	2025-12-18 13:22:56.344357	2025-12-18 13:22:56.344357
2	comp-003	let Solutions PLC	fwe	we	rew	ETB	Furniture Manufacturing	Mixed	tier-01	\N	\N	\N	\N	Trial	2025-12-20 20:08:05.575743	2025-12-20 20:08:05.575743
3	comp-004	let Solutions PLC	fwe	we	rew	ETB	Furniture Manufacturing	Mixed	tier-01	\N	\N	\N	\N	Trial	2025-12-20 20:11:19.242964	2025-12-20 20:11:19.242964
4	comp-004	let Solutions PLC	fwe	we	rew	ETB	Furniture Manufacturing	Mixed	tier-01	\N	\N	\N	\N	Active	2026-01-09 00:28:49.037286	2026-01-09 00:28:49.037286
5	comp-002	Alpha Solutions PLC	fwe	we	rew	ETB	Furniture Manufacturing	Mixed	tier-01	\N	\N	\N	\N	Deactivated	2026-01-09 01:57:53.503009	2026-01-09 01:57:53.503009
6	comp-003	let Solutions PLC	fwe	we	rew	ETB	Furniture Manufacturing	Mixed	tier-01	\N	\N	\N	\N	Deactivated	2026-01-09 01:57:56.855298	2026-01-09 01:57:56.855298
7	comp-002	Alpha Solutions PLC	fwe	we	rew	ETB	Furniture Manufacturing	Mixed	tier-01	\N	\N	\N	\N	Active	2026-01-09 01:58:59.06764	2026-01-09 01:58:59.06764
8	comp-002	Alpha Solutions PLC	fwe	we	rew	ETB	Furniture Manufacturing	Mixed	tier-01	\N	\N	\N	\N	Deactivated	2026-01-09 02:26:59.883092	2026-01-09 02:26:59.883092
9	comp-003	let Solutions PLC	fwe	we	rew	ETB	Furniture Manufacturing	Mixed	tier-01	\N	\N	\N	\N	Active	2026-01-09 02:27:02.691976	2026-01-09 02:27:02.691976
10	comp-002	Alpha Solutions PLC	fwe	we	rew	ETB	Furniture Manufacturing	Mixed	tier-01	\N	\N	\N	\N	Active	2026-01-09 02:27:28.863847	2026-01-09 02:27:28.863847
12	comp-006	Kinswoods	\N	\N	\N	\N	Furniture Manufacturing	\N	tier-01	C:\\Users\\Yabetse\\Desktop\\test\\START\\src\\uploads\\companyProfiles\\1767959175047-Gemini_Generated_Image_vs869ovs869ovs86.png	\N	\N	\N	Trial	2026-01-09 14:46:07.347394	2026-01-09 14:46:15.067385
\.


--
-- Data for Name: compensation_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.compensation_settings (company_id, employee_id, base_salary, pay_frequency, bank_name, bank_account, payroll_data, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: currencies; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.currencies (company_id, id, code, name, symbol, is_base_currency, decimal_places, last_updated, updated_by) FROM stdin;
\.


--
-- Data for Name: currency_exchange_rates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.currency_exchange_rates (id, company_id, currency_id, rate_date, rate, to_currency, created_at) FROM stdin;
\.


--
-- Data for Name: customer_profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.customer_profiles (id, company_id, customer_id, customer_type, name, contact_name, contact_phone, job_title, email, phone, billing_address, shipping_address, tin_number, photo_url, created_at, updated_at, gender, birthday, latitude, longitude) FROM stdin;
2	comp-002	CUS-02	Individual	Yabets mebratu	\N	\N	\N	aisha.wew@example.com	+251975698689	2PMP+83X	asdasd	12312312312312	http://localhost:5001/uploads/Alpha_Solutions_PLC/customers/1767529315975-ic_notification.png	2026-01-04 15:21:55.98438	2026-01-04 15:34:56.152016	Male	2026-01-04	9.03384538	38.73209454
1	comp-002	CUS-01	Individual	John Doe	\N	\N	\N	aisha.demisse@example.com	+251949134450	Meskel Flower, Addis Ababa	Meskel Flower, Addis Ababa	asdasd	/uploads/Alpha_Solutions_PLC/customers/1767861588449-NotebookLM Mind Map.png	2026-01-04 15:15:28.856487	2026-01-08 11:39:48.601276	Female	2026-01-06	9.02547464	38.73080692
3	comp-002	CUS-03	Individual	Yabets Mebratu	\N	\N	\N	test@123.as	+251982354345	merkato	asdasad	103243423	http://localhost:5001/uploads/Alpha_Solutions_PLC/customers/1767884988111-ChatGPT%20Image%20Dec%2010,%202025,%2001_15_52%20AM.png	2026-01-08 18:09:48.458216	2026-01-08 18:30:56.413817	Male	2026-01-04	9.03547712	38.73707640
\.


--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.customers (id, company_id, customer_id, created_at, password_hash) FROM stdin;
1	comp-002	CUS-01	2026-01-04 15:15:28.856487	0
2	comp-002	CUS-02	2026-01-04 15:21:55.98438	0
3	comp-002	CUS-03	2026-01-08 18:09:48.458216	123
\.


--
-- Data for Name: departments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.departments (id, company_id, department_id, name, description, created_at, updated_at) FROM stdin;
2	comp-002	DEPT-333274	test	hi	2025-12-18 15:52:13.278592	2025-12-18 15:52:13.278592
5	comp-002	DEPT-716852	Marketing	market the flow	2026-01-08 00:35:16.929679	2026-01-08 00:35:16.929679
\.


--
-- Data for Name: designs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.designs (id, company_id, design_id, design_name, description, status, tags, image_url, image_urls, metadata, reviewer_notes, created_by, created_at, updated_at, product_id) FROM stdin;
1	comp-002	DSG-1767778394026-PZXA	test	tesdasd	Active	\N	/uploads/Alpha_Solutions_PLC/products/1767778393986-Untitled.glb	{/uploads/Alpha_Solutions_PLC/products/1767778393986-Untitled.glb}	\N	[{"note": null, "created_at": "2026-01-07T09:36:46.200Z", "reviewer_id": null, "reviewer_name": null}, {"note": null, "created_at": "2026-01-07T09:36:48.206Z", "reviewer_id": null, "reviewer_name": null}]	\N	2026-01-07 12:33:14.027008	2026-01-07 12:36:48.207392	\N
2	comp-002	DSG-1767779776061-NT3E	yabets	dsadas	Draft	{test,123,45645}	/uploads/Alpha_Solutions_PLC/products/1767779775980-test.glb	{/uploads/Alpha_Solutions_PLC/products/1767779775980-test.glb}	\N	[]	\N	2026-01-07 12:56:16.061061	2026-01-07 12:56:16.061061	\N
3	comp-002	DSG-1767783862955-MAPA	aASF	ETD	Draft	{new,123}	/uploads/Alpha_Solutions_PLC/products/1767783862731-Untitled.glb	{/uploads/Alpha_Solutions_PLC/products/1767783862731-Untitled.glb,/uploads/Alpha_Solutions_PLC/products/1767783862781-Untitled.skp}	\N	[]	\N	2026-01-07 14:04:22.955744	2026-01-07 14:04:22.955744	\N
\.


--
-- Data for Name: dynamic_bom_rules; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dynamic_bom_rules (company_id, rule_id, product_id, name, description, priority, status, conditions, actions, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: employee_contractor_details; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employee_contractor_details (id, employment_detail_id, start_date, end_date, reports_to, deputy_manager) FROM stdin;
\.


--
-- Data for Name: employee_emergency_contacts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employee_emergency_contacts (id, company_id, employee_id, contact_name, relationship, phone, national_id_number, national_id_attachment, created_at, updated_at) FROM stdin;
21	comp-002	EMP-002	asdsad	asdas	wrqweqwe	12	\N	2026-01-08 00:24:59.099223	\N
23	comp-002	EMP-003	Yabets Mebratu	asdas	wrqweqwe	\N	\N	2026-01-08 18:22:19.977836	\N
\.


--
-- Data for Name: employee_employment_details; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employee_employment_details (id, company_id, employee_id, effective_from, work_location, department, job_title, hire_date, employee_type, base_salary, pay_frequency, bank_name, bank_account_number, contract_type, reports_to, deputy_manager, created_at, updated_at, department_id, job_id, job_level_id, job_level_name) FROM stdin;
1	comp-002	EMP-002	2025-12-20	la	test	3D designer	2025-12-05	full_time	3000.00	Monthly	cbe	1000234567	Permanent	EMP-002	\N	2025-12-20 21:05:59.738608	2026-01-08 00:24:59.099223	DEPT-333274	JOB-522946	LVL-622694	Designer
5	comp-002	EMP-002	2026-01-07	la	test	3D designer	2025-12-05	full_time	3000.00	Monthly	cbe	1000234567	Permanent	EMP-002	\N	2026-01-07 20:11:12.038902	2026-01-08 00:24:59.099223	DEPT-333274	JOB-522946	LVL-622694	Designer
2	comp-002	EMP-003	2026-01-07	la	test	3D designer	2025-12-30	full_time	2314.00	Monthly	cbe	10000345729	Permanent	\N	\N	2026-01-07 19:32:20.392107	2026-01-08 18:22:19.977836	DEPT-333274	JOB-522946	LVL-638684	Senior Designer 
3	comp-002	EMP-003	2026-01-07	la	test	3D designer	2025-12-30	full_time	2314.00	Monthly	cbe	10000345729	Permanent	\N	\N	2026-01-07 19:44:18.784361	2026-01-08 18:22:19.977836	DEPT-333274	JOB-522946	LVL-638684	Senior Designer 
4	comp-002	EMP-003	2026-01-07	la	test	3D designer	2025-12-30	full_time	2314.00	Monthly	cbe	10000345729	Permanent	\N	\N	2026-01-07 19:44:28.524036	2026-01-08 18:22:19.977836	DEPT-333274	JOB-522946	LVL-638684	Senior Designer 
\.


--
-- Data for Name: employee_full_time_details; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employee_full_time_details (id, employment_detail_id, contract_type, reports_to, deputy_manager) FROM stdin;
1	1	Permanent	EMP-002	EMP-002
2	2	Fixed-term	EMP-001	EMP-002
\.


--
-- Data for Name: employee_leave_balances; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employee_leave_balances (id, company_id, employee_id, leave_type, leave_type_key, total_days, remaining_days, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: employee_part_time_details; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employee_part_time_details (id, employment_detail_id, part_time_interval) FROM stdin;
\.


--
-- Data for Name: employee_part_time_schedule; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employee_part_time_schedule (id, employment_detail_id, week_number, day_of_week, start_time, end_time) FROM stdin;
\.


--
-- Data for Name: employee_skills_certifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employee_skills_certifications (id, company_id, employee_id, skill_name, certification_name, issued_by, expiry_date, attachment, created_at, updated_at) FROM stdin;
46	comp-002	EMP-002	fsdfsdf	\N	\N	\N	\N	2026-01-08 00:24:59.099223	\N
47	comp-002	EMP-002	\N	\\asd\\zs	sdf	2025-11-30	\N	2026-01-08 00:24:59.099223	\N
51	comp-002	EMP-003	Winner Mentality	\N	\N	\N	\N	2026-01-08 18:22:19.977836	\N
52	comp-002	EMP-003	loser	\N	\N	\N	\N	2026-01-08 18:22:19.977836	\N
53	comp-002	EMP-003	\N	\\asd\\zs	sdf	2025-12-30	\N	2026-01-08 18:22:19.977836	\N
\.


--
-- Data for Name: employees; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employees (company_id, employee_id, name, email, phone_number, profile_photo_url, date_of_birth, gender, nationality, marital_status, national_id_number, national_id_attachment, address, status, created_at, updated_at) FROM stdin;
comp-002	EMP-002	Charlie Chaplin	aisha.demisse@example.com	949134450	/uploads/Alpha_Solutions_PLC/employees/1767821099072-duck.png	2025-11-24	Male	Ethiopian	Single	98	\N	Bole Road, Addis Ababa	active	2025-12-20 21:05:59.738608	2026-01-08 00:57:26.33411
comp-002	EMP-003	Yabets Mebratu	abeltamrat@gmail.com	+251949234556	\N	2025-12-29	Male	Ethiopian	Single	123	\N	merkato	active	2026-01-07 19:32:20.392107	2026-01-08 18:22:19.977836
\.


--
-- Data for Name: financial_periods; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.financial_periods (id, company_id, period_id, period_name, start_date, end_date, status, closing_date, closed_by, created_at, updated_at) FROM stdin;
1	comp-002	FP202501	January 2025	2025-01-01	2025-01-31	Closed	2025-12-30	System (Auto-Close)	2025-12-30 00:25:51.743619	2025-12-30 00:40:41.941309
4	comp-002	FP202504	April 2025	2025-04-01	2025-04-30	Future	\N	\N	2025-12-31 09:43:15.297811	2025-12-31 09:43:15.297811
3	comp-002	FP202503	March 2025	2025-03-01	2025-03-31	Closed	2025-12-31	USR-03	2025-12-31 09:43:12.103703	2025-12-31 09:43:27.000394
2	comp-002	FP202502	February 2025	2025-02-01	2025-02-28	Open	\N	\N	2025-12-30 00:30:17.637147	2025-12-31 09:44:03.177195
\.


--
-- Data for Name: finished_products; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.finished_products (company_id, finished_product_id, product_id, product_name, sku, quantity, location, lot_number, serial_number, cost_price, selling_price, materials_used, status, uom, tags, image_url, image_urls, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: fiscal_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.fiscal_settings (company_id, fiscal_year_start_month, created_at, updated_at) FROM stdin;
comp-002	3	2025-12-30 00:43:47.329751	2025-12-30 00:43:47.329751
\.


--
-- Data for Name: job_levels; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.job_levels (id, company_id, department_id, job_id, level_id, level_name, level_order, promotion_condition, min_salary, max_salary, created_at, updated_at) FROM stdin;
2	comp-002	DEPT-333274	JOB-522946	LVL-586085	Junior 3D Designer	1	test birr	5000.00	10000.00	2026-01-07 18:09:46.462015	2026-01-07 18:09:46.462015
3	comp-002	DEPT-333274	JOB-522946	LVL-622694	Designer	2	\N	50000.00	40000.00	2026-01-07 18:10:22.903135	2026-01-07 18:10:22.903135
4	comp-002	DEPT-333274	JOB-522946	LVL-638684	Senior Designer 	3	\N	\N	\N	2026-01-07 18:10:38.985949	2026-01-07 18:10:38.985949
6	comp-002	DEPT-716852	JOB-743097	LVL-771825	Junior Sales	1	\N	3000.00	5000.00	2026-01-08 00:36:11.938363	2026-01-08 00:36:11.938363
7	comp-002	DEPT-716852	JOB-743097	LVL-797300	Sales	2	\N	5000.00	6500.00	2026-01-08 00:36:37.468668	2026-01-08 00:36:37.468668
8	comp-002	DEPT-716852	JOB-743097	LVL-817457	Advanced Sales	3	\N	8900.00	10000.00	2026-01-08 00:36:57.575593	2026-01-08 00:36:57.575593
\.


--
-- Data for Name: jobs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.jobs (id, company_id, department_id, job_id, title, description, salary_from, salary_to, created_at, updated_at) FROM stdin;
3	comp-002	DEPT-333274	JOB-522946	3D designer	design 3d	\N	\N	2025-12-18 16:12:03.108249	2025-12-18 16:12:03.108249
5	comp-002	DEPT-716852	JOB-743097	Sales	sells a material for consumer	\N	\N	2026-01-08 00:35:43.168034	2026-01-08 00:35:43.168034
\.


--
-- Data for Name: journal_entries; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.journal_entries (company_id, journal_id, journal_number, journal_date, description, status, created_at, updated_at, source_module, source_ref_id) FROM stdin;
\.


--
-- Data for Name: journal_lines; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.journal_lines (company_id, journal_id, line_number, account_id, description, debit, credit, created_at) FROM stdin;
\.


--
-- Data for Name: journal_mappings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.journal_mappings (id, company_id, event_type, debit_account_id, credit_account_id, amount_formula, description_template, created_at) FROM stdin;
\.


--
-- Data for Name: leads; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.leads (company_id, customer_id, lead_id, lead_type, name, primary_phone, email, address, contact_person_name, contact_person_number, contact_person_job, created_at) FROM stdin;
comp-002	CUS-01	LEAD-01	Individual	John Doe	+251949134450	aisha.demisse@example.com	Meskel Flower, Addis Ababa	\N	\N	\N	2025-12-20 20:33:32.53515
\.


--
-- Data for Name: leads_attachments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.leads_attachments (id, company_id, lead_id, file_url, description, uploaded_at) FROM stdin;
1	comp-002	LEAD-01	/uploads/default/leads/1767526522460-ERP .pdf	hi it is a test	2026-01-04 14:35:22.488491
\.


--
-- Data for Name: leads_profile; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.leads_profile (id, company_id, lead_id, assigned_to, lead_source, referred_by, status, priority, service_requested, notes, created_at, updated_at) FROM stdin;
1	comp-002	LEAD-01	Liya - Designer	Referral	sdfsdf	Contacted	Medium	Commercial Seating	asdds	2025-12-20 20:33:32.53515	2026-01-08 18:34:58.50923
\.


--
-- Data for Name: leave_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.leave_requests (id, company_id, employee_id, leave_type, start_date, end_date, reason, approver_comments, status, created_by, created_at, updated_at) FROM stdin;
1	comp-002		sick	2025-12-17	2025-12-23	sdadasdas	\N	Pending	\N	2025-12-20 23:57:48.462166	2025-12-20 23:57:48.462166
\.


--
-- Data for Name: ledger_balances; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ledger_balances (company_id, account_id, balance, updated_at) FROM stdin;
\.


--
-- Data for Name: ledger_entries; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ledger_entries (id, company_id, journal_id, journal_line_number, posting_date, account_id, debit, credit, amount, running_balance, description, created_at) FROM stdin;
\.


--
-- Data for Name: liabilities; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.liabilities (company_id, id, name, type, creditor, amount, due_date, status, created_at, updated_at) FROM stdin;
comp-002	liab-1767024764011	Basic	Taxes Payable	asdsad	123.00	2025-12-16	Current	2025-12-29 19:12:44.012247	2025-12-29 19:12:44.012247
\.


--
-- Data for Name: loans; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.loans (company_id, id, name, lender, original_amount, outstanding_balance, interest_rate, term_in_months, start_date, next_payment_date, status, created_at, updated_at) FROM stdin;
comp-002	loan-1767023707811	sdsdf	asdas	1000.00	1000.00	1.0000	12	2025-12-29	\N	Active	2025-12-29 18:55:07.819282	2025-12-29 18:55:07.819282
comp-002	loan-1767024512921	onion	asdas	34.00	34.00	4.0000	12	2025-12-29	\N	Active	2025-12-29 19:08:32.922291	2025-12-29 19:08:32.922291
\.


--
-- Data for Name: locations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.locations (id, company_id, name, address, contact, operational_hours, created_at, updated_at, lat, lon) FROM stdin;
3	comp-004	Wood Glue	Bole Road, Addis Ababa	zdfsd	asd	2025-12-20 20:11:19.334212	2025-12-20 20:11:19.334212	\N	\N
1	comp-002	la	la	la	\N	2025-12-18 13:22:56.490966	2025-12-18 13:22:56.490966	\N	\N
2	comp-003	test	test	test	\N	2025-12-20 20:08:05.615005	2025-12-20 20:08:05.615005	\N	\N
4	comp-006	Main Worshop	Ghana Street, Urael, Bole, Addis Ababa, 2332, Ethiopia	yabets	12pm	2026-01-09 14:46:49.124406	2026-01-09 14:46:49.124406	\N	\N
\.


--
-- Data for Name: login_sessions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.login_sessions (id, email, role, gps_lat, gps_lon, created_at) FROM stdin;
1	a@a.a	sub_admin	8.9325568	38.7678208	2025-12-18 13:23:42.977755
2	a@a.a	sub_admin	8.9325568	38.7678208	2025-12-19 23:42:44.072624
3	a@a.a	sub_admin	8.9325568	38.7678208	2025-12-20 12:28:46.68894
4	a@a.a	sub_admin	1.2921	36.8219	2025-12-20 18:43:26.144601
5	ya@a.a	sub_admin	8.9325568	38.7678208	2025-12-21 00:17:53.544569
6	asd@asdq.xs	owner	1.2921	36.8219	2025-12-21 00:18:37.357647
7	a@a.a	sub_admin	1.2921	36.8219	2025-12-29 15:25:33.817046
8	a@a.a	sub_admin	8.9161728	38.7678208	2025-12-30 00:53:42.066643
9	a@a.a	sub_admin	8.885894	38.810203	2025-12-31 09:35:40.043018
10	a@a.a	sub_admin	1.2921	36.8219	2026-01-04 13:27:30.550024
11	a@a.a	sub_admin	1.2921	36.8219	2026-01-04 13:51:07.207377
12	a@a.a	sub_admin	1.2921	36.8219	2026-01-06 23:55:13.688217
13	a@a.a	sub_admin	1.2921	36.8219	2026-01-07 11:56:55.422555
14	a@a.a	sub_admin	9.0013696	38.780928	2026-01-07 23:57:08.698237
15	a@a.a	sub_admin	9.0090457	38.8960869	2026-01-08 11:58:35.031299
16	abeltamrat@gmail.com	staff	1.2921	36.8219	2026-01-08 14:51:31.372199
17	abeltamrat@gmail.com	staff	9.0013696	38.780928	2026-01-08 15:02:13.543588
18	abeltamrat@gmail.com	staff	9.0013696	38.780928	2026-01-08 15:04:57.378104
19	abeltamrat@gmail.com	staff	9.0013696	38.780928	2026-01-08 15:09:42.155231
20	abeltamrat@gmail.com	staff	9.0013696	38.780928	2026-01-08 15:10:42.79982
21	abel@a.a	owner	1.2921	36.8219	2026-01-08 17:42:12.145254
22	abeltamrat@gmail.com	staff	9.0046464	38.7678208	2026-01-08 17:54:03.213138
23	abeltamrat@gmail.com	staff	9.0046464	38.7678208	2026-01-08 17:55:37.942998
24	admin@system.internal	owner	0	0	2026-01-09 00:48:55.057669
25	admin@system.internal	owner	0	0	2026-01-09 00:48:58.898429
26	admin@system.internal	owner	0	0	2026-01-09 00:49:52.702674
27	admin@system.internal	owner	0	0	2026-01-09 00:50:15.678543
28	admin@system.internal	owner	0	0	2026-01-09 00:53:45.847757
29	admin@system.internal	owner	0	0	2026-01-09 01:58:32.272276
30	abel@a.a	owner	1.2921	36.8219	2026-01-09 02:14:07.267744
31	abel@a.a	owner	1.2921	36.8219	2026-01-09 02:23:32.307465
32	admin@system.internal	owner	0	0	2026-01-09 02:25:25.498346
33	admin@system.internal	owner	0	0	2026-01-09 02:25:39.338513
34	admin@system.internal	owner	0	0	2026-01-09 02:27:03.361311
35	admin@system.internal	owner	0	0	2026-01-09 02:27:10.557533
36	admin@system.internal	owner	0	0	2026-01-09 02:27:29.93437
37	admin@system.internal	owner	0	0	2026-01-09 02:27:41.594309
38	admin@system.internal	owner	0	0	2026-01-09 02:27:59.93656
39	admin@system.internal	owner	0	0	2026-01-09 02:35:16.692125
40	admin@system.internal	owner	0	0	2026-01-09 02:35:39.290766
41	admin@system.internal	owner	0	0	2026-01-09 11:07:30.288993
42	abel@a.a	owner	1.2921	36.8219	2026-01-09 19:25:48.241085
43	abel@a.a	owner	8.9530009	38.792141	2026-01-10 09:26:37.477182
\.


--
-- Data for Name: maintenance_records; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.maintenance_records (id, company_id, maintenance_type, related_type, related_id, maintenance_date, description, cost, performed_by, notes, created_at, updated_at) FROM stdin;
1	comp-002	Corrective	fixed_asset	ASSET-001	2026-01-05	asasd	500.00	Yabets	asdasd	2026-01-07 20:07:38.980938+03	\N
\.


--
-- Data for Name: offboarding_processes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.offboarding_processes (id, company_id, process_id, employee_id, template_id, start_date, status, tasks, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: offboarding_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.offboarding_templates (id, company_id, template_id, name, description, tasks, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: onboarding_processes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.onboarding_processes (id, company_id, process_id, employee_id, template_id, employee_name, employee_department, template_name, start_date, status, tasks, created_at, updated_at) FROM stdin;
1	comp-002	PROC-1766259583136	EMP-002	1	Charlie Chaplin	test	Templete for its	2025-12-20	in_progress	[{"name": "getting there pc", "status": "pending", "dueDate": "2025-12-21", "documents": [], "assignedTo": "IT", "completionDate": null, "dueDateOffsetDays": 1}]	2025-12-20 22:39:43.168758+03	2025-12-20 22:39:43.168758+03
\.


--
-- Data for Name: onboarding_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.onboarding_templates (id, company_id, template_id, name, description, tasks, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_items (id, company_id, order_id, quote_id, product_name, quantity, unit_price, description, created_at, updated_at) FROM stdin;
3	comp-002	ORD-002	QUO-001	qweas	12	1000.00	\N	2026-01-07 23:47:30.156094	2026-01-07 23:47:30.156094
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, company_id, order_id, quote_id, lead_id, status, order_date, notes, delivery_date, delivery_address, total_amount, created_at, updated_at) FROM stdin;
2	comp-002	ORD-002	QUO-001	LEAD-01	Confirmed	2026-01-07	asd	2026-01-19	Meskel Flower, Addis Ababa	12000.00	2026-01-07 21:08:33.14174	2026-01-07 23:47:30.156094
\.


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payments (id, company_id, billing_contact_name, billing_email, billing_address, payment_method, payment_details, created_at, updated_at, status, amount, currency, pricing_tier_id, pricing_version, transaction_reference, proof_url, starts_at, expires_at, reviewed_by, rejection_reason, duration_months) FROM stdin;
1	comp-002	fasdf	abel@gmail.com	aaa	Telebirr	dfg	2025-12-18 13:22:56.389468	2025-12-18 13:22:56.389468	initiated	0.00	ETB	\N	\N	\N	\N	\N	\N	\N	\N	1
2	comp-003	fasdf	abel@gmail.com	xdaszd	Bank Transfer	zsczx	2025-12-20 20:08:05.600357	2025-12-20 20:08:05.600357	initiated	0.00	ETB	\N	\N	\N	\N	\N	\N	\N	\N	1
3	comp-004	fasdf	abel@gmail.com	xdaszd	Bank Transfer	zsczx	2025-12-20 20:11:19.314481	2025-12-20 20:11:19.314481	initiated	0.00	ETB	\N	\N	\N	\N	\N	\N	\N	\N	1
6	comp-006	Yabets Mebratu	sdfasd@a.s	merkato	Bank Transfer	\N	2026-01-09 14:50:04.946589	2026-01-09 19:57:49.468153	rejected	123.00	ETB	tier-01	1	\N	C:\\Users\\Yabetse\\Desktop\\test\\START\\src\\uploads\\Kinswoods\\payments\\1767959404863-ChatGPT Image Dec 10, 2025, 01_15_52 AM.png	\N	\N	\N	insufficent balance\n	1
\.


--
-- Data for Name: payroll_postings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payroll_postings (id, company_id, pay_period, total_cost, posting_date, gross_pay, net_pay, employee_taxes, employer_taxes, created_at) FROM stdin;
\.


--
-- Data for Name: payroll_runs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payroll_runs (id, company_id, pay_period, gross_pay, total_tax, net_pay, status, metadata, created_at) FROM stdin;
\.


--
-- Data for Name: payslips; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payslips (id, company_id, payroll_run_id, employee_id, gross_pay, taxes, net_pay, data, created_at) FROM stdin;
\.


--
-- Data for Name: performance_feedback; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.performance_feedback (id, company_id, feedback_id, from_employee_id, to_employee_id, date, type, content, metadata, created_at) FROM stdin;
\.


--
-- Data for Name: performance_reviews; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.performance_reviews (id, company_id, review_id, employee_id, reviewer_id, review_date, period_start, period_end, ratings, goals, development_plan, overall_rating, overall_comments, attachments, summary, details, created_at, updated_at) FROM stdin;
1	comp-002	PR-39b041e9-d56a-409a-ab9b-6d7951b3b53a	EMP-002	current-user-id	2025-12-20	2025-12-24	2025-12-16	{"teamwork": {"rating": "3", "comments": "fgdfg"}, "innovation": {"rating": "4", "comments": "XCCGf"}, "leadership": {"rating": "3", "comments": "ASD"}, "adaptability": {"rating": "2", "comments": "AS"}, "communication": {"rating": "3", "comments": "dsfsd"}, "job_knowledge": {"rating": "4", "comments": "dsfsdf"}, "problem_solving": {"rating": "4", "comments": "dfsdf"}}	[{"status": "In Progress", "description": "dfgdf"}]	dsfs	2	dfg	[]	\N	\N	2025-12-20 23:04:22.796119	2025-12-20 23:04:22.796119
\.


--
-- Data for Name: permissions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.permissions (id, company_id, name, description, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: pricing_tier_versions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pricing_tier_versions (id, tier_id, version, monthly_price, annual_price, included_users, total_customer, total_leads, created_at, updated_at) FROM stdin;
1	tier-01	1	123.00	123.00	12	123.00	123.00	2025-12-18 13:20:04.175	2025-12-18 13:20:04.175
\.


--
-- Data for Name: pricing_tiers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pricing_tiers (tier_id, name, created_at) FROM stdin;
tier-01	Wood Glue	2025-12-18 13:20:04.174633
\.


--
-- Data for Name: product_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_categories (company_id, category_id, name, parent_category_id) FROM stdin;
\.


--
-- Data for Name: product_costing_rules; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_costing_rules (id, company_id, rule_id, type, category, rate, unit, description, effective_start_date, effective_end_date, status, created_at, updated_at) FROM stdin;
1	comp-002	RULE-8C069404	labor	Labor1	123.00	Per Unit	asdasd	2026-01-06	\N	Active	2026-01-06 23:57:27.032875	2026-01-06 23:57:27.032875
2	comp-002	RULE-6A3E750D	labor	Labor1	123.00	Per Unit	asdasd	2026-01-06	\N	Active	2026-01-06 23:57:28.14633	2026-01-06 23:57:28.14633
3	comp-002	RULE-F6C8AFA9	labor	asdas21	21.00	Per Hour		2026-01-06	\N	Active	2026-01-06 23:59:01.952947	2026-01-06 23:59:01.952947
4	comp-002	RULE-962529DF	labor	asdsd	123.00	Per Hour	asdasdasd	2026-01-09	\N	Active	2026-01-10 00:42:05.586352	2026-01-10 00:42:05.586352
5	comp-002	RULE-CA06E1AD	overhead	asdsdas	23123.00	Per Hour	asdasd	2026-01-09	\N	Active	2026-01-10 00:51:24.238361	2026-01-10 00:51:24.238361
\.


--
-- Data for Name: product_nesting_job_parts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_nesting_job_parts (id, company_id, job_id, part_id, quantity_to_nest) FROM stdin;
\.


--
-- Data for Name: product_nesting_jobs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_nesting_jobs (id, company_id, job_id, name, material_id, status, last_optimized, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: product_nesting_layouts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_nesting_layouts (id, company_id, layout_id, job_id, sheet_index, yield_percentage, waste_percentage, status, visual_parts, generated_date) FROM stdin;
\.


--
-- Data for Name: product_nesting_materials; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_nesting_materials (id, company_id, material_id, name, width, height, unit, cost_per_sq_unit, created_at) FROM stdin;
\.


--
-- Data for Name: product_nesting_parts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_nesting_parts (id, company_id, part_id, name, width, height, unit, created_at) FROM stdin;
\.


--
-- Data for Name: product_offcuts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_offcuts (id, company_id, offcut_id, material_id, width, height, unit, status, origin_job_id, reserved_for_job_id, consumed_by_job_id, area, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: product_profile; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_profile (id, company_id, product_id, description, specifications, media, image_url, created_at, updated_at) FROM stdin;
1	comp-002	PRD-1767775140175-D2TA	asass	[{"id":"A-1767777565595-EPMWS","name":"test","type":"range","description":"asdasd","min":12,"max":23,"unit":"cm"}]	["/uploads/Alpha_Solutions_PLC/products/1767778188557-ChatGPT Image Dec 10, 2025, 01_15_52 AM.png"]	/uploads/Alpha_Solutions_PLC/products/1767778188557-ChatGPT Image Dec 10, 2025, 01_15_52 AM.png	2026-01-07 11:53:50.50574	2026-01-07 12:29:48.638354
\.


--
-- Data for Name: product_variants; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_variants (id, company_id, variant_id, product_id, sku, attributes, price, media, stock, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.products (company_id, product_id, product_name, sku, category_id, status, uom, product_type, cost_price, price, stock, description, tags, length, width, height, dimension_unit, category, weight_value, weight_unit, created_at, updated_at) FROM stdin;
comp-002	PRD-1767775140175-D2TA	test	test	\N	Active	Each	customizable	0.00	0.00	2	asass	{new,123}	2.00	12.00	14.00	cm	Accent Chairs	123.00	kg	2026-01-07 11:39:00.175654	2026-01-08 12:26:56.774021
\.


--
-- Data for Name: project_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.project_items (id, company_id, project_id, name, description, status, assignee_id, due_date, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: project_team_members; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.project_team_members (id, company_id, project_id, employee_id, role_or_skill_tags) FROM stdin;
2	comp-002	PRJ-002	EMP-002	test
\.


--
-- Data for Name: project_tool_assignments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.project_tool_assignments (id, company_id, project_id, tool_id, assigned_employee_id, start_date, end_date, start_time, end_time, status, notes) FROM stdin;
\.


--
-- Data for Name: project_uploaded_files; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.project_uploaded_files (id, company_id, project_id, file_name, file_url, uploaded_at) FROM stdin;
\.


--
-- Data for Name: projects; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.projects (id, company_id, project_id, name, type, linked_sales_order_id, customer, manager_id, department, description, status, start_date, due_date, priority_level, production_location, delivery_location, linked_showroom_or_project_site, linked_design_file_template_id, linked_products, bill_of_materials_version, custom_requirements_uploads, role_or_skill_tags, required_tool_types, tool_quantity_reservation_window, trigger_material_request, estimated_labor_cost, estimated_overhead, estimated_profit_margin, payment_received_deposit_status, qc_checkpoints, qc_responsible_employee_id, known_risks_warnings, notes_instructions, customer_comments, design_approval_needed, approval_chain, budget, progress, created_at, updated_at) FROM stdin;
2	comp-002	PRJ-002	test	Customer Order	\N	John Doe	\N	HR	qweas	Draft	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	12000	3	2026-01-08 00:04:49.34554	2026-01-08 00:04:49.34554
\.


--
-- Data for Name: quote_attachments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.quote_attachments (id, company_id, quote_id, file_url, description, uploaded_at) FROM stdin;
\.


--
-- Data for Name: quote_item_attachments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.quote_item_attachments (id, company_id, quote_item_id, file_url, file_type, description, uploaded_at) FROM stdin;
\.


--
-- Data for Name: quote_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.quote_items (id, company_id, quote_id, name, quantity, unit_price, description, created_at, updated_at) FROM stdin;
1	comp-002	QUO-001	qweas	1	12.00	\N	2025-12-20 20:34:01.36568	2025-12-20 20:34:01.36568
\.


--
-- Data for Name: quotes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.quotes (company_id, lead_id, quote_id, service_inquired, discount_percent, tax_rate, expiration_date, internal_margin_percent, version, status, payment_terms, delivery_terms, created_at, updated_at) FROM stdin;
comp-002	LEAD-01	QUO-001	Commercial Seating	12.00	15.00	2025-12-26	12.00	1	Accepted	Net 30	Ex-Works	2025-12-20 20:34:01.36568	2025-12-20 20:34:01.36568
\.


--
-- Data for Name: raw_material_movements; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.raw_material_movements (movement_id, company_id, raw_material_id, movement_type, quantity, movement_date, source_document, supplier, destination_document, department_or_project, from_location, to_location, adjustment_type, adjustment_reason, notes, responsible_person, created_at) FROM stdin;
1	comp-002	RM-001	Inbound	12.00	2026-01-07	asdasd	SUP-1767544969531	\N	\N	\N	LA	\N	\N	\N	asdassadasd	2026-01-08 01:02:54.014265
\.


--
-- Data for Name: raw_materials; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.raw_materials (company_id, raw_material_id, name, category_id, uom, cost_price, minimum_stock, shelf_life, supplier_id, current_stock, location, created_at) FROM stdin;
comp-002	RM-001	Basic	cat-001	kg	500.00	1	2026-01-19	test	14	la	2026-01-04 19:43:40.815303
\.


--
-- Data for Name: raw_materials_profile; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.raw_materials_profile (id, company_id, raw_material_id, description, specifications, image_url, created_at, updated_at) FROM stdin;
1	comp-002	RM-001	\N	test123	http://localhost:5001/uploads/Alpha_Solutions_PLC/rawMaterials/1767823156811-Gemini_Generated_Image_vs869ovs869ovs86.png	2026-01-04 19:43:40.815303	2026-01-08 18:19:20.890516
\.


--
-- Data for Name: rbac; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.rbac (id, company_id, user_id, roles, created_at, updated_at) FROM stdin;
4	comp-002	USR-000004	["dfgdf"]	2026-01-08 15:56:29.781836	2026-01-08 15:56:29.781836
5	comp-002	USR-03	["Sub Admin"]	2026-01-08 17:49:47.978193	2026-01-08 17:49:47.978193
6	comp-002	USR-02	["dfgdf"]	2026-01-08 17:55:05.796479	2026-01-08 17:55:05.796479
\.


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.roles (id, company_id, name, permissions, created_at, updated_at) FROM stdin;
2	comp-002	Sub Admin	["tenant.update.all", "tenant.read.all", "users.read.all", "users.delete.all", "roles.update.all", "roles.delete.all", "roles.read.all", "users.update.all", "customers.delete.own_only", "customers.delete.all", "customers.update.all", "customers.create", "customers.read.own_only", "customers.update.own_only", "leads.delete.own_only", "leads.update.own_only", "leads.delete.all", "customers.read.all", "leads.update.all", "leads.create", "leads.read.all", "leads.read.own_only"]	2026-01-08 17:49:36.771377	2026-01-08 17:49:36.771377
1	comp-002	dfgdf	[]	2026-01-08 15:31:40.027357	2026-01-08 15:31:40.027357
\.


--
-- Data for Name: security_risk_scores; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.security_risk_scores (id, company_id, user_id, risk_score, last_incident_at, status, metadata, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: shift; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shift (id, shift_id, company_id, employee_id, shift_date, start_time, end_time, employee_name, type, location_name, notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: sms_queue; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sms_queue (id, company_id, message_id, recipients, message_body, status, created_by, created_at, sent_at, delivered_at, error_message) FROM stdin;
1	comp-002	MSG-1767890049525-95efa2bb	["+251949234556"]	sadsada asdsad	pending	USR-02	2026-01-08 19:34:09.526618	\N	\N	\N
\.


--
-- Data for Name: sms_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sms_settings (company_id, listener_api_key, is_active, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: sms_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sms_templates (id, company_id, name, content, variables, created_at, updated_at) FROM stdin;
1	comp-003	Order Confirmation	Your order #{order_id} has been confirmed. Thank you!	["order_id"]	2026-01-08 19:22:03.93836	2026-01-08 19:22:03.93836
2	comp-003	Payment Reminder	Hi {name}, your payment of {amount} is due on {date}.	["name", "amount", "date"]	2026-01-08 19:22:03.93836	2026-01-08 19:22:03.93836
3	comp-002	order conformation	sadsada asdsad	[]	2026-01-08 19:33:55.645311	2026-01-08 19:33:55.645311
\.


--
-- Data for Name: suppliers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.suppliers (company_id, supplier_id, name, contact_person, email, phone, address, status, payment_terms, contact_info, latitude, longitude, notes) FROM stdin;
comp-002	SUP-1767544969531	test	yabets	myabets3@gmail.com	+251975698689	2PMP+83X	Inactive	Net 7	\N	9.029585860030597	38.73864591121674	\N
\.


--
-- Data for Name: system_backups; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.system_backups (id, "timestamp", status, file_size, filename) FROM stdin;
1	2026-01-09 01:17:42.50503	Completed	0.7 MB	backup-2026-01-08T22-17-36-148Z.sql
2	2026-01-09 01:19:46.055681	Completed	0.7 MB	backup-2026-01-08T22-19-45-200Z.sql
3	2026-01-09 01:28:46.404612	Completed	0.7 MB	backup-2026-01-08T22-28-44-997Z.sql
4	2026-01-09 02:01:50.13647	Completed	0.7 MB	backup-2026-01-08T23-01-48-194Z.sql
5	2026-01-09 15:02:08.700754	Completed	0.7 MB	backup-2026-01-09T12-01-51-591Z.sql
6	2026-01-10 14:31:53.936308	Completed	0.8 MB	backup-2026-01-10T11-31-45-949Z.sql
\.


--
-- Data for Name: system_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.system_logs (id, "timestamp", level, message, context) FROM stdin;
1	2025-12-18 13:15:00.460414	WARN	Notification job: running...	{}
2	2025-12-18 13:15:00.46115	WARN	Notification job: done.	{}
3	2025-12-18 13:30:00.166648	WARN	Notification job: running...	{}
4	2025-12-18 13:30:00.173626	WARN	Notification job: done.	{}
5	2025-12-18 13:45:00.219148	WARN	Notification job: done.	{}
6	2025-12-18 13:45:00.226278	WARN	Notification job: running...	{}
7	2025-12-18 14:00:00.205657	WARN	Notification job: done.	{}
8	2025-12-18 14:00:00.206358	WARN	Notification job: running...	{}
9	2025-12-18 15:00:00.165565	WARN	Notification job: running...	{}
10	2025-12-18 15:00:00.18552	WARN	Notification job: done.	{}
11	2025-12-18 15:15:00.124495	WARN	Notification job: done.	{}
12	2025-12-18 15:15:00.133499	WARN	Notification job: running...	{}
13	2025-12-18 15:30:00.135256	WARN	Notification job: running...	{}
14	2025-12-18 15:30:00.160166	WARN	Notification job: done.	{}
15	2025-12-18 15:45:00.22961	WARN	Notification job: running...	{}
16	2025-12-18 15:45:00.230571	WARN	Notification job: done.	{}
17	2025-12-18 16:00:00.350714	WARN	Notification job: done.	{}
18	2025-12-18 16:00:00.356949	WARN	Notification job: running...	{}
19	2025-12-18 16:15:00.149592	WARN	Notification job: running...	{}
20	2025-12-18 16:15:00.272522	WARN	Notification job: done.	{}
21	2025-12-18 16:30:00.231632	WARN	Notification job: running...	{}
22	2025-12-18 16:30:00.234399	WARN	Notification job: done.	{}
23	2025-12-18 17:00:00.174135	WARN	Notification job: running...	{}
24	2025-12-18 17:00:00.188942	WARN	Notification job: done.	{}
25	2025-12-18 17:30:00.197347	WARN	Notification job: running...	{}
26	2025-12-18 17:30:00.207486	WARN	Notification job: done.	{}
27	2025-12-18 17:45:00.259228	WARN	Notification job: running...	{}
28	2025-12-18 17:45:00.262948	WARN	Notification job: done.	{}
29	2025-12-18 18:00:00.136704	WARN	Notification job: done.	{}
30	2025-12-18 18:00:00.144531	WARN	Notification job: running...	{}
31	2025-12-18 18:15:00.126256	WARN	Notification job: running...	{}
32	2025-12-18 18:15:00.141954	WARN	Notification job: done.	{}
33	2025-12-18 18:30:00.14632	WARN	Notification job: done.	{}
34	2025-12-18 18:30:00.14924	WARN	Notification job: running...	{}
35	2025-12-18 18:45:00.111408	WARN	Notification job: running...	{}
36	2025-12-18 18:45:00.116437	WARN	Notification job: done.	{}
37	2025-12-18 19:00:00.267537	WARN	Notification job: running...	{}
38	2025-12-18 19:00:00.296056	WARN	Notification job: done.	{}
39	2025-12-18 19:15:00.136431	WARN	Notification job: running...	{}
40	2025-12-18 19:15:00.138126	WARN	Notification job: done.	{}
41	2025-12-18 19:30:00.050335	WARN	Notification job: running...	{}
42	2025-12-18 19:30:00.12973	WARN	Notification job: done.	{}
43	2025-12-18 19:45:00.162896	WARN	Notification job: done.	{}
44	2025-12-18 19:45:00.177327	WARN	Notification job: running...	{}
45	2025-12-18 20:00:00.122754	WARN	Notification job: running...	{}
46	2025-12-18 20:00:00.143938	WARN	Notification job: done.	{}
47	2025-12-18 20:15:00.085405	WARN	Notification job: running...	{}
48	2025-12-18 20:15:00.109963	WARN	Notification job: done.	{}
49	2025-12-18 20:30:00.127502	WARN	Notification job: done.	{}
50	2025-12-18 20:30:00.139407	WARN	Notification job: running...	{}
52	2025-12-18 20:45:00.123682	WARN	Notification job: done.	{}
51	2025-12-18 20:45:00.123446	WARN	Notification job: running...	{}
53	2025-12-18 21:00:00.102307	WARN	Notification job: running...	{}
54	2025-12-18 21:00:00.106739	WARN	Notification job: done.	{}
55	2025-12-18 21:15:00.101779	WARN	Notification job: running...	{}
56	2025-12-18 21:15:00.110834	WARN	Notification job: done.	{}
57	2025-12-18 21:30:00.109175	WARN	Notification job: running...	{}
58	2025-12-18 21:30:00.115106	WARN	Notification job: done.	{}
59	2025-12-18 21:45:00.136243	WARN	Notification job: running...	{}
60	2025-12-18 21:45:00.150425	WARN	Notification job: done.	{}
61	2025-12-18 22:00:00.10908	WARN	Notification job: running...	{}
62	2025-12-18 22:00:00.10935	WARN	Notification job: done.	{}
63	2025-12-18 22:15:00.107669	WARN	Notification job: running...	{}
64	2025-12-18 22:15:00.115028	WARN	Notification job: done.	{}
65	2025-12-18 22:30:00.101965	WARN	Notification job: done.	{}
66	2025-12-18 22:30:00.125933	WARN	Notification job: running...	{}
67	2025-12-18 22:45:00.100166	WARN	Notification job: running...	{}
68	2025-12-18 22:45:00.133062	WARN	Notification job: done.	{}
69	2025-12-18 23:00:00.099058	WARN	Notification job: running...	{}
70	2025-12-18 23:00:00.131898	WARN	Notification job: done.	{}
71	2025-12-19 09:15:00.236464	WARN	Notification job: running...	{}
72	2025-12-19 09:15:00.245327	WARN	Notification job: done.	{}
74	2025-12-19 09:30:00.24132	WARN	Notification job: done.	{}
73	2025-12-19 09:30:00.2404	WARN	Notification job: running...	{}
75	2025-12-19 09:45:00.246941	WARN	Notification job: running...	{}
76	2025-12-19 09:45:00.24639	WARN	Notification job: done.	{}
77	2025-12-19 10:00:00.184879	WARN	Notification job: running...	{}
78	2025-12-19 10:00:00.195797	WARN	Notification job: done.	{}
79	2025-12-19 23:45:00.185408	WARN	Notification job: done.	{}
80	2025-12-19 23:45:00.202244	WARN	Notification job: running...	{}
81	2025-12-20 08:45:00.263605	WARN	Notification job: running...	{}
82	2025-12-20 08:45:00.269521	WARN	Notification job: done.	{}
83	2025-12-20 09:00:00.123255	WARN	Notification job: running...	{}
84	2025-12-20 09:00:00.133247	WARN	Notification job: done.	{}
85	2025-12-20 12:30:00.057529	WARN	Notification job: running...	{}
86	2025-12-20 12:30:00.151125	WARN	Notification job: done.	{}
87	2025-12-20 12:45:00.252286	WARN	Notification job: done.	{}
88	2025-12-20 12:45:00.26456	WARN	Notification job: running...	{}
89	2025-12-20 13:00:00.308634	WARN	Notification job: done.	{}
90	2025-12-20 13:00:00.320847	WARN	Notification job: running...	{}
91	2025-12-20 13:15:00.208238	WARN	Notification job: running...	{}
92	2025-12-20 13:15:00.235609	WARN	Notification job: done.	{}
93	2025-12-20 18:45:00.171457	WARN	Notification job: running...	{}
94	2025-12-20 18:45:00.179396	WARN	Notification job: done.	{}
95	2025-12-20 19:00:00.157878	WARN	Notification job: done.	{}
96	2025-12-20 19:00:00.1606	WARN	Notification job: running...	{}
97	2025-12-20 19:15:00.09297	WARN	Notification job: running...	{}
98	2025-12-20 19:15:00.097135	WARN	Notification job: done.	{}
99	2025-12-20 19:30:00.108886	WARN	Notification job: running...	{}
100	2025-12-20 19:30:00.133135	WARN	Notification job: done.	{}
101	2025-12-20 19:45:00.127948	WARN	Notification job: running...	{}
102	2025-12-20 19:45:00.156378	WARN	Notification job: done.	{}
103	2025-12-20 20:00:00.147091	WARN	Notification job: running...	{}
104	2025-12-20 20:00:00.148926	WARN	Notification job: done.	{}
105	2025-12-20 20:15:00.136642	WARN	Notification job: running...	{}
106	2025-12-20 20:15:00.139493	WARN	Notification job: done.	{}
107	2025-12-20 20:30:00.371472	WARN	Notification job: running...	{}
108	2025-12-20 20:30:00.398666	WARN	Notification job: done.	{}
109	2025-12-20 20:45:00.17856	WARN	Notification job: running...	{}
110	2025-12-20 20:45:00.199036	WARN	Notification job: done.	{}
111	2025-12-20 21:00:00.124194	WARN	Notification job: running...	{}
112	2025-12-20 21:00:00.133207	WARN	Notification job: done.	{}
113	2025-12-20 21:15:00.142856	WARN	Notification job: done.	{}
114	2025-12-20 21:15:00.142329	WARN	Notification job: running...	{}
115	2025-12-20 21:30:00.390897	WARN	Notification job: done.	{}
116	2025-12-20 21:30:00.39041	WARN	Notification job: running...	{}
117	2025-12-20 21:45:00.17331	WARN	Notification job: running...	{}
118	2025-12-20 21:45:00.184192	WARN	Notification job: done.	{}
119	2025-12-20 22:00:00.112453	WARN	Notification job: running...	{}
120	2025-12-20 22:00:00.116944	WARN	Notification job: done.	{}
121	2025-12-20 22:15:00.113596	WARN	Notification job: done.	{}
122	2025-12-20 22:15:00.117349	WARN	Notification job: running...	{}
123	2025-12-20 22:30:00.148096	WARN	Notification job: done.	{}
124	2025-12-20 22:30:00.178623	WARN	Notification job: running...	{}
125	2025-12-20 22:45:00.164858	WARN	Notification job: running...	{}
126	2025-12-20 22:45:00.19406	WARN	Notification job: done.	{}
127	2025-12-20 23:00:00.130473	WARN	Notification job: running...	{}
128	2025-12-20 23:00:00.157908	WARN	Notification job: done.	{}
129	2025-12-20 23:15:00.122736	WARN	Notification job: done.	{}
130	2025-12-20 23:15:00.123129	WARN	Notification job: running...	{}
131	2025-12-20 23:30:00.140738	WARN	Notification job: done.	{}
132	2025-12-20 23:30:00.158779	WARN	Notification job: running...	{}
133	2025-12-20 23:45:00.218318	WARN	Notification job: done.	{}
134	2025-12-20 23:45:00.295883	WARN	Notification job: running...	{}
135	2025-12-21 00:00:00.2529	WARN	Running daily billing job...	{}
136	2025-12-21 00:00:00.284371	WARN	Notification job: running...	{}
137	2025-12-21 00:00:00.314994	WARN	Notification job: done.	{}
138	2025-12-21 00:15:00.133944	WARN	Notification job: running...	{}
139	2025-12-21 00:15:00.144354	WARN	Notification job: done.	{}
140	2025-12-21 00:30:00.11934	WARN	Notification job: running...	{}
141	2025-12-21 00:30:00.129931	WARN	Notification job: done.	{}
142	2025-12-21 00:45:00.123326	WARN	Notification job: running...	{}
143	2025-12-21 00:45:00.129973	WARN	Notification job: done.	{}
144	2025-12-21 01:00:00.116635	WARN	Notification job: done.	{}
145	2025-12-21 01:00:00.117139	WARN	Notification job: running...	{}
146	2025-12-21 12:45:00.273165	WARN	Notification job: done.	{}
147	2025-12-21 12:45:00.275515	WARN	Notification job: running...	{}
148	2025-12-21 13:30:00.278555	WARN	Notification job: done.	{}
149	2025-12-21 13:30:00.279298	WARN	Notification job: running...	{}
150	2025-12-21 13:45:00.159109	WARN	Notification job: running...	{}
151	2025-12-21 13:45:00.196838	WARN	Notification job: done.	{}
152	2025-12-22 13:15:00.154427	WARN	Notification job: running...	{}
153	2025-12-22 13:15:00.155376	WARN	Notification job: done.	{}
154	2025-12-22 13:30:00.112781	WARN	Notification job: running...	{}
155	2025-12-22 13:30:00.132415	WARN	Notification job: done.	{}
156	2025-12-22 13:45:00.114306	WARN	Notification job: running...	{}
157	2025-12-22 13:45:00.14832	WARN	Notification job: done.	{}
158	2025-12-22 14:00:00.109453	WARN	Notification job: running...	{}
159	2025-12-22 14:00:00.127066	WARN	Notification job: done.	{}
160	2025-12-29 15:30:00.222772	WARN	Notification job: done.	{}
161	2025-12-29 15:30:00.252782	WARN	Notification job: running...	{}
162	2025-12-29 15:45:00.190518	WARN	Notification job: running...	{}
163	2025-12-29 15:45:00.182411	WARN	Notification job: done.	{}
164	2025-12-29 16:00:00.214472	WARN	Notification job: running...	{}
165	2025-12-29 16:00:00.20797	WARN	Notification job: done.	{}
166	2025-12-29 16:15:00.182631	WARN	Notification job: running...	{}
167	2025-12-29 16:15:00.181197	WARN	Notification job: done.	{}
168	2025-12-29 16:30:00.147058	WARN	Notification job: done.	{}
169	2025-12-29 16:30:00.17851	WARN	Notification job: running...	{}
170	2025-12-29 16:45:00.219733	WARN	Notification job: done.	{}
171	2025-12-29 16:45:00.311598	WARN	Notification job: running...	{}
172	2025-12-29 18:45:00.152223	WARN	Notification job: running...	{}
173	2025-12-29 18:45:00.152909	WARN	Notification job: done.	{}
174	2025-12-29 19:00:00.138819	WARN	Notification job: done.	{}
175	2025-12-29 19:00:00.168158	WARN	Notification job: running...	{}
176	2025-12-29 19:15:00.137229	WARN	Notification job: running...	{}
177	2025-12-29 19:15:00.139333	WARN	Notification job: done.	{}
178	2025-12-29 19:30:00.099754	WARN	Notification job: done.	{}
179	2025-12-29 19:30:00.154963	WARN	Notification job: running...	{}
180	2025-12-29 19:45:00.159898	WARN	Notification job: running...	{}
181	2025-12-29 19:45:00.162661	WARN	Notification job: done.	{}
182	2025-12-29 20:00:00.130766	WARN	Notification job: running...	{}
183	2025-12-29 20:00:00.140647	WARN	Notification job: done.	{}
184	2025-12-29 20:15:00.095413	WARN	Notification job: running...	{}
185	2025-12-29 20:15:00.131133	WARN	Notification job: done.	{}
186	2025-12-29 20:30:00.034693	WARN	Notification job: done.	{}
187	2025-12-29 20:30:00.034295	WARN	Notification job: running...	{}
188	2025-12-29 20:45:00.031492	WARN	Notification job: done.	{}
189	2025-12-29 20:45:00.03117	WARN	Notification job: running...	{}
190	2025-12-29 21:00:00.150355	WARN	Notification job: done.	{}
191	2025-12-29 21:00:00.151585	WARN	Notification job: running...	{}
192	2025-12-29 21:15:00.11153	WARN	Notification job: running...	{}
193	2025-12-29 21:15:00.144541	WARN	Notification job: done.	{}
194	2025-12-29 21:30:00.128395	WARN	Notification job: done.	{}
195	2025-12-29 21:30:00.138716	WARN	Notification job: running...	{}
196	2025-12-29 21:45:00.162729	WARN	Notification job: done.	{}
197	2025-12-29 21:45:00.163131	WARN	Notification job: running...	{}
198	2025-12-29 22:00:00.118467	WARN	Notification job: running...	{}
199	2025-12-29 22:00:00.149621	WARN	Notification job: done.	{}
201	2025-12-29 22:15:00.14933	WARN	Notification job: done.	{}
200	2025-12-29 22:15:00.148733	WARN	Notification job: running...	{}
202	2025-12-29 22:30:00.115011	WARN	Notification job: running...	{}
203	2025-12-29 22:30:00.139349	WARN	Notification job: done.	{}
204	2025-12-29 22:45:00.309774	WARN	Notification job: running...	{}
205	2025-12-29 22:45:00.308627	WARN	Notification job: done.	{}
206	2025-12-30 00:00:00.125606	WARN	Notification job: running...	{}
207	2025-12-30 00:00:00.143683	WARN	Notification job: done.	{}
208	2025-12-30 00:00:00.201503	WARN	Running daily billing job...	{}
209	2025-12-30 00:15:00.159419	WARN	Notification job: running...	{}
210	2025-12-30 00:15:00.156554	WARN	Notification job: done.	{}
211	2025-12-30 00:30:00.246028	WARN	Notification job: running...	{}
212	2025-12-30 00:30:00.24535	WARN	Notification job: done.	{}
213	2025-12-30 00:45:00.409172	WARN	Notification job: running...	{}
214	2025-12-30 00:45:00.491487	WARN	Notification job: done.	{}
215	2025-12-30 01:00:00.093774	WARN	Notification job: done.	{}
216	2025-12-30 01:00:00.093625	WARN	Notification job: running...	{}
217	2025-12-30 01:15:00.334913	WARN	Notification job: done.	{}
218	2025-12-30 01:15:00.406046	WARN	Notification job: running...	{}
219	2025-12-31 09:45:00.18468	WARN	Notification job: done.	{}
220	2025-12-31 09:45:00.240366	WARN	Notification job: running...	{}
221	2025-12-31 10:00:00.14072	WARN	Notification job: running...	{}
222	2025-12-31 10:00:00.144585	WARN	Notification job: done.	{}
223	2025-12-31 10:15:00.109844	WARN	Notification job: running...	{}
224	2025-12-31 10:15:00.110146	WARN	Notification job: done.	{}
226	2026-01-01 13:45:00.25427	WARN	Notification job: done.	{}
225	2026-01-01 13:45:00.243683	WARN	Notification job: running...	{}
228	2026-01-02 14:45:00.341838	WARN	Notification job: done.	{}
227	2026-01-02 14:45:00.353723	WARN	Notification job: running...	{}
229	2026-01-02 15:00:01.2415	WARN	Notification job: done.	{}
230	2026-01-02 15:00:01.219193	WARN	Notification job: running...	{}
231	2026-01-02 15:15:00.360619	WARN	Notification job: running...	{}
232	2026-01-02 15:15:00.360417	WARN	Notification job: done.	{}
233	2026-01-02 15:30:00.277259	WARN	Notification job: running...	{}
234	2026-01-02 15:30:00.276474	WARN	Notification job: done.	{}
235	2026-01-02 15:45:00.29004	WARN	Notification job: running...	{}
236	2026-01-02 15:45:00.290384	WARN	Notification job: done.	{}
237	2026-01-02 16:00:00.369238	WARN	Notification job: running...	{}
238	2026-01-02 16:00:00.367508	WARN	Notification job: done.	{}
239	2026-01-02 16:15:00.329313	WARN	Notification job: running...	{}
240	2026-01-02 16:15:00.305062	WARN	Notification job: done.	{}
241	2026-01-02 16:30:02.865705	WARN	Notification job: running...	{}
242	2026-01-02 16:30:03.196486	WARN	Notification job: done.	{}
243	2026-01-02 16:45:00.623026	WARN	Notification job: done.	{}
244	2026-01-02 16:45:00.605182	WARN	Notification job: running...	{}
246	2026-01-02 17:00:02.10611	WARN	Notification job: done.	{}
245	2026-01-02 17:00:02.113074	WARN	Notification job: running...	{}
248	2026-01-02 17:15:00.359206	WARN	Notification job: done.	{}
247	2026-01-02 17:15:00.360074	WARN	Notification job: running...	{}
249	2026-01-02 17:30:00.337728	WARN	Notification job: done.	{}
250	2026-01-02 17:30:00.338322	WARN	Notification job: running...	{}
251	2026-01-02 17:45:00.432074	WARN	Notification job: done.	{}
252	2026-01-02 17:45:00.513078	WARN	Notification job: running...	{}
253	2026-01-02 18:00:00.382409	WARN	Notification job: done.	{}
254	2026-01-02 18:00:00.382741	WARN	Notification job: running...	{}
255	2026-01-02 18:15:00.144044	WARN	Notification job: running...	{}
256	2026-01-02 18:15:00.176528	WARN	Notification job: done.	{}
258	2026-01-02 18:30:00.16067	WARN	Notification job: running...	{}
257	2026-01-02 18:30:00.160329	WARN	Notification job: done.	{}
259	2026-01-02 18:45:00.128214	WARN	Notification job: running...	{}
260	2026-01-02 18:45:00.129618	WARN	Notification job: done.	{}
261	2026-01-02 19:00:00.151454	WARN	Notification job: running...	{}
262	2026-01-02 19:00:00.150188	WARN	Notification job: done.	{}
263	2026-01-02 19:15:00.118336	WARN	Notification job: running...	{}
264	2026-01-02 19:15:00.13516	WARN	Notification job: done.	{}
265	2026-01-02 19:30:00.45017	WARN	Notification job: done.	{}
266	2026-01-02 19:30:00.445262	WARN	Notification job: running...	{}
268	2026-01-02 19:45:00.344315	WARN	Notification job: done.	{}
267	2026-01-02 19:45:00.344595	WARN	Notification job: running...	{}
270	2026-01-02 20:00:00.164961	WARN	Notification job: running...	{}
269	2026-01-02 20:00:00.166316	WARN	Notification job: done.	{}
272	2026-01-02 20:15:00.230291	WARN	Notification job: running...	{}
271	2026-01-02 20:15:00.228964	WARN	Notification job: done.	{}
274	2026-01-02 20:30:00.198985	WARN	Notification job: running...	{}
273	2026-01-02 20:30:00.199165	WARN	Notification job: done.	{}
275	2026-01-02 20:45:00.221634	WARN	Notification job: done.	{}
276	2026-01-02 20:45:00.220695	WARN	Notification job: running...	{}
278	2026-01-02 21:00:00.182249	WARN	Notification job: running...	{}
277	2026-01-02 21:00:00.180596	WARN	Notification job: done.	{}
279	2026-01-02 21:15:00.137239	WARN	Notification job: done.	{}
280	2026-01-02 21:15:00.13774	WARN	Notification job: running...	{}
281	2026-01-02 21:30:00.120936	WARN	Notification job: done.	{}
282	2026-01-02 21:30:00.146421	WARN	Notification job: running...	{}
283	2026-01-02 21:45:00.137305	WARN	Notification job: running...	{}
284	2026-01-02 21:45:00.150575	WARN	Notification job: done.	{}
285	2026-01-02 22:00:00.111036	WARN	Notification job: running...	{}
286	2026-01-02 22:00:00.116171	WARN	Notification job: done.	{}
287	2026-01-02 22:15:00.109449	WARN	Notification job: running...	{}
288	2026-01-02 22:15:00.124687	WARN	Notification job: done.	{}
289	2026-01-02 22:30:00.112596	WARN	Notification job: done.	{}
290	2026-01-02 22:30:00.135253	WARN	Notification job: running...	{}
291	2026-01-02 22:45:00.132628	WARN	Notification job: done.	{}
292	2026-01-02 22:45:00.154319	WARN	Notification job: running...	{}
293	2026-01-02 23:00:00.126122	WARN	Notification job: running...	{}
294	2026-01-02 23:00:00.151873	WARN	Notification job: done.	{}
295	2026-01-03 00:00:01.179259	WARN	Notification job: done.	{}
296	2026-01-03 00:00:01.399484	WARN	Notification job: running...	{}
297	2026-01-03 00:00:02.820187	WARN	Running daily billing job...	{}
298	2026-01-03 00:15:00.381073	WARN	Notification job: running...	{}
299	2026-01-03 00:15:00.38076	WARN	Notification job: done.	{}
301	2026-01-03 00:30:00.532638	WARN	Notification job: running...	{}
300	2026-01-03 00:30:00.553902	WARN	Notification job: done.	{}
302	2026-01-03 00:45:00.329389	WARN	Notification job: running...	{}
303	2026-01-03 00:45:00.329113	WARN	Notification job: done.	{}
304	2026-01-04 12:15:00.871594	WARN	Notification job: done.	{}
305	2026-01-04 12:15:00.8818	WARN	Notification job: running...	{}
307	2026-01-04 12:30:00.105534	WARN	Notification job: done.	{}
306	2026-01-04 12:30:00.105891	WARN	Notification job: running...	{}
308	2026-01-04 12:45:00.100435	WARN	Notification job: done.	{}
309	2026-01-04 12:45:00.108105	WARN	Notification job: running...	{}
310	2026-01-04 13:00:00.11492	WARN	Notification job: running...	{}
311	2026-01-04 13:00:00.115635	WARN	Notification job: done.	{}
312	2026-01-04 13:15:00.160085	WARN	Notification job: running...	{}
313	2026-01-04 13:15:00.159629	WARN	Notification job: done.	{}
314	2026-01-04 13:30:00.108193	WARN	Notification job: running...	{}
315	2026-01-04 13:30:00.109987	WARN	Notification job: done.	{}
316	2026-01-04 13:45:00.0954	WARN	Notification job: running...	{}
317	2026-01-04 13:45:00.100446	WARN	Notification job: done.	{}
318	2026-01-04 14:00:00.138224	WARN	Notification job: running...	{}
319	2026-01-04 14:00:00.138391	WARN	Notification job: done.	{}
320	2026-01-04 14:15:00.191331	WARN	Notification job: running...	{}
321	2026-01-04 14:15:00.19645	WARN	Notification job: done.	{}
322	2026-01-04 14:30:00.043015	WARN	Notification job: running...	{}
323	2026-01-04 14:30:00.101513	WARN	Notification job: done.	{}
324	2026-01-04 14:45:00.043323	WARN	Notification job: running...	{}
325	2026-01-04 14:45:00.111106	WARN	Notification job: done.	{}
326	2026-01-04 15:00:00.085775	WARN	Notification job: running...	{}
327	2026-01-04 15:00:00.094441	WARN	Notification job: done.	{}
328	2026-01-04 15:15:00.284215	WARN	Notification job: running...	{}
329	2026-01-04 15:15:00.314152	WARN	Notification job: done.	{}
331	2026-01-04 15:30:00.123818	WARN	Notification job: running...	{}
330	2026-01-04 15:30:00.123404	WARN	Notification job: done.	{}
332	2026-01-04 15:45:00.211862	WARN	Notification job: running...	{}
333	2026-01-04 15:45:00.222882	WARN	Notification job: done.	{}
334	2026-01-04 16:00:00.312262	WARN	Notification job: done.	{}
335	2026-01-04 16:00:00.319216	WARN	Notification job: running...	{}
336	2026-01-04 16:15:00.355007	WARN	Notification job: done.	{}
337	2026-01-04 16:15:00.360265	WARN	Notification job: running...	{}
338	2026-01-04 16:30:00.278138	WARN	Notification job: done.	{}
339	2026-01-04 16:30:00.283505	WARN	Notification job: running...	{}
340	2026-01-04 16:45:00.306144	WARN	Notification job: done.	{}
341	2026-01-04 16:45:00.306621	WARN	Notification job: running...	{}
342	2026-01-04 17:00:00.136833	WARN	Notification job: running...	{}
343	2026-01-04 17:00:00.264179	WARN	Notification job: done.	{}
344	2026-01-04 17:15:00.097689	WARN	Notification job: running...	{}
345	2026-01-04 17:15:00.103462	WARN	Notification job: done.	{}
346	2026-01-04 17:30:00.123234	WARN	Notification job: running...	{}
347	2026-01-04 17:30:00.184228	WARN	Notification job: done.	{}
349	2026-01-04 18:00:00.350072	WARN	Notification job: done.	{}
348	2026-01-04 18:00:00.348175	WARN	Notification job: running...	{}
350	2026-01-04 18:15:00.294454	WARN	Notification job: done.	{}
351	2026-01-04 18:15:00.296822	WARN	Notification job: running...	{}
352	2026-01-04 18:30:00.154923	WARN	Notification job: running...	{}
353	2026-01-04 18:30:00.255162	WARN	Notification job: done.	{}
354	2026-01-04 18:45:00.289017	WARN	Notification job: running...	{}
355	2026-01-04 18:45:00.289665	WARN	Notification job: done.	{}
356	2026-01-04 19:00:00.125417	WARN	Notification job: running...	{}
357	2026-01-04 19:00:00.235424	WARN	Notification job: done.	{}
358	2026-01-04 19:15:00.098095	WARN	Notification job: running...	{}
359	2026-01-04 19:15:00.185351	WARN	Notification job: done.	{}
360	2026-01-04 19:30:00.123776	WARN	Notification job: running...	{}
361	2026-01-04 19:30:00.13657	WARN	Notification job: done.	{}
362	2026-01-04 19:45:00.27898	WARN	Notification job: done.	{}
363	2026-01-04 19:45:00.285873	WARN	Notification job: running...	{}
364	2026-01-04 20:00:00.221308	WARN	Notification job: done.	{}
365	2026-01-04 20:00:00.295788	WARN	Notification job: running...	{}
366	2026-01-04 20:15:00.238661	WARN	Notification job: done.	{}
367	2026-01-04 20:15:00.241446	WARN	Notification job: running...	{}
368	2026-01-04 20:30:00.116591	WARN	Notification job: running...	{}
369	2026-01-04 20:30:00.125044	WARN	Notification job: done.	{}
370	2026-01-04 20:45:00.088203	WARN	Notification job: running...	{}
371	2026-01-04 20:45:00.094106	WARN	Notification job: done.	{}
372	2026-01-04 21:15:00.160761	WARN	Notification job: done.	{}
373	2026-01-04 21:15:00.160605	WARN	Notification job: running...	{}
374	2026-01-04 21:30:00.309354	WARN	Notification job: running...	{}
375	2026-01-04 21:30:00.327765	WARN	Notification job: done.	{}
376	2026-01-04 22:30:00.088263	WARN	Notification job: done.	{}
377	2026-01-04 22:30:00.083308	WARN	Notification job: running...	{}
378	2026-01-04 22:45:00.132852	WARN	Notification job: running...	{}
379	2026-01-04 22:45:00.152758	WARN	Notification job: done.	{}
380	2026-01-04 23:00:00.108957	WARN	Notification job: running...	{}
381	2026-01-04 23:00:00.122783	WARN	Notification job: done.	{}
382	2026-01-04 23:15:00.089276	WARN	Notification job: running...	{}
383	2026-01-04 23:15:00.101001	WARN	Notification job: done.	{}
384	2026-01-04 23:30:00.11486	WARN	Notification job: running...	{}
385	2026-01-04 23:30:00.119631	WARN	Notification job: done.	{}
386	2026-01-04 23:45:00.093211	WARN	Notification job: running...	{}
387	2026-01-04 23:45:00.099026	WARN	Notification job: done.	{}
388	2026-01-05 00:00:00.142955	WARN	Notification job: done.	{}
389	2026-01-05 00:00:00.146979	WARN	Running daily billing job...	{}
390	2026-01-05 00:00:00.222585	WARN	Notification job: running...	{}
391	2026-01-05 00:15:00.097196	WARN	Notification job: running...	{}
392	2026-01-05 00:15:00.117969	WARN	Notification job: done.	{}
393	2026-01-05 00:30:00.126821	WARN	Notification job: running...	{}
394	2026-01-05 00:30:00.12414	WARN	Notification job: done.	{}
395	2026-01-05 00:45:00.099695	WARN	Notification job: running...	{}
396	2026-01-05 00:45:00.107842	WARN	Notification job: done.	{}
397	2026-01-05 01:00:00.104144	WARN	Notification job: done.	{}
398	2026-01-05 01:00:00.10873	WARN	Notification job: running...	{}
400	2026-01-05 01:15:00.081957	WARN	Notification job: running...	{}
399	2026-01-05 01:15:00.090086	WARN	Notification job: done.	{}
401	2026-01-05 01:30:00.119345	WARN	Notification job: done.	{}
402	2026-01-05 01:30:00.11488	WARN	Notification job: running...	{}
403	2026-01-05 01:45:00.083491	WARN	Notification job: running...	{}
404	2026-01-05 01:45:00.093285	WARN	Notification job: done.	{}
405	2026-01-05 02:00:00.2431	WARN	Notification job: done.	{}
406	2026-01-05 02:00:00.242809	WARN	Notification job: running...	{}
407	2026-01-05 02:00:00.275343	WARN	Running database backup job...	{}
408	2026-01-05 02:00:00.278644	WARN	Backup job failed:	{"cmd": "pg_dump -U postgres -h localhost -p 5432 -F c -b -v -f \\"C:\\\\db_backups\\\\erp_2026-01-04T23-00-00-064Z.sql\\" new", "code": 1, "killed": false, "signal": null}
409	2026-01-05 02:15:00.072858	WARN	Notification job: running...	{}
410	2026-01-05 02:15:00.174071	WARN	Notification job: done.	{}
411	2026-01-05 02:30:00.094377	WARN	Notification job: done.	{}
412	2026-01-05 02:30:00.099849	WARN	Notification job: running...	{}
413	2026-01-05 02:45:00.087562	WARN	Notification job: running...	{}
414	2026-01-05 02:45:00.096537	WARN	Notification job: done.	{}
415	2026-01-05 03:00:00.102333	WARN	Notification job: running...	{}
416	2026-01-05 03:00:00.108528	WARN	Notification job: done.	{}
417	2026-01-05 12:00:00.427932	WARN	Notification job: done.	{}
418	2026-01-05 12:00:00.427427	WARN	Notification job: running...	{}
419	2026-01-05 12:15:00.293078	WARN	Notification job: running...	{}
420	2026-01-05 12:15:00.29149	WARN	Notification job: done.	{}
421	2026-01-05 13:45:00.171285	WARN	Notification job: done.	{}
422	2026-01-05 13:45:00.171454	WARN	Notification job: running...	{}
424	2026-01-05 14:00:00.098721	WARN	Notification job: running...	{}
423	2026-01-05 14:00:00.103094	WARN	Notification job: done.	{}
425	2026-01-05 14:15:00.123716	WARN	Notification job: done.	{}
426	2026-01-05 14:15:00.12549	WARN	Notification job: running...	{}
427	2026-01-05 14:30:00.104464	WARN	Notification job: done.	{}
428	2026-01-05 14:30:00.115531	WARN	Notification job: running...	{}
429	2026-01-05 14:45:00.153176	WARN	Notification job: done.	{}
430	2026-01-05 14:45:00.152951	WARN	Notification job: running...	{}
431	2026-01-05 15:00:00.084513	WARN	Notification job: running...	{}
432	2026-01-05 15:00:00.094001	WARN	Notification job: done.	{}
433	2026-01-05 15:15:00.109116	WARN	Notification job: done.	{}
434	2026-01-05 15:15:00.103198	WARN	Notification job: running...	{}
435	2026-01-05 15:30:00.110074	WARN	Notification job: running...	{}
436	2026-01-05 15:30:00.113927	WARN	Notification job: done.	{}
437	2026-01-05 15:45:00.10316	WARN	Notification job: running...	{}
438	2026-01-05 15:45:00.111303	WARN	Notification job: done.	{}
439	2026-01-05 16:00:00.081554	WARN	Notification job: running...	{}
440	2026-01-05 16:00:00.089155	WARN	Notification job: done.	{}
441	2026-01-05 16:15:00.102417	WARN	Notification job: running...	{}
442	2026-01-05 16:15:00.108046	WARN	Notification job: done.	{}
444	2026-01-05 16:30:00.106988	WARN	Notification job: done.	{}
443	2026-01-05 16:30:00.111542	WARN	Notification job: running...	{}
445	2026-01-07 00:00:00.954798	WARN	Notification job: done.	{}
446	2026-01-07 00:00:01.487194	WARN	Running daily billing job...	{}
447	2026-01-07 00:00:01.655293	WARN	Notification job: running...	{}
448	2026-01-07 00:15:00.342941	WARN	Notification job: done.	{}
449	2026-01-07 00:15:00.339755	WARN	Notification job: running...	{}
450	2026-01-07 00:30:00.250225	WARN	Notification job: done.	{}
451	2026-01-07 00:30:00.289922	WARN	Notification job: running...	{}
452	2026-01-07 00:45:00.355201	WARN	Notification job: done.	{}
453	2026-01-07 00:45:00.389495	WARN	Notification job: running...	{}
454	2026-01-07 01:00:00.256255	WARN	Notification job: running...	{}
455	2026-01-07 01:00:00.272855	WARN	Notification job: done.	{}
456	2026-01-07 10:45:00.184391	WARN	Notification job: running...	{}
457	2026-01-07 10:45:00.184744	WARN	Notification job: done.	{}
459	2026-01-07 11:00:00.089248	WARN	Notification job: running...	{}
458	2026-01-07 11:00:00.184202	WARN	Notification job: done.	{}
461	2026-01-07 11:15:00.113008	WARN	Notification job: running...	{}
460	2026-01-07 11:15:00.107529	WARN	Notification job: done.	{}
462	2026-01-07 11:30:00.158067	WARN	Notification job: done.	{}
463	2026-01-07 11:30:00.158554	WARN	Notification job: running...	{}
464	2026-01-07 11:45:00.116186	WARN	Notification job: done.	{}
465	2026-01-07 11:45:00.116473	WARN	Notification job: running...	{}
467	2026-01-07 12:00:00.298667	WARN	Notification job: running...	{}
466	2026-01-07 12:00:00.298855	WARN	Notification job: done.	{}
469	2026-01-07 12:15:00.186957	WARN	Notification job: running...	{}
468	2026-01-07 12:15:00.186348	WARN	Notification job: done.	{}
470	2026-01-07 12:30:00.142445	WARN	Notification job: running...	{}
471	2026-01-07 12:30:00.261249	WARN	Notification job: done.	{}
472	2026-01-07 12:45:00.300354	WARN	Notification job: running...	{}
473	2026-01-07 12:45:00.318883	WARN	Notification job: done.	{}
474	2026-01-07 13:00:00.25921	WARN	Notification job: running...	{}
475	2026-01-07 13:00:00.263696	WARN	Notification job: done.	{}
476	2026-01-07 13:15:00.26902	WARN	Notification job: running...	{}
477	2026-01-07 13:15:00.269255	WARN	Notification job: done.	{}
478	2026-01-07 13:30:00.097533	WARN	Notification job: done.	{}
479	2026-01-07 13:30:00.096828	WARN	Notification job: running...	{}
481	2026-01-07 13:45:00.253777	WARN	Notification job: running...	{}
480	2026-01-07 13:45:00.253899	WARN	Notification job: done.	{}
483	2026-01-07 14:00:00.266345	WARN	Notification job: done.	{}
482	2026-01-07 14:00:00.266214	WARN	Notification job: running...	{}
484	2026-01-07 14:15:00.234135	WARN	Notification job: running...	{}
485	2026-01-07 14:15:00.243059	WARN	Notification job: done.	{}
486	2026-01-07 14:30:00.287737	WARN	Notification job: done.	{}
487	2026-01-07 14:30:00.288046	WARN	Notification job: running...	{}
488	2026-01-07 14:45:00.198394	WARN	Notification job: running...	{}
489	2026-01-07 14:45:00.229247	WARN	Notification job: done.	{}
490	2026-01-07 15:00:00.278858	WARN	Notification job: done.	{}
491	2026-01-07 15:00:00.280243	WARN	Notification job: running...	{}
492	2026-01-07 15:15:00.530213	WARN	Notification job: running...	{}
493	2026-01-07 15:15:01.021387	WARN	Notification job: done.	{}
495	2026-01-07 15:30:00.575517	WARN	Notification job: running...	{}
494	2026-01-07 15:30:00.612249	WARN	Notification job: done.	{}
496	2026-01-07 15:45:00.466306	WARN	Notification job: done.	{}
497	2026-01-07 15:45:00.466547	WARN	Notification job: running...	{}
499	2026-01-07 17:00:00.860719	WARN	Notification job: running...	{}
498	2026-01-07 17:00:00.887787	WARN	Notification job: done.	{}
501	2026-01-07 17:15:00.161899	WARN	Notification job: running...	{}
500	2026-01-07 17:15:00.162406	WARN	Notification job: done.	{}
502	2026-01-07 17:30:00.270302	WARN	Notification job: done.	{}
503	2026-01-07 17:30:00.264962	WARN	Notification job: running...	{}
504	2026-01-07 17:45:00.401749	WARN	Notification job: done.	{}
505	2026-01-07 17:45:00.384682	WARN	Notification job: running...	{}
507	2026-01-07 18:00:00.261166	WARN	Notification job: done.	{}
506	2026-01-07 18:00:00.254802	WARN	Notification job: running...	{}
508	2026-01-07 18:15:00.11329	WARN	Notification job: done.	{}
509	2026-01-07 18:15:00.112583	WARN	Notification job: running...	{}
510	2026-01-07 19:15:00.087283	WARN	Notification job: done.	{}
511	2026-01-07 19:15:00.086569	WARN	Notification job: running...	{}
512	2026-01-07 19:30:00.044597	WARN	Notification job: running...	{}
513	2026-01-07 19:30:00.116051	WARN	Notification job: done.	{}
515	2026-01-07 19:45:00.927265	WARN	Notification job: done.	{}
514	2026-01-07 19:45:00.926944	WARN	Notification job: running...	{}
517	2026-01-07 20:00:00.089252	WARN	Notification job: done.	{}
516	2026-01-07 20:00:00.080485	WARN	Notification job: running...	{}
518	2026-01-07 20:15:00.290364	WARN	Notification job: running...	{}
519	2026-01-07 20:15:00.345877	WARN	Notification job: done.	{}
520	2026-01-07 20:30:00.697797	WARN	Notification job: running...	{}
521	2026-01-07 20:30:00.795571	WARN	Notification job: done.	{}
522	2026-01-07 20:45:00.494426	WARN	Notification job: running...	{}
523	2026-01-07 20:45:00.542297	WARN	Notification job: done.	{}
524	2026-01-07 21:00:00.95614	WARN	Notification job: done.	{}
525	2026-01-07 21:00:00.942969	WARN	Notification job: running...	{}
526	2026-01-07 21:15:00.238064	WARN	Notification job: running...	{}
527	2026-01-07 21:15:00.236645	WARN	Notification job: done.	{}
529	2026-01-07 23:30:00.701785	WARN	Notification job: done.	{}
528	2026-01-07 23:30:00.701636	WARN	Notification job: running...	{}
531	2026-01-07 23:45:00.325113	WARN	Notification job: running...	{}
530	2026-01-07 23:45:00.325488	WARN	Notification job: done.	{}
534	2026-01-08 00:00:00.483765	WARN	Notification job: running...	{}
532	2026-01-08 00:00:00.464998	WARN	Running daily billing job...	{}
533	2026-01-08 00:00:00.479299	WARN	Notification job: done.	{}
535	2026-01-08 00:15:01.079029	WARN	Notification job: done.	{}
536	2026-01-08 00:15:00.019751	WARN	Notification job: running...	{}
537	2026-01-08 00:30:00.142445	WARN	Notification job: running...	{}
538	2026-01-08 00:30:00.591063	WARN	Notification job: done.	{}
539	2026-01-08 00:45:00.081425	WARN	Notification job: running...	{}
540	2026-01-08 00:45:00.086495	WARN	Notification job: done.	{}
541	2026-01-08 01:00:00.307951	WARN	Notification job: running...	{}
542	2026-01-08 01:00:00.349514	WARN	Notification job: done.	{}
544	2026-01-08 11:15:03.343511	WARN	Notification job: done.	{}
543	2026-01-08 11:15:03.342397	WARN	Notification job: running...	{}
545	2026-01-08 11:45:00.803005	WARN	Notification job: done.	{}
546	2026-01-08 11:45:01.123875	WARN	Notification job: running...	{}
547	2026-01-08 12:00:00.474001	WARN	Notification job: done.	{}
548	2026-01-08 12:00:00.501675	WARN	Notification job: running...	{}
549	2026-01-08 12:15:00.241709	WARN	Notification job: running...	{}
550	2026-01-08 12:15:00.435478	WARN	Notification job: done.	{}
551	2026-01-08 12:30:00.25361	WARN	Notification job: done.	{}
552	2026-01-08 12:30:00.273249	WARN	Notification job: running...	{}
553	2026-01-08 12:45:02.639037	WARN	Notification job: running...	{}
554	2026-01-08 12:45:03.044606	WARN	Notification job: done.	{}
556	2026-01-08 13:00:07.144781	WARN	Notification job: running...	{}
555	2026-01-08 13:00:07.152213	WARN	Notification job: done.	{}
558	2026-01-08 13:15:00.36468	WARN	Notification job: done.	{}
557	2026-01-08 13:15:00.374998	WARN	Notification job: running...	{}
559	2026-01-08 13:30:00.393501	WARN	Notification job: running...	{}
560	2026-01-08 13:30:01.102532	WARN	Notification job: done.	{}
562	2026-01-08 13:45:05.022555	WARN	Notification job: done.	{}
561	2026-01-08 13:45:05.232271	WARN	Notification job: running...	{}
563	2026-01-08 14:15:00.579335	WARN	Notification job: running...	{}
564	2026-01-08 14:15:00.57086	WARN	Notification job: done.	{}
566	2026-01-08 14:30:00.411825	WARN	Notification job: done.	{}
565	2026-01-08 14:30:00.408032	WARN	Notification job: running...	{}
567	2026-01-08 14:45:00.052987	WARN	Notification job: done.	{}
568	2026-01-08 14:45:00.052595	WARN	Notification job: running...	{}
570	2026-01-08 15:00:00.215282	WARN	Notification job: running...	{}
569	2026-01-08 15:00:00.220754	WARN	Notification job: done.	{}
571	2026-01-08 15:15:00.147179	WARN	Notification job: done.	{}
572	2026-01-08 15:15:00.252681	WARN	Notification job: running...	{}
573	2026-01-08 15:30:00.375022	WARN	Notification job: running...	{}
574	2026-01-08 15:30:00.426601	WARN	Notification job: done.	{}
575	2026-01-08 15:45:00.121395	WARN	Notification job: running...	{}
576	2026-01-08 15:45:00.12186	WARN	Notification job: done.	{}
577	2026-01-08 16:00:00.571669	WARN	Notification job: running...	{}
578	2026-01-08 16:00:00.596361	WARN	Notification job: done.	{}
579	2026-01-08 16:15:00.254406	WARN	Notification job: running...	{}
580	2026-01-08 16:15:00.254867	WARN	Notification job: done.	{}
581	2026-01-08 17:30:00.083547	WARN	Notification job: done.	{}
582	2026-01-08 17:30:00.081119	WARN	Notification job: running...	{}
583	2026-01-08 17:45:00.239409	WARN	Notification job: running...	{}
584	2026-01-08 17:45:00.239829	WARN	Notification job: done.	{}
586	2026-01-08 18:00:00.537528	WARN	Notification job: done.	{}
585	2026-01-08 18:00:00.532705	WARN	Notification job: running...	{}
588	2026-01-08 18:15:00.196139	WARN	Notification job: done.	{}
587	2026-01-08 18:15:00.195842	WARN	Notification job: running...	{}
589	2026-01-08 18:30:00.099976	WARN	Notification job: running...	{}
590	2026-01-08 18:30:00.099647	WARN	Notification job: done.	{}
591	2026-01-08 18:45:01.57984	WARN	Notification job: running...	{}
592	2026-01-08 18:45:01.580275	WARN	Notification job: done.	{}
594	2026-01-08 19:00:01.651468	WARN	Notification job: done.	{}
593	2026-01-08 19:00:01.662197	WARN	Notification job: running...	{}
595	2026-01-08 19:15:00.122243	WARN	Notification job: running...	{}
596	2026-01-08 19:15:00.121635	WARN	Notification job: done.	{}
597	2026-01-08 20:00:00.156268	WARN	Notification job: done.	{}
598	2026-01-08 20:00:00.262671	WARN	Notification job: running...	{}
599	2026-01-08 20:15:00.096586	WARN	Notification job: running...	{}
600	2026-01-08 20:15:00.162503	WARN	Notification job: done.	{}
601	2026-01-08 20:45:03.019248	WARN	Notification job: done.	{}
602	2026-01-08 20:45:03.010302	WARN	Notification job: running...	{}
603	2026-01-08 21:45:00.641944	WARN	Notification job: running...	{}
604	2026-01-08 21:45:00.639009	WARN	Notification job: done.	{}
605	2026-01-08 22:00:00.374252	WARN	Notification job: done.	{}
606	2026-01-08 22:00:00.373914	WARN	Notification job: running...	{}
607	2026-01-09 00:00:00.243427	WARN	Telegram Automation Job: running...	{}
608	2026-01-09 00:00:00.439521	WARN	Telegram Automation Job: done.	{}
610	2026-01-09 00:00:00.603905	WARN	Notification job: done.	{}
611	2026-01-09 00:00:00.634994	WARN	Running daily billing job...	{}
609	2026-01-09 00:00:00.577869	WARN	Notification job: running...	{}
613	2026-01-09 01:00:00.156441	WARN	Notification job: done.	{}
612	2026-01-09 01:00:00.156761	WARN	Notification job: running...	{}
614	2026-01-09 01:15:00.150876	WARN	Notification job: running...	{}
615	2026-01-09 01:15:00.150495	WARN	Notification job: done.	{}
616	2026-01-09 01:30:00.021427	WARN	Notification job: running...	{}
617	2026-01-09 01:30:00.080863	WARN	Notification job: done.	{}
618	2026-01-09 01:45:00.086948	WARN	Notification job: done.	{}
619	2026-01-09 01:45:00.182141	WARN	Notification job: running...	{}
620	2026-01-09 02:00:00.375054	WARN	Running database backup job...	{}
621	2026-01-09 02:00:00.595645	WARN	Backup job failed:	{"cmd": "pg_dump -U postgres -h localhost -p 5432 -F c -b -v -f \\"C:\\\\db_backups\\\\erp_2026-01-08T23-00-00-208Z.sql\\" new", "code": 1, "killed": false, "signal": null}
622	2026-01-09 02:00:00.630665	WARN	Notification job: running...	{}
623	2026-01-09 02:00:00.65374	WARN	Notification job: done.	{}
624	2026-01-09 02:15:00.057623	WARN	Notification job: done.	{}
625	2026-01-09 02:15:00.057299	WARN	Notification job: running...	{}
626	2026-01-09 02:22:55.62137	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
627	2026-01-09 02:22:56.257987	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
628	2026-01-09 02:22:56.818236	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
629	2026-01-09 02:22:57.396128	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
630	2026-01-09 02:22:57.986084	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
631	2026-01-09 02:22:58.960033	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
632	2026-01-09 02:22:59.280582	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
633	2026-01-09 02:22:59.561986	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
634	2026-01-09 02:22:59.669001	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
635	2026-01-09 02:23:00.060917	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
636	2026-01-09 02:23:00.463705	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
637	2026-01-09 02:23:00.770651	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
638	2026-01-09 02:23:00.905817	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
639	2026-01-09 02:23:01.121818	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
640	2026-01-09 02:23:01.313558	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
641	2026-01-09 02:23:01.602104	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
642	2026-01-09 02:23:01.716695	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
643	2026-01-09 02:23:01.911493	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
644	2026-01-09 02:23:02.18944	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
645	2026-01-09 02:23:02.45106	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
646	2026-01-09 02:23:02.636586	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
647	2026-01-09 02:23:02.873238	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
648	2026-01-09 02:23:03.003616	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
649	2026-01-09 02:23:03.201063	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
650	2026-01-09 02:23:03.771309	security	Invalid password for user: abel@a.a	{"type": "FAILED_LOGIN", "email": "abel@a.a", "user_id": "USR-02", "company_id": "comp-002"}
652	2026-01-09 02:30:00.09015	WARN	Notification job: done.	{}
651	2026-01-09 02:30:00.081746	WARN	Notification job: running...	{}
653	2026-01-09 10:45:00.179109	WARN	Notification job: done.	{}
654	2026-01-09 10:45:00.186958	WARN	Notification job: running...	{}
655	2026-01-09 11:00:00.083156	WARN	Notification job: running...	{}
656	2026-01-09 11:00:00.084527	WARN	Notification job: done.	{}
657	2026-01-09 11:15:00.098247	WARN	Notification job: done.	{}
658	2026-01-09 11:15:00.145553	WARN	Notification job: running...	{}
660	2026-01-09 11:45:00.094521	WARN	Notification job: done.	{}
659	2026-01-09 11:45:00.095046	WARN	Notification job: running...	{}
662	2026-01-09 12:00:00.091338	WARN	Notification job: done.	{}
661	2026-01-09 12:00:00.083108	WARN	Notification job: running...	{}
664	2026-01-09 12:15:00.295099	WARN	Notification job: running...	{}
663	2026-01-09 12:15:00.295775	WARN	Notification job: done.	{}
665	2026-01-09 12:30:00.709497	WARN	Notification job: done.	{}
666	2026-01-09 12:30:00.704363	WARN	Notification job: running...	{}
667	2026-01-09 12:45:00.146468	WARN	Notification job: running...	{}
668	2026-01-09 12:45:00.316262	WARN	Notification job: done.	{}
669	2026-01-09 13:00:00.240994	WARN	Notification job: done.	{}
670	2026-01-09 13:00:00.252596	WARN	Notification job: running...	{}
672	2026-01-09 13:15:00.400794	WARN	Notification job: running...	{}
671	2026-01-09 13:15:00.415294	WARN	Notification job: done.	{}
674	2026-01-09 13:30:00.240723	WARN	Notification job: running...	{}
673	2026-01-09 13:30:00.247021	WARN	Notification job: done.	{}
675	2026-01-09 13:45:00.152955	WARN	Notification job: done.	{}
677	2026-01-09 13:45:00.147663	WARN	Notification job: running...	{}
678	2026-01-09 13:45:00.172024	WARN	Notification job: running...	{}
676	2026-01-09 13:45:00.117773	WARN	Notification job: done.	{}
679	2026-01-09 14:00:00.394177	WARN	Notification job: running...	{}
680	2026-01-09 14:00:00.461421	WARN	Notification job: running...	{}
681	2026-01-09 14:00:00.477698	WARN	Notification job: done.	{}
682	2026-01-09 14:00:00.481485	WARN	Notification job: done.	{}
684	2026-01-09 14:15:00.125221	WARN	Notification job: running...	{}
683	2026-01-09 14:15:00.124942	WARN	Notification job: done.	{}
685	2026-01-09 14:15:00.253855	WARN	Notification job: done.	{}
686	2026-01-09 14:15:00.29112	WARN	Notification job: running...	{}
687	2026-01-09 14:30:00.09446	WARN	Notification job: running...	{}
688	2026-01-09 14:30:00.105305	WARN	Notification job: done.	{}
689	2026-01-09 14:30:00.735248	WARN	Notification job: done.	{}
690	2026-01-09 14:30:00.787553	WARN	Notification job: running...	{}
691	2026-01-09 14:45:00.088701	WARN	Notification job: running...	{}
692	2026-01-09 14:45:00.094301	WARN	Notification job: done.	{}
693	2026-01-09 14:45:00.810573	WARN	Notification job: running...	{}
694	2026-01-09 14:45:00.824678	WARN	Notification job: done.	{}
696	2026-01-09 15:00:00.098689	WARN	Notification job: running...	{}
695	2026-01-09 15:00:00.09428	WARN	Notification job: done.	{}
697	2026-01-09 15:00:01.33857	WARN	Notification job: running...	{}
698	2026-01-09 15:00:01.38069	WARN	Notification job: done.	{}
700	2026-01-09 15:15:00.117941	WARN	Notification job: running...	{}
699	2026-01-09 15:15:00.104145	WARN	Notification job: done.	{}
701	2026-01-09 15:15:00.826405	WARN	Notification job: done.	{}
702	2026-01-09 15:15:00.853195	WARN	Notification job: running...	{}
703	2026-01-09 19:15:00.126578	WARN	Notification job: running...	{}
704	2026-01-09 19:15:00.126967	WARN	Notification job: done.	{}
705	2026-01-09 19:15:00.714269	WARN	Notification job: done.	{}
706	2026-01-09 19:15:00.714968	WARN	Notification job: running...	{}
707	2026-01-09 19:30:00.082319	WARN	Notification job: running...	{}
708	2026-01-09 19:30:00.082178	WARN	Notification job: done.	{}
709	2026-01-09 19:30:00.297847	WARN	Notification job: done.	{}
710	2026-01-09 19:30:00.302059	WARN	Notification job: running...	{}
711	2026-01-09 19:45:00.09814	WARN	Notification job: running...	{}
712	2026-01-09 19:45:00.098633	WARN	Notification job: done.	{}
713	2026-01-09 19:45:00.533585	WARN	Notification job: running...	{}
714	2026-01-09 19:45:00.53384	WARN	Notification job: done.	{}
715	2026-01-09 20:00:00.084472	WARN	Notification job: running...	{}
716	2026-01-09 20:00:00.138646	WARN	Notification job: done.	{}
717	2026-01-09 20:00:00.372516	WARN	Notification job: running...	{}
718	2026-01-09 20:00:00.394619	WARN	Notification job: done.	{}
719	2026-01-09 20:15:00.186721	WARN	Notification job: done.	{}
720	2026-01-09 20:15:00.182837	WARN	Notification job: running...	{}
721	2026-01-09 20:15:00.922326	WARN	Notification job: running...	{}
722	2026-01-09 20:15:00.924975	WARN	Notification job: done.	{}
723	2026-01-09 20:30:00.072246	WARN	Notification job: running...	{}
724	2026-01-09 20:30:00.075221	WARN	Notification job: done.	{}
725	2026-01-09 20:30:00.245035	WARN	Notification job: done.	{}
726	2026-01-09 20:30:00.271656	WARN	Notification job: running...	{}
727	2026-01-09 20:45:00.074943	WARN	Notification job: running...	{}
728	2026-01-09 20:45:00.079829	WARN	Notification job: done.	{}
729	2026-01-09 20:45:00.56948	WARN	Notification job: running...	{}
730	2026-01-09 20:45:00.58543	WARN	Notification job: done.	{}
731	2026-01-09 21:00:00.153854	WARN	Notification job: running...	{}
732	2026-01-09 21:00:00.184118	WARN	Notification job: done.	{}
733	2026-01-09 21:00:00.408949	WARN	Notification job: running...	{}
734	2026-01-09 21:00:00.409353	WARN	Notification job: done.	{}
736	2026-01-09 21:15:00.097456	WARN	Notification job: running...	{}
735	2026-01-09 21:15:00.098207	WARN	Notification job: done.	{}
737	2026-01-09 21:15:00.488145	WARN	Notification job: running...	{}
738	2026-01-09 21:15:00.492649	WARN	Notification job: done.	{}
740	2026-01-09 21:30:00.549044	WARN	Notification job: done.	{}
739	2026-01-09 21:30:00.584626	WARN	Notification job: running...	{}
741	2026-01-09 21:30:54.398154	security	Invalid customer login for email: aisha.demisse@example.com	{"type": "FAILED_LOGIN", "email": "aisha.demisse@example.com", "company_id": "comp-002", "customer_id": "CUS-01"}
742	2026-01-09 21:31:37.424336	security	Invalid customer login for email: aisha.demisse@example.com	{"type": "FAILED_LOGIN", "email": "aisha.demisse@example.com", "user_id": "CUS-01", "company_id": "comp-002"}
743	2026-01-09 21:45:00.07372	WARN	Notification job: running...	{}
744	2026-01-09 21:45:00.08232	WARN	Notification job: done.	{}
745	2026-01-09 21:45:00.665211	WARN	Notification job: running...	{}
746	2026-01-09 21:45:00.704921	WARN	Notification job: done.	{}
747	2026-01-09 22:00:00.087528	WARN	Notification job: running...	{}
748	2026-01-09 22:00:00.09252	WARN	Notification job: done.	{}
749	2026-01-09 22:00:00.173074	WARN	Notification job: running...	{}
750	2026-01-09 22:00:00.20975	WARN	Notification job: done.	{}
751	2026-01-09 22:15:00.160321	WARN	Notification job: running...	{}
752	2026-01-09 22:15:00.159391	WARN	Notification job: done.	{}
753	2026-01-09 22:15:00.757333	WARN	Notification job: done.	{}
754	2026-01-09 22:15:00.761451	WARN	Notification job: running...	{}
755	2026-01-09 22:30:00.401822	WARN	Notification job: running...	{}
756	2026-01-09 22:30:00.402434	WARN	Notification job: done.	{}
757	2026-01-09 22:30:00.464103	WARN	Notification job: done.	{}
758	2026-01-09 22:30:00.469667	WARN	Notification job: running...	{}
759	2026-01-09 22:45:00.102495	WARN	Notification job: running...	{}
760	2026-01-09 22:45:00.102797	WARN	Notification job: done.	{}
761	2026-01-09 22:45:00.34192	WARN	Notification job: running...	{}
762	2026-01-09 22:45:00.344448	WARN	Notification job: done.	{}
763	2026-01-09 23:00:00.091953	WARN	Notification job: done.	{}
764	2026-01-09 23:00:00.269014	WARN	Notification job: running...	{}
765	2026-01-09 23:00:00.517725	WARN	Notification job: done.	{}
766	2026-01-09 23:00:00.522142	WARN	Notification job: running...	{}
768	2026-01-09 23:15:00.131422	WARN	Notification job: done.	{}
767	2026-01-09 23:15:00.131274	WARN	Notification job: running...	{}
769	2026-01-09 23:15:00.680576	WARN	Notification job: running...	{}
770	2026-01-09 23:15:00.701299	WARN	Notification job: done.	{}
771	2026-01-09 23:30:00.084656	WARN	Notification job: running...	{}
772	2026-01-09 23:30:00.091461	WARN	Notification job: done.	{}
773	2026-01-09 23:30:00.338766	WARN	Notification job: done.	{}
774	2026-01-09 23:30:00.33907	WARN	Notification job: running...	{}
775	2026-01-09 23:45:00.096901	WARN	Notification job: running...	{}
776	2026-01-09 23:45:00.10291	WARN	Notification job: done.	{}
777	2026-01-09 23:45:00.439854	WARN	Notification job: running...	{}
778	2026-01-09 23:45:00.444399	WARN	Notification job: done.	{}
779	2026-01-10 00:00:00.099426	WARN	Running daily billing job...	{}
780	2026-01-10 00:00:00.144813	WARN	Notification job: running...	{}
781	2026-01-10 00:00:00.148682	WARN	Telegram Automation Job: running...	{}
782	2026-01-10 00:00:00.160548	WARN	Notification job: done.	{}
783	2026-01-10 00:00:00.181978	WARN	Telegram Automation Job: done.	{}
784	2026-01-10 00:00:01.409426	WARN	Telegram Automation Job: running...	{}
785	2026-01-10 00:00:02.051691	WARN	Running daily billing job...	{}
786	2026-01-10 00:00:02.052074	WARN	Notification job: done.	{}
787	2026-01-10 00:00:02.052279	WARN	Notification job: running...	{}
788	2026-01-10 00:00:02.255548	WARN	Telegram Automation Job: done.	{}
789	2026-01-10 00:15:00.077613	WARN	Notification job: running...	{}
790	2026-01-10 00:15:00.083154	WARN	Notification job: done.	{}
791	2026-01-10 00:15:00.27612	WARN	Notification job: done.	{}
792	2026-01-10 00:15:00.280392	WARN	Notification job: running...	{}
793	2026-01-10 00:30:00.092181	WARN	Notification job: running...	{}
794	2026-01-10 00:30:00.112212	WARN	Notification job: done.	{}
795	2026-01-10 00:30:00.1144	WARN	Notification job: done.	{}
796	2026-01-10 00:30:02.10548	WARN	Notification job: running...	{}
797	2026-01-10 00:45:01.137925	WARN	Notification job: running...	{}
798	2026-01-10 00:45:01.30531	WARN	Notification job: done.	{}
799	2026-01-10 00:45:01.638662	WARN	Notification job: running...	{}
800	2026-01-10 00:45:01.638766	WARN	Notification job: done.	{}
801	2026-01-10 01:00:00.196085	WARN	Notification job: running...	{}
802	2026-01-10 01:00:00.196384	WARN	Notification job: done.	{}
803	2026-01-10 01:00:00.261708	WARN	Notification job: done.	{}
804	2026-01-10 01:00:00.277462	WARN	Notification job: running...	{}
805	2026-01-10 01:15:00.486979	WARN	Notification job: done.	{}
806	2026-01-10 01:15:00.584573	WARN	Notification job: running...	{}
807	2026-01-10 01:15:00.878179	WARN	Notification job: done.	{}
808	2026-01-10 01:15:00.928959	WARN	Notification job: running...	{}
810	2026-01-10 01:30:00.818944	WARN	Notification job: done.	{}
809	2026-01-10 01:30:00.753512	WARN	Notification job: running...	{}
811	2026-01-10 01:30:00.954235	WARN	Notification job: running...	{}
812	2026-01-10 01:30:00.970772	WARN	Notification job: done.	{}
813	2026-01-10 09:30:00.198106	WARN	Notification job: done.	{}
814	2026-01-10 09:30:00.2111	WARN	Notification job: running...	{}
815	2026-01-10 09:45:00.089774	WARN	Notification job: done.	{}
816	2026-01-10 09:45:00.089442	WARN	Notification job: running...	{}
817	2026-01-10 10:00:00.065878	WARN	Notification job: running...	{}
818	2026-01-10 10:00:02.112687	WARN	Notification job: done.	{}
819	2026-01-10 10:15:00.080432	WARN	Notification job: running...	{}
820	2026-01-10 10:15:00.125779	WARN	Notification job: done.	{}
821	2026-01-10 10:30:00.447152	WARN	Notification job: running...	{}
822	2026-01-10 10:30:00.449155	WARN	Notification job: done.	{}
823	2026-01-10 10:45:00.255235	WARN	Notification job: done.	{}
824	2026-01-10 10:45:00.255612	WARN	Notification job: running...	{}
825	2026-01-10 14:29:56.688768	security	Admin login attempt for non-existent email: aisha.demisse@example.com	{"role": "admin", "type": "FAILED_LOGIN", "email": "aisha.demisse@example.com"}
826	2026-01-10 14:30:00.19408	WARN	Notification job: running...	{}
827	2026-01-10 14:30:00.293988	WARN	Notification job: done.	{}
828	2026-01-10 14:45:00.830826	WARN	Notification job: done.	{}
829	2026-01-10 14:45:00.864893	WARN	Notification job: running...	{}
830	2026-01-10 15:00:00.228415	WARN	Notification job: done.	{}
831	2026-01-10 15:00:02.332886	WARN	Notification job: running...	{}
\.


--
-- Data for Name: tasks; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tasks (id, task_id, company_id, project_id, name, description, status, priority, assignee_id, start_date, due_date, progress, qc_required, qc_result, rework_reason, labor_hours, material_costs, incentive, penalty, materials_used, tools_used, duration, dependencies, rework_of_task_id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: tax_filings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tax_filings (id, company_id, period, total_tax, data, created_at) FROM stdin;
\.


--
-- Data for Name: tax_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tax_settings (company_id, id, settings, created_at, updated_at) FROM stdin;
comp-002	default	{"rates": [{"name": "asdasd", "rate": 12, "regions": "ethiopia"}], "exemptions": 0}	2025-12-29 20:21:38.099401	2025-12-29 20:21:38.836453
\.


--
-- Data for Name: telegram_automation_rules; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.telegram_automation_rules (id, company_id, rule_type, threshold, target_subscriber_type, is_active, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: telegram_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.telegram_settings (company_id, bot_token, bot_username, is_active, owner_chat_id, created_at, updated_at) FROM stdin;
comp-002	1597641361:AAF9-hSHLN5x2aq-G16NWDn2XF7YSkGrwso	\N	t	1471470726	2026-01-08 19:57:40.957155	2026-01-08 20:21:46.68588
\.


--
-- Data for Name: telegram_subscribers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.telegram_subscribers (id, company_id, subscriber_type, external_id, chat_id, is_active, created_at) FROM stdin;
1	comp-002	Employee	EMP-01	1471470726	t	2026-01-08 20:21:02.695297
\.


--
-- Data for Name: tenant_invoices; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tenant_invoices (id, company_id, invoice_number, billing_period, amount, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: tools_machinery; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tools_machinery (id, company_id, asset_id, name, type, serial_number, manufacturer, model_number, purchase_date, cost, status, location, last_maintenance_date, next_maintenance_date, assigned_to, notes, image_url, created_at, updated_at) FROM stdin;
1	comp-002	tool-001	CNC ROUTER	Hand Tool/Power Tool	zczxzxc	asdsda	asdas	2025-11-15	1232.00	Under Maintenance	1	2026-01-03	2026-01-20	EMP-003	adsadas	/uploads/Alpha_Solutions_PLC/tools/1767819519092-ChatGPT Image Dec 10, 2025, 01_15_52 AM.png	2026-01-07 23:56:05.616404	2026-01-07 23:58:39.174753
\.


--
-- Data for Name: units_of_measure; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.units_of_measure (company_id, uom_id, name) FROM stdin;
comp-002	uom-001	kg
comp-002	uom-002	meter
\.


--
-- Data for Name: user_profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_profiles (id, company_id, user_id, name, email, phone, password, role, created_at, updated_at) FROM stdin;
1	comp-002	USR-02	asd	abel@a.a	admin1@mail.com	123	owner	2025-12-18 13:22:56.349437	2025-12-18 13:22:56.349437
2	comp-002	USR-03	asdfas	a@a.a	231312	123	sub_admin	2025-12-18 13:22:56.360371	2025-12-18 13:22:56.360371
3	comp-003	USR-02	asd	asd@asdq.xs	admin1@mail.com	1234	owner	2025-12-20 20:08:05.578454	2025-12-20 20:08:05.578454
5	comp-004	USR-02	asd	asd@asdq.xs	admin1@mail.com	1234	owner	2025-12-20 20:11:19.245187	2025-12-20 20:11:19.245187
6	comp-004	USR-03	zs	asd@asdqa.xs	myabets4@gmail.dcom	vsdfvzdfb	sub_admin	2025-12-20 20:11:19.260276	2025-12-20 20:11:19.260276
4	comp-003	USR-03	zs	ya@a.a	myabets4@gmail.dcom	1	sub_admin	2025-12-20 20:08:05.585798	2025-12-20 20:08:05.585798
7	comp-002	USR-000004	Yabets Mebratu	abeltamrat@gmail.com	+251949234556	pass@Yabets	staff	2026-01-08 14:50:38.730608	2026-01-08 15:10:35.694613
8	comp-005	USR-02			admin1@mail.com	1234	owner	2026-01-09 14:24:30.389687	2026-01-09 14:24:30.389687
9	comp-005	USR-03					sub_admin	2026-01-09 14:24:30.485999	2026-01-09 14:24:30.485999
10	comp-006	USR-02	abel Tamrat	abelq@m.m	admin1@mail.com	123	owner	2026-01-09 14:47:34.885651	2026-01-09 14:47:34.885651
11	comp-006	USR-03	Yabets Mebratu	kasdas@asd.asdf	0949134450	123	sub_admin	2026-01-09 14:47:34.93416	2026-01-09 14:47:34.93416
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, company_id, user_id, is_system_admin, created_at, is_active) FROM stdin;
1	comp-002	USR-02	f	2025-12-18 13:22:56.349437	t
2	comp-002	USR-03	f	2025-12-18 13:22:56.360371	t
3	comp-003	USR-02	f	2025-12-20 20:08:05.578454	t
4	comp-003	USR-03	f	2025-12-20 20:08:05.585798	t
5	comp-004	USR-02	f	2025-12-20 20:11:19.245187	t
6	comp-004	USR-03	f	2025-12-20 20:11:19.260276	t
7	comp-002	USR-000004	f	2026-01-08 14:50:38.730608	t
8	comp-005	USR-02	f	2026-01-09 14:24:30.389687	t
9	comp-005	USR-03	f	2026-01-09 14:24:30.485999	t
10	comp-006	USR-02	f	2026-01-09 14:47:34.885651	t
11	comp-006	USR-03	f	2026-01-09 14:47:34.93416	t
\.


--
-- Name: admin_login_sessions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.admin_login_sessions_id_seq', 19, true);


--
-- Name: admin_rbac_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.admin_rbac_id_seq', 2, true);


--
-- Name: admin_roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.admin_roles_id_seq', 1, true);


--
-- Name: admin_users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.admin_users_id_seq', 5, true);


--
-- Name: ap_discrepancies_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.ap_discrepancies_id_seq', 1, false);


--
-- Name: ap_invoice_attachments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.ap_invoice_attachments_id_seq', 1, false);


--
-- Name: api_request_counts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.api_request_counts_id_seq', 3271, true);


--
-- Name: api_route_counts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.api_route_counts_id_seq', 3271, true);


--
-- Name: ar_invoice_attachments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.ar_invoice_attachments_id_seq', 1, false);


--
-- Name: ar_payments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.ar_payments_id_seq', 1, false);


--
-- Name: assigned_tools_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.assigned_tools_id_seq', 1, false);


--
-- Name: audit_logs_audit_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.audit_logs_audit_id_seq', 654, true);


--
-- Name: company_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.company_id_seq', 6, true);


--
-- Name: company_profiles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.company_profiles_id_seq', 12, true);


--
-- Name: currency_exchange_rates_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.currency_exchange_rates_id_seq', 1, false);


--
-- Name: customer_profiles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.customer_profiles_id_seq', 3, true);


--
-- Name: customers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.customers_id_seq', 3, true);


--
-- Name: departments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.departments_id_seq', 5, true);


--
-- Name: designs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.designs_id_seq', 3, true);


--
-- Name: employee_contractor_details_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employee_contractor_details_id_seq', 1, false);


--
-- Name: employee_emergency_contacts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employee_emergency_contacts_id_seq', 23, true);


--
-- Name: employee_employment_details_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employee_employment_details_id_seq', 5, true);


--
-- Name: employee_full_time_details_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employee_full_time_details_id_seq', 2, true);


--
-- Name: employee_leave_balances_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employee_leave_balances_id_seq', 1, false);


--
-- Name: employee_part_time_details_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employee_part_time_details_id_seq', 1, false);


--
-- Name: employee_part_time_schedule_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employee_part_time_schedule_id_seq', 1, false);


--
-- Name: employee_skills_certifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employee_skills_certifications_id_seq', 53, true);


--
-- Name: financial_periods_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.financial_periods_id_seq', 4, true);


--
-- Name: job_levels_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.job_levels_id_seq', 8, true);


--
-- Name: jobs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.jobs_id_seq', 5, true);


--
-- Name: journal_mappings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.journal_mappings_id_seq', 1, false);


--
-- Name: leads_attachments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.leads_attachments_id_seq', 1, true);


--
-- Name: leads_profile_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.leads_profile_id_seq', 1, true);


--
-- Name: leave_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.leave_requests_id_seq', 1, true);


--
-- Name: ledger_entries_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.ledger_entries_id_seq', 1, false);


--
-- Name: locations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.locations_id_seq', 4, true);


--
-- Name: login_sessions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.login_sessions_id_seq', 43, true);


--
-- Name: maintenance_records_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.maintenance_records_id_seq', 1, true);


--
-- Name: offboarding_processes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.offboarding_processes_id_seq', 1, false);


--
-- Name: offboarding_templates_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.offboarding_templates_id_seq', 1, false);


--
-- Name: onboarding_processes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.onboarding_processes_id_seq', 1, true);


--
-- Name: onboarding_templates_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.onboarding_templates_id_seq', 1, true);


--
-- Name: order_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.order_items_id_seq', 3, true);


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.orders_id_seq', 2, true);


--
-- Name: payments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.payments_id_seq', 6, true);


--
-- Name: payroll_postings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.payroll_postings_id_seq', 1, false);


--
-- Name: payroll_runs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.payroll_runs_id_seq', 1, false);


--
-- Name: payslips_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.payslips_id_seq', 1, false);


--
-- Name: performance_feedback_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.performance_feedback_id_seq', 1, false);


--
-- Name: performance_reviews_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.performance_reviews_id_seq', 1, true);


--
-- Name: permissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.permissions_id_seq', 1, false);


--
-- Name: pricing_tier_versions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.pricing_tier_versions_id_seq', 1, true);


--
-- Name: product_costing_rules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.product_costing_rules_id_seq', 5, true);


--
-- Name: product_nesting_job_parts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.product_nesting_job_parts_id_seq', 1, false);


--
-- Name: product_nesting_jobs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.product_nesting_jobs_id_seq', 1, false);


--
-- Name: product_nesting_layouts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.product_nesting_layouts_id_seq', 1, false);


--
-- Name: product_nesting_materials_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.product_nesting_materials_id_seq', 1, false);


--
-- Name: product_nesting_parts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.product_nesting_parts_id_seq', 1, false);


--
-- Name: product_offcuts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.product_offcuts_id_seq', 1, false);


--
-- Name: product_profile_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.product_profile_id_seq', 1, true);


--
-- Name: product_variants_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.product_variants_id_seq', 1, false);


--
-- Name: project_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.project_items_id_seq', 1, false);


--
-- Name: project_team_members_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.project_team_members_id_seq', 2, true);


--
-- Name: project_tool_assignments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.project_tool_assignments_id_seq', 1, false);


--
-- Name: project_uploaded_files_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.project_uploaded_files_id_seq', 1, false);


--
-- Name: projects_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.projects_id_seq', 2, true);


--
-- Name: quote_attachments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.quote_attachments_id_seq', 1, false);


--
-- Name: quote_item_attachments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.quote_item_attachments_id_seq', 1, false);


--
-- Name: quote_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.quote_items_id_seq', 1, true);


--
-- Name: raw_material_movements_movement_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.raw_material_movements_movement_id_seq', 1, true);


--
-- Name: raw_materials_profile_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.raw_materials_profile_id_seq', 1, true);


--
-- Name: rbac_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.rbac_id_seq', 6, true);


--
-- Name: roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.roles_id_seq', 2, true);


--
-- Name: security_risk_scores_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.security_risk_scores_id_seq', 1, false);


--
-- Name: shift_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.shift_id_seq', 1, false);


--
-- Name: sms_queue_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.sms_queue_id_seq', 1, true);


--
-- Name: sms_templates_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.sms_templates_id_seq', 3, true);


--
-- Name: system_backups_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.system_backups_id_seq', 6, true);


--
-- Name: system_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.system_logs_id_seq', 831, true);


--
-- Name: tasks_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tasks_id_seq', 1, false);


--
-- Name: tasks_id_seq1; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tasks_id_seq1', 1, false);


--
-- Name: tax_filings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tax_filings_id_seq', 1, false);


--
-- Name: telegram_automation_rules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.telegram_automation_rules_id_seq', 1, false);


--
-- Name: telegram_subscribers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.telegram_subscribers_id_seq', 1, true);


--
-- Name: tenant_invoices_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tenant_invoices_id_seq', 1, false);


--
-- Name: tools_machinery_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tools_machinery_id_seq', 1, true);


--
-- Name: user_profiles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.user_profiles_id_seq', 11, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 11, true);


--
-- Name: admin_login_sessions admin_login_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_login_sessions
    ADD CONSTRAINT admin_login_sessions_pkey PRIMARY KEY (id);


--
-- Name: admin_rbac admin_rbac_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_rbac
    ADD CONSTRAINT admin_rbac_pkey PRIMARY KEY (id);


--
-- Name: admin_roles admin_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_roles
    ADD CONSTRAINT admin_roles_pkey PRIMARY KEY (id);


--
-- Name: admin_users admin_users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_email_key UNIQUE (email);


--
-- Name: admin_users admin_users_phone_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_phone_key UNIQUE (phone);


--
-- Name: admin_users admin_users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_pkey PRIMARY KEY (id);


--
-- Name: admin_users admin_users_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_user_id_key UNIQUE (user_id);


--
-- Name: ap_discrepancies ap_discrepancies_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ap_discrepancies
    ADD CONSTRAINT ap_discrepancies_pkey PRIMARY KEY (id);


--
-- Name: ap_invoice_attachments ap_invoice_attachments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ap_invoice_attachments
    ADD CONSTRAINT ap_invoice_attachments_pkey PRIMARY KEY (id);


--
-- Name: ap_invoice_lines ap_invoice_lines_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ap_invoice_lines
    ADD CONSTRAINT ap_invoice_lines_pkey PRIMARY KEY (company_id, invoice_id, line_number);


--
-- Name: ap_invoices ap_invoices_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ap_invoices
    ADD CONSTRAINT ap_invoices_pkey PRIMARY KEY (company_id, invoice_id);


--
-- Name: api_request_counts api_request_counts_company_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.api_request_counts
    ADD CONSTRAINT api_request_counts_company_id_user_id_key UNIQUE (company_id, user_id);


--
-- Name: api_request_counts api_request_counts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.api_request_counts
    ADD CONSTRAINT api_request_counts_pkey PRIMARY KEY (id);


--
-- Name: api_route_counts api_route_counts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.api_route_counts
    ADD CONSTRAINT api_route_counts_pkey PRIMARY KEY (id);


--
-- Name: api_route_counts api_route_counts_route_method_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.api_route_counts
    ADD CONSTRAINT api_route_counts_route_method_key UNIQUE (route, method);


--
-- Name: ar_invoice_attachments ar_invoice_attachments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ar_invoice_attachments
    ADD CONSTRAINT ar_invoice_attachments_pkey PRIMARY KEY (id);


--
-- Name: ar_invoice_lines ar_invoice_lines_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ar_invoice_lines
    ADD CONSTRAINT ar_invoice_lines_pkey PRIMARY KEY (company_id, invoice_id, line_number);


--
-- Name: ar_invoices ar_invoices_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ar_invoices
    ADD CONSTRAINT ar_invoices_pkey PRIMARY KEY (company_id, invoice_id);


--
-- Name: ar_payments ar_payments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ar_payments
    ADD CONSTRAINT ar_payments_pkey PRIMARY KEY (id);


--
-- Name: assets assets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assets
    ADD CONSTRAINT assets_pkey PRIMARY KEY (company_id, asset_id);


--
-- Name: assigned_tools assigned_tools_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assigned_tools
    ADD CONSTRAINT assigned_tools_pkey PRIMARY KEY (id);


--
-- Name: attendance_logs attendance_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance_logs
    ADD CONSTRAINT attendance_logs_pkey PRIMARY KEY (company_id, attendance_id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (audit_id);


--
-- Name: bom_components bom_components_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bom_components
    ADD CONSTRAINT bom_components_pkey PRIMARY KEY (component_id);


--
-- Name: boms boms_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.boms
    ADD CONSTRAINT boms_pkey PRIMARY KEY (bom_id);


--
-- Name: budget_lines budget_lines_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.budget_lines
    ADD CONSTRAINT budget_lines_pkey PRIMARY KEY (company_id, budget_id, budget_line_id);


--
-- Name: budgets budgets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.budgets
    ADD CONSTRAINT budgets_pkey PRIMARY KEY (company_id, budget_id);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (company_id, category_id);


--
-- Name: chart_of_accounts chart_of_accounts_company_id_account_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chart_of_accounts
    ADD CONSTRAINT chart_of_accounts_company_id_account_number_key UNIQUE (company_id, account_number);


--
-- Name: chart_of_accounts chart_of_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chart_of_accounts
    ADD CONSTRAINT chart_of_accounts_pkey PRIMARY KEY (company_id, account_id);


--
-- Name: companies companies_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.companies
    ADD CONSTRAINT companies_pkey PRIMARY KEY (company_id);


--
-- Name: company_profiles company_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_profiles
    ADD CONSTRAINT company_profiles_pkey PRIMARY KEY (id);


--
-- Name: compensation_settings compensation_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.compensation_settings
    ADD CONSTRAINT compensation_settings_pkey PRIMARY KEY (company_id, employee_id);


--
-- Name: currencies currencies_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.currencies
    ADD CONSTRAINT currencies_pkey PRIMARY KEY (company_id, id);


--
-- Name: currency_exchange_rates currency_exchange_rates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.currency_exchange_rates
    ADD CONSTRAINT currency_exchange_rates_pkey PRIMARY KEY (id);


--
-- Name: customer_profiles customer_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_profiles
    ADD CONSTRAINT customer_profiles_pkey PRIMARY KEY (id);


--
-- Name: customers customers_company_id_customer_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_company_id_customer_id_key UNIQUE (company_id, customer_id);


--
-- Name: customers customers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_pkey PRIMARY KEY (id);


--
-- Name: departments departments_company_id_department_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_company_id_department_id_key UNIQUE (company_id, department_id);


--
-- Name: departments departments_company_id_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_company_id_name_key UNIQUE (company_id, name);


--
-- Name: departments departments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_pkey PRIMARY KEY (id);


--
-- Name: designs designs_company_id_design_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.designs
    ADD CONSTRAINT designs_company_id_design_id_key UNIQUE (company_id, design_id);


--
-- Name: designs designs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.designs
    ADD CONSTRAINT designs_pkey PRIMARY KEY (id);


--
-- Name: dynamic_bom_rules dynamic_bom_rules_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dynamic_bom_rules
    ADD CONSTRAINT dynamic_bom_rules_pkey PRIMARY KEY (rule_id);


--
-- Name: employee_contractor_details employee_contractor_details_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_contractor_details
    ADD CONSTRAINT employee_contractor_details_pkey PRIMARY KEY (id);


--
-- Name: employee_emergency_contacts employee_emergency_contacts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_emergency_contacts
    ADD CONSTRAINT employee_emergency_contacts_pkey PRIMARY KEY (id);


--
-- Name: employee_employment_details employee_employment_details_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_employment_details
    ADD CONSTRAINT employee_employment_details_pkey PRIMARY KEY (id);


--
-- Name: employee_full_time_details employee_full_time_details_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_full_time_details
    ADD CONSTRAINT employee_full_time_details_pkey PRIMARY KEY (id);


--
-- Name: employee_leave_balances employee_leave_balances_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_leave_balances
    ADD CONSTRAINT employee_leave_balances_pkey PRIMARY KEY (id);


--
-- Name: employee_part_time_details employee_part_time_details_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_part_time_details
    ADD CONSTRAINT employee_part_time_details_pkey PRIMARY KEY (id);


--
-- Name: employee_part_time_schedule employee_part_time_schedule_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_part_time_schedule
    ADD CONSTRAINT employee_part_time_schedule_pkey PRIMARY KEY (id);


--
-- Name: employee_skills_certifications employee_skills_certifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_skills_certifications
    ADD CONSTRAINT employee_skills_certifications_pkey PRIMARY KEY (id);


--
-- Name: employees employees_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_pkey PRIMARY KEY (company_id, employee_id);


--
-- Name: financial_periods financial_periods_company_id_period_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.financial_periods
    ADD CONSTRAINT financial_periods_company_id_period_id_key UNIQUE (company_id, period_id);


--
-- Name: financial_periods financial_periods_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.financial_periods
    ADD CONSTRAINT financial_periods_pkey PRIMARY KEY (id);


--
-- Name: finished_products finished_products_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.finished_products
    ADD CONSTRAINT finished_products_pkey PRIMARY KEY (company_id, finished_product_id);


--
-- Name: fiscal_settings fiscal_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fiscal_settings
    ADD CONSTRAINT fiscal_settings_pkey PRIMARY KEY (company_id);


--
-- Name: job_levels job_levels_company_id_department_id_job_id_level_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_levels
    ADD CONSTRAINT job_levels_company_id_department_id_job_id_level_id_key UNIQUE (company_id, department_id, job_id, level_id);


--
-- Name: job_levels job_levels_company_id_department_id_job_id_level_order_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_levels
    ADD CONSTRAINT job_levels_company_id_department_id_job_id_level_order_key UNIQUE (company_id, department_id, job_id, level_order);


--
-- Name: job_levels job_levels_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_levels
    ADD CONSTRAINT job_levels_pkey PRIMARY KEY (id);


--
-- Name: jobs jobs_company_id_department_id_job_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_company_id_department_id_job_id_key UNIQUE (company_id, department_id, job_id);


--
-- Name: jobs jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_pkey PRIMARY KEY (id);


--
-- Name: journal_entries journal_entries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.journal_entries
    ADD CONSTRAINT journal_entries_pkey PRIMARY KEY (company_id, journal_id);


--
-- Name: journal_lines journal_lines_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.journal_lines
    ADD CONSTRAINT journal_lines_pkey PRIMARY KEY (company_id, journal_id, line_number);


--
-- Name: journal_mappings journal_mappings_company_id_event_type_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.journal_mappings
    ADD CONSTRAINT journal_mappings_company_id_event_type_key UNIQUE (company_id, event_type);


--
-- Name: journal_mappings journal_mappings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.journal_mappings
    ADD CONSTRAINT journal_mappings_pkey PRIMARY KEY (id);


--
-- Name: leads_attachments leads_attachments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads_attachments
    ADD CONSTRAINT leads_attachments_pkey PRIMARY KEY (id);


--
-- Name: leads leads_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_pkey PRIMARY KEY (company_id, lead_id);


--
-- Name: leads_profile leads_profile_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads_profile
    ADD CONSTRAINT leads_profile_pkey PRIMARY KEY (id);


--
-- Name: leave_requests leave_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_requests
    ADD CONSTRAINT leave_requests_pkey PRIMARY KEY (id);


--
-- Name: ledger_balances ledger_balances_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ledger_balances
    ADD CONSTRAINT ledger_balances_pkey PRIMARY KEY (company_id, account_id);


--
-- Name: ledger_entries ledger_entries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ledger_entries
    ADD CONSTRAINT ledger_entries_pkey PRIMARY KEY (id);


--
-- Name: liabilities liabilities_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.liabilities
    ADD CONSTRAINT liabilities_pkey PRIMARY KEY (company_id, id);


--
-- Name: loans loans_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loans
    ADD CONSTRAINT loans_pkey PRIMARY KEY (company_id, id);


--
-- Name: locations locations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_pkey PRIMARY KEY (id);


--
-- Name: login_sessions login_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.login_sessions
    ADD CONSTRAINT login_sessions_pkey PRIMARY KEY (id);


--
-- Name: maintenance_records maintenance_records_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.maintenance_records
    ADD CONSTRAINT maintenance_records_pkey PRIMARY KEY (id);


--
-- Name: offboarding_processes offboarding_processes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.offboarding_processes
    ADD CONSTRAINT offboarding_processes_pkey PRIMARY KEY (id);


--
-- Name: offboarding_templates offboarding_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.offboarding_templates
    ADD CONSTRAINT offboarding_templates_pkey PRIMARY KEY (id);


--
-- Name: onboarding_processes onboarding_processes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.onboarding_processes
    ADD CONSTRAINT onboarding_processes_pkey PRIMARY KEY (id);


--
-- Name: onboarding_templates onboarding_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.onboarding_templates
    ADD CONSTRAINT onboarding_templates_pkey PRIMARY KEY (id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_company_id_order_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_company_id_order_id_key UNIQUE (company_id, order_id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: payroll_postings payroll_postings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payroll_postings
    ADD CONSTRAINT payroll_postings_pkey PRIMARY KEY (id);


--
-- Name: payroll_runs payroll_runs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payroll_runs
    ADD CONSTRAINT payroll_runs_pkey PRIMARY KEY (id);


--
-- Name: payslips payslips_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payslips
    ADD CONSTRAINT payslips_pkey PRIMARY KEY (id);


--
-- Name: performance_feedback performance_feedback_company_id_feedback_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.performance_feedback
    ADD CONSTRAINT performance_feedback_company_id_feedback_id_key UNIQUE (company_id, feedback_id);


--
-- Name: performance_feedback performance_feedback_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.performance_feedback
    ADD CONSTRAINT performance_feedback_pkey PRIMARY KEY (id);


--
-- Name: performance_reviews performance_reviews_company_id_review_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.performance_reviews
    ADD CONSTRAINT performance_reviews_company_id_review_id_key UNIQUE (company_id, review_id);


--
-- Name: performance_reviews performance_reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.performance_reviews
    ADD CONSTRAINT performance_reviews_pkey PRIMARY KEY (id);


--
-- Name: permissions permissions_company_id_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.permissions
    ADD CONSTRAINT permissions_company_id_name_key UNIQUE (company_id, name);


--
-- Name: permissions permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.permissions
    ADD CONSTRAINT permissions_pkey PRIMARY KEY (id);


--
-- Name: pricing_tier_versions pricing_tier_versions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pricing_tier_versions
    ADD CONSTRAINT pricing_tier_versions_pkey PRIMARY KEY (id);


--
-- Name: pricing_tier_versions pricing_tier_versions_tier_id_version_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pricing_tier_versions
    ADD CONSTRAINT pricing_tier_versions_tier_id_version_key UNIQUE (tier_id, version);


--
-- Name: pricing_tiers pricing_tiers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pricing_tiers
    ADD CONSTRAINT pricing_tiers_pkey PRIMARY KEY (tier_id);


--
-- Name: product_categories product_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_categories
    ADD CONSTRAINT product_categories_pkey PRIMARY KEY (company_id, category_id);


--
-- Name: product_costing_rules product_costing_rules_company_id_rule_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_costing_rules
    ADD CONSTRAINT product_costing_rules_company_id_rule_id_key UNIQUE (company_id, rule_id);


--
-- Name: product_costing_rules product_costing_rules_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_costing_rules
    ADD CONSTRAINT product_costing_rules_pkey PRIMARY KEY (id);


--
-- Name: product_nesting_job_parts product_nesting_job_parts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_job_parts
    ADD CONSTRAINT product_nesting_job_parts_pkey PRIMARY KEY (id);


--
-- Name: product_nesting_jobs product_nesting_jobs_company_id_job_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_jobs
    ADD CONSTRAINT product_nesting_jobs_company_id_job_id_key UNIQUE (company_id, job_id);


--
-- Name: product_nesting_jobs product_nesting_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_jobs
    ADD CONSTRAINT product_nesting_jobs_pkey PRIMARY KEY (id);


--
-- Name: product_nesting_layouts product_nesting_layouts_company_id_layout_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_layouts
    ADD CONSTRAINT product_nesting_layouts_company_id_layout_id_key UNIQUE (company_id, layout_id);


--
-- Name: product_nesting_layouts product_nesting_layouts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_layouts
    ADD CONSTRAINT product_nesting_layouts_pkey PRIMARY KEY (id);


--
-- Name: product_nesting_materials product_nesting_materials_company_id_material_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_materials
    ADD CONSTRAINT product_nesting_materials_company_id_material_id_key UNIQUE (company_id, material_id);


--
-- Name: product_nesting_materials product_nesting_materials_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_materials
    ADD CONSTRAINT product_nesting_materials_pkey PRIMARY KEY (id);


--
-- Name: product_nesting_parts product_nesting_parts_company_id_part_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_parts
    ADD CONSTRAINT product_nesting_parts_company_id_part_id_key UNIQUE (company_id, part_id);


--
-- Name: product_nesting_parts product_nesting_parts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_parts
    ADD CONSTRAINT product_nesting_parts_pkey PRIMARY KEY (id);


--
-- Name: product_offcuts product_offcuts_company_id_offcut_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_offcuts
    ADD CONSTRAINT product_offcuts_company_id_offcut_id_key UNIQUE (company_id, offcut_id);


--
-- Name: product_offcuts product_offcuts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_offcuts
    ADD CONSTRAINT product_offcuts_pkey PRIMARY KEY (id);


--
-- Name: product_profile product_profile_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_profile
    ADD CONSTRAINT product_profile_pkey PRIMARY KEY (id);


--
-- Name: product_variants product_variants_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_variants
    ADD CONSTRAINT product_variants_pkey PRIMARY KEY (id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (company_id, product_id);


--
-- Name: project_items project_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_items
    ADD CONSTRAINT project_items_pkey PRIMARY KEY (id);


--
-- Name: project_team_members project_team_members_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_team_members
    ADD CONSTRAINT project_team_members_pkey PRIMARY KEY (id);


--
-- Name: project_tool_assignments project_tool_assignments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_tool_assignments
    ADD CONSTRAINT project_tool_assignments_pkey PRIMARY KEY (id);


--
-- Name: project_uploaded_files project_uploaded_files_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_uploaded_files
    ADD CONSTRAINT project_uploaded_files_pkey PRIMARY KEY (id);


--
-- Name: projects projects_company_id_project_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_company_id_project_id_key UNIQUE (company_id, project_id);


--
-- Name: projects projects_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_pkey PRIMARY KEY (id);


--
-- Name: quote_attachments quote_attachments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_attachments
    ADD CONSTRAINT quote_attachments_pkey PRIMARY KEY (id);


--
-- Name: quote_item_attachments quote_item_attachments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_item_attachments
    ADD CONSTRAINT quote_item_attachments_pkey PRIMARY KEY (id);


--
-- Name: quote_items quote_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_items
    ADD CONSTRAINT quote_items_pkey PRIMARY KEY (id);


--
-- Name: quotes quotes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_pkey PRIMARY KEY (company_id, quote_id);


--
-- Name: raw_material_movements raw_material_movements_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.raw_material_movements
    ADD CONSTRAINT raw_material_movements_pkey PRIMARY KEY (movement_id);


--
-- Name: raw_materials raw_materials_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.raw_materials
    ADD CONSTRAINT raw_materials_pkey PRIMARY KEY (company_id, raw_material_id);


--
-- Name: raw_materials_profile raw_materials_profile_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.raw_materials_profile
    ADD CONSTRAINT raw_materials_profile_pkey PRIMARY KEY (id);


--
-- Name: rbac rbac_company_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.rbac
    ADD CONSTRAINT rbac_company_id_user_id_key UNIQUE (company_id, user_id);


--
-- Name: rbac rbac_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.rbac
    ADD CONSTRAINT rbac_pkey PRIMARY KEY (id);


--
-- Name: roles roles_company_id_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_company_id_name_key UNIQUE (company_id, name);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- Name: security_risk_scores security_risk_scores_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.security_risk_scores
    ADD CONSTRAINT security_risk_scores_pkey PRIMARY KEY (id);


--
-- Name: shift shift_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shift
    ADD CONSTRAINT shift_pkey PRIMARY KEY (id);


--
-- Name: shift shift_shift_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shift
    ADD CONSTRAINT shift_shift_id_key UNIQUE (shift_id);


--
-- Name: sms_queue sms_queue_message_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_queue
    ADD CONSTRAINT sms_queue_message_id_key UNIQUE (message_id);


--
-- Name: sms_queue sms_queue_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_queue
    ADD CONSTRAINT sms_queue_pkey PRIMARY KEY (id);


--
-- Name: sms_settings sms_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_settings
    ADD CONSTRAINT sms_settings_pkey PRIMARY KEY (company_id);


--
-- Name: sms_templates sms_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_templates
    ADD CONSTRAINT sms_templates_pkey PRIMARY KEY (id);


--
-- Name: suppliers suppliers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.suppliers
    ADD CONSTRAINT suppliers_pkey PRIMARY KEY (company_id, supplier_id);


--
-- Name: system_backups system_backups_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_backups
    ADD CONSTRAINT system_backups_pkey PRIMARY KEY (id);


--
-- Name: system_logs system_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_logs
    ADD CONSTRAINT system_logs_pkey PRIMARY KEY (id);


--
-- Name: tasks tasks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_pkey PRIMARY KEY (id);


--
-- Name: tasks tasks_task_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_task_id_key UNIQUE (task_id);


--
-- Name: tax_filings tax_filings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tax_filings
    ADD CONSTRAINT tax_filings_pkey PRIMARY KEY (id);


--
-- Name: tax_settings tax_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tax_settings
    ADD CONSTRAINT tax_settings_pkey PRIMARY KEY (company_id, id);


--
-- Name: telegram_automation_rules telegram_automation_rules_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.telegram_automation_rules
    ADD CONSTRAINT telegram_automation_rules_pkey PRIMARY KEY (id);


--
-- Name: telegram_settings telegram_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.telegram_settings
    ADD CONSTRAINT telegram_settings_pkey PRIMARY KEY (company_id);


--
-- Name: telegram_subscribers telegram_subscribers_company_id_chat_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.telegram_subscribers
    ADD CONSTRAINT telegram_subscribers_company_id_chat_id_key UNIQUE (company_id, chat_id);


--
-- Name: telegram_subscribers telegram_subscribers_company_id_subscriber_type_external_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.telegram_subscribers
    ADD CONSTRAINT telegram_subscribers_company_id_subscriber_type_external_id_key UNIQUE (company_id, subscriber_type, external_id);


--
-- Name: telegram_subscribers telegram_subscribers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.telegram_subscribers
    ADD CONSTRAINT telegram_subscribers_pkey PRIMARY KEY (id);


--
-- Name: tenant_invoices tenant_invoices_invoice_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_invoices
    ADD CONSTRAINT tenant_invoices_invoice_number_key UNIQUE (invoice_number);


--
-- Name: tenant_invoices tenant_invoices_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_invoices
    ADD CONSTRAINT tenant_invoices_pkey PRIMARY KEY (id);


--
-- Name: tools_machinery tools_machinery_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tools_machinery
    ADD CONSTRAINT tools_machinery_pkey PRIMARY KEY (id);


--
-- Name: units_of_measure units_of_measure_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.units_of_measure
    ADD CONSTRAINT units_of_measure_pkey PRIMARY KEY (company_id, uom_id);


--
-- Name: journal_entries uq_company_journal_id; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.journal_entries
    ADD CONSTRAINT uq_company_journal_id UNIQUE (company_id, journal_id);


--
-- Name: user_profiles user_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_profiles
    ADD CONSTRAINT user_profiles_pkey PRIMARY KEY (id);


--
-- Name: users users_company_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_company_id_user_id_key UNIQUE (company_id, user_id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: idx_ap_discrepancies_company_invoice; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ap_discrepancies_company_invoice ON public.ap_discrepancies USING btree (company_id, invoice_id);


--
-- Name: idx_ap_invoice_lines_company_invoice; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ap_invoice_lines_company_invoice ON public.ap_invoice_lines USING btree (company_id, invoice_id);


--
-- Name: idx_ap_invoices_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ap_invoices_company ON public.ap_invoices USING btree (company_id);


--
-- Name: idx_ar_invoice_lines_company_invoice; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ar_invoice_lines_company_invoice ON public.ar_invoice_lines USING btree (company_id, invoice_id);


--
-- Name: idx_ar_invoices_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ar_invoices_company ON public.ar_invoices USING btree (company_id);


--
-- Name: idx_ar_payments_company_invoice; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ar_payments_company_invoice ON public.ar_payments USING btree (company_id, invoice_id);


--
-- Name: idx_assigned_tools_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_assigned_tools_company ON public.assigned_tools USING btree (company_id);


--
-- Name: idx_assigned_tools_employee; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_assigned_tools_employee ON public.assigned_tools USING btree (employee_id);


--
-- Name: idx_attendance_company_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendance_company_date ON public.attendance_logs USING btree (company_id, event_date);


--
-- Name: idx_attendance_company_employee_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendance_company_employee_date ON public.attendance_logs USING btree (company_id, employee_id, event_date);


--
-- Name: idx_audit_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_company ON public.audit_logs USING btree (company_id);


--
-- Name: idx_audit_record; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_record ON public.audit_logs USING btree (record_id);


--
-- Name: idx_audit_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_user ON public.audit_logs USING btree (user_id);


--
-- Name: idx_audit_when; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_when ON public.audit_logs USING btree (created_at);


--
-- Name: idx_bom_components_bom; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_bom_components_bom ON public.bom_components USING btree (company_id, bom_id);


--
-- Name: idx_boms_company_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_boms_company_id ON public.boms USING btree (company_id);


--
-- Name: idx_coa_company_account_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_coa_company_account_name ON public.chart_of_accounts USING btree (company_id, account_name);


--
-- Name: idx_coa_company_account_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_coa_company_account_number ON public.chart_of_accounts USING btree (company_id, account_number);


--
-- Name: idx_compensation_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_compensation_company ON public.compensation_settings USING btree (company_id);


--
-- Name: idx_currencies_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_currencies_company ON public.currencies USING btree (company_id);


--
-- Name: idx_currency_rates_company_currency; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_currency_rates_company_currency ON public.currency_exchange_rates USING btree (company_id, currency_id);


--
-- Name: idx_designs_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_designs_company ON public.designs USING btree (company_id);


--
-- Name: idx_dynamic_bom_rules_company_product; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_dynamic_bom_rules_company_product ON public.dynamic_bom_rules USING btree (company_id, product_id);


--
-- Name: idx_financial_periods_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_financial_periods_company ON public.financial_periods USING btree (company_id);


--
-- Name: idx_financial_periods_dates; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_financial_periods_dates ON public.financial_periods USING btree (company_id, start_date, end_date);


--
-- Name: idx_financial_periods_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_financial_periods_status ON public.financial_periods USING btree (company_id, status);


--
-- Name: idx_finished_products_company_fp; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX idx_finished_products_company_fp ON public.finished_products USING btree (company_id, finished_product_id);


--
-- Name: idx_journal_entries_company_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_journal_entries_company_status ON public.journal_entries USING btree (company_id, status);


--
-- Name: idx_journal_lines_company_journal; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_journal_lines_company_journal ON public.journal_lines USING btree (company_id, journal_id);


--
-- Name: idx_leave_requests_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_leave_requests_company ON public.leave_requests USING btree (company_id);


--
-- Name: idx_leave_requests_employee; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_leave_requests_employee ON public.leave_requests USING btree (employee_id);


--
-- Name: idx_leave_requests_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_leave_requests_status ON public.leave_requests USING btree (status);


--
-- Name: idx_ledger_company_account; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ledger_company_account ON public.ledger_entries USING btree (company_id, account_id);


--
-- Name: idx_liabilities_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_liabilities_company ON public.liabilities USING btree (company_id);


--
-- Name: idx_liabilities_company_due_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_liabilities_company_due_date ON public.liabilities USING btree (company_id, due_date);


--
-- Name: idx_loans_company_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_loans_company_created_at ON public.loans USING btree (company_id, created_at DESC);


--
-- Name: idx_maintenance_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_maintenance_company ON public.maintenance_records USING btree (company_id);


--
-- Name: idx_maintenance_related; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_maintenance_related ON public.maintenance_records USING btree (related_type, related_id);


--
-- Name: idx_nesting_jobs_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_nesting_jobs_company ON public.product_nesting_jobs USING btree (company_id);


--
-- Name: idx_offboarding_processes_company_process; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX idx_offboarding_processes_company_process ON public.offboarding_processes USING btree (company_id, process_id);


--
-- Name: idx_offboarding_templates_company_template; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX idx_offboarding_templates_company_template ON public.offboarding_templates USING btree (company_id, template_id);


--
-- Name: idx_offcuts_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_offcuts_company ON public.product_offcuts USING btree (company_id);


--
-- Name: idx_onboarding_processes_company_process; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX idx_onboarding_processes_company_process ON public.onboarding_processes USING btree (company_id, process_id);


--
-- Name: idx_onboarding_templates_company_template; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX idx_onboarding_templates_company_template ON public.onboarding_templates USING btree (company_id, template_id);


--
-- Name: idx_payments_company_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payments_company_status ON public.payments USING btree (company_id, status);


--
-- Name: idx_payments_expires_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payments_expires_at ON public.payments USING btree (expires_at);


--
-- Name: idx_payroll_postings_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payroll_postings_company ON public.payroll_postings USING btree (company_id);


--
-- Name: idx_payroll_postings_company_posting_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payroll_postings_company_posting_date ON public.payroll_postings USING btree (company_id, posting_date DESC);


--
-- Name: idx_payroll_runs_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payroll_runs_company ON public.payroll_runs USING btree (company_id, created_at DESC);


--
-- Name: idx_payslips_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payslips_company ON public.payslips USING btree (company_id, payroll_run_id);


--
-- Name: idx_permissions_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_permissions_company ON public.permissions USING btree (company_id);


--
-- Name: idx_product_costing_rules_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_product_costing_rules_company ON public.product_costing_rules USING btree (company_id);


--
-- Name: idx_rbac_company_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_rbac_company_user ON public.rbac USING btree (company_id, user_id);


--
-- Name: idx_roles_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_roles_company ON public.roles USING btree (company_id);


--
-- Name: idx_security_risk_score; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_security_risk_score ON public.security_risk_scores USING btree (risk_score);


--
-- Name: idx_security_risk_users; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_security_risk_users ON public.security_risk_scores USING btree (user_id, company_id);


--
-- Name: idx_shift_company_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_shift_company_id ON public.shift USING btree (company_id);


--
-- Name: idx_shift_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_shift_date ON public.shift USING btree (shift_date);


--
-- Name: idx_shift_employee_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_shift_employee_id ON public.shift USING btree (employee_id);


--
-- Name: idx_sms_queue_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_sms_queue_company ON public.sms_queue USING btree (company_id);


--
-- Name: idx_sms_queue_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_sms_queue_created ON public.sms_queue USING btree (created_at DESC);


--
-- Name: idx_sms_queue_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_sms_queue_status ON public.sms_queue USING btree (status);


--
-- Name: idx_sms_templates_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_sms_templates_company ON public.sms_templates USING btree (company_id);


--
-- Name: idx_tax_filings_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tax_filings_company ON public.tax_filings USING btree (company_id, created_at DESC);


--
-- Name: idx_tax_settings_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tax_settings_company ON public.tax_settings USING btree (company_id);


--
-- Name: idx_telegram_automation_rules_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_telegram_automation_rules_company ON public.telegram_automation_rules USING btree (company_id);


--
-- Name: idx_telegram_subscribers_lookup; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_telegram_subscribers_lookup ON public.telegram_subscribers USING btree (company_id, subscriber_type, external_id);


--
-- Name: idx_tenant_invoices_company; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tenant_invoices_company ON public.tenant_invoices USING btree (company_id);


--
-- Name: idx_tenant_invoices_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tenant_invoices_status ON public.tenant_invoices USING btree (status);


--
-- Name: raw_material_movements stock_update_trigger; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER stock_update_trigger AFTER INSERT OR DELETE ON public.raw_material_movements FOR EACH ROW EXECUTE FUNCTION public.update_raw_material_stock();


--
-- Name: journal_entries trg_prevent_delete_posted; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_prevent_delete_posted BEFORE DELETE ON public.journal_entries FOR EACH ROW EXECUTE FUNCTION public.prevent_delete_posted_journal();


--
-- Name: ap_invoice_attachments ap_invoice_attachments_company_id_invoice_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ap_invoice_attachments
    ADD CONSTRAINT ap_invoice_attachments_company_id_invoice_id_fkey FOREIGN KEY (company_id, invoice_id) REFERENCES public.ap_invoices(company_id, invoice_id) ON DELETE CASCADE;


--
-- Name: ap_invoice_lines ap_invoice_lines_company_id_invoice_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ap_invoice_lines
    ADD CONSTRAINT ap_invoice_lines_company_id_invoice_id_fkey FOREIGN KEY (company_id, invoice_id) REFERENCES public.ap_invoices(company_id, invoice_id) ON DELETE CASCADE;


--
-- Name: ap_invoices ap_invoices_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ap_invoices
    ADD CONSTRAINT ap_invoices_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: api_request_counts api_request_counts_company_id_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.api_request_counts
    ADD CONSTRAINT api_request_counts_company_id_user_id_fkey FOREIGN KEY (company_id, user_id) REFERENCES public.users(company_id, user_id) ON DELETE CASCADE;


--
-- Name: ar_invoice_attachments ar_invoice_attachments_company_id_invoice_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ar_invoice_attachments
    ADD CONSTRAINT ar_invoice_attachments_company_id_invoice_id_fkey FOREIGN KEY (company_id, invoice_id) REFERENCES public.ar_invoices(company_id, invoice_id) ON DELETE CASCADE;


--
-- Name: ar_invoice_lines ar_invoice_lines_company_id_invoice_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ar_invoice_lines
    ADD CONSTRAINT ar_invoice_lines_company_id_invoice_id_fkey FOREIGN KEY (company_id, invoice_id) REFERENCES public.ar_invoices(company_id, invoice_id) ON DELETE CASCADE;


--
-- Name: ar_invoices ar_invoices_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ar_invoices
    ADD CONSTRAINT ar_invoices_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: assigned_tools assigned_tools_company_id_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assigned_tools
    ADD CONSTRAINT assigned_tools_company_id_employee_id_fkey FOREIGN KEY (company_id, employee_id) REFERENCES public.employees(company_id, employee_id) ON DELETE SET NULL;


--
-- Name: assigned_tools assigned_tools_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assigned_tools
    ADD CONSTRAINT assigned_tools_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: audit_logs audit_logs_company_id_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_company_id_user_id_fkey FOREIGN KEY (company_id, user_id) REFERENCES public.users(company_id, user_id) ON DELETE CASCADE;


--
-- Name: budget_lines budget_lines_company_id_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.budget_lines
    ADD CONSTRAINT budget_lines_company_id_account_id_fkey FOREIGN KEY (company_id, account_id) REFERENCES public.chart_of_accounts(company_id, account_id) ON DELETE SET NULL;


--
-- Name: budget_lines budget_lines_company_id_budget_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.budget_lines
    ADD CONSTRAINT budget_lines_company_id_budget_id_fkey FOREIGN KEY (company_id, budget_id) REFERENCES public.budgets(company_id, budget_id) ON DELETE CASCADE;


--
-- Name: budgets budgets_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.budgets
    ADD CONSTRAINT budgets_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: chart_of_accounts chart_of_accounts_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chart_of_accounts
    ADD CONSTRAINT chart_of_accounts_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: chart_of_accounts chart_of_accounts_company_id_parent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chart_of_accounts
    ADD CONSTRAINT chart_of_accounts_company_id_parent_id_fkey FOREIGN KEY (company_id, parent_id) REFERENCES public.chart_of_accounts(company_id, account_id) ON DELETE RESTRICT;


--
-- Name: compensation_settings compensation_settings_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.compensation_settings
    ADD CONSTRAINT compensation_settings_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: currencies currencies_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.currencies
    ADD CONSTRAINT currencies_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: currency_exchange_rates currency_exchange_rates_company_id_currency_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.currency_exchange_rates
    ADD CONSTRAINT currency_exchange_rates_company_id_currency_id_fkey FOREIGN KEY (company_id, currency_id) REFERENCES public.currencies(company_id, id) ON DELETE CASCADE;


--
-- Name: customer_profiles customer_profiles_company_id_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_profiles
    ADD CONSTRAINT customer_profiles_company_id_customer_id_fkey FOREIGN KEY (company_id, customer_id) REFERENCES public.customers(company_id, customer_id) ON DELETE CASCADE;


--
-- Name: departments departments_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: designs designs_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.designs
    ADD CONSTRAINT designs_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: employee_contractor_details employee_contractor_details_employment_detail_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_contractor_details
    ADD CONSTRAINT employee_contractor_details_employment_detail_id_fkey FOREIGN KEY (employment_detail_id) REFERENCES public.employee_employment_details(id) ON DELETE CASCADE;


--
-- Name: employee_emergency_contacts employee_emergency_contacts_company_id_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_emergency_contacts
    ADD CONSTRAINT employee_emergency_contacts_company_id_employee_id_fkey FOREIGN KEY (company_id, employee_id) REFERENCES public.employees(company_id, employee_id) ON DELETE CASCADE;


--
-- Name: employee_employment_details employee_employment_details_company_id_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_employment_details
    ADD CONSTRAINT employee_employment_details_company_id_employee_id_fkey FOREIGN KEY (company_id, employee_id) REFERENCES public.employees(company_id, employee_id) ON DELETE CASCADE;


--
-- Name: employee_full_time_details employee_full_time_details_employment_detail_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_full_time_details
    ADD CONSTRAINT employee_full_time_details_employment_detail_id_fkey FOREIGN KEY (employment_detail_id) REFERENCES public.employee_employment_details(id) ON DELETE CASCADE;


--
-- Name: employee_part_time_details employee_part_time_details_employment_detail_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_part_time_details
    ADD CONSTRAINT employee_part_time_details_employment_detail_id_fkey FOREIGN KEY (employment_detail_id) REFERENCES public.employee_employment_details(id) ON DELETE CASCADE;


--
-- Name: employee_part_time_schedule employee_part_time_schedule_employment_detail_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_part_time_schedule
    ADD CONSTRAINT employee_part_time_schedule_employment_detail_id_fkey FOREIGN KEY (employment_detail_id) REFERENCES public.employee_employment_details(id) ON DELETE CASCADE;


--
-- Name: employee_skills_certifications employee_skills_certifications_company_id_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee_skills_certifications
    ADD CONSTRAINT employee_skills_certifications_company_id_employee_id_fkey FOREIGN KEY (company_id, employee_id) REFERENCES public.employees(company_id, employee_id) ON DELETE CASCADE;


--
-- Name: employees employees_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: financial_periods financial_periods_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.financial_periods
    ADD CONSTRAINT financial_periods_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: finished_products finished_products_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.finished_products
    ADD CONSTRAINT finished_products_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: finished_products finished_products_company_id_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.finished_products
    ADD CONSTRAINT finished_products_company_id_product_id_fkey FOREIGN KEY (company_id, product_id) REFERENCES public.products(company_id, product_id) ON DELETE SET NULL;


--
-- Name: fiscal_settings fiscal_settings_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fiscal_settings
    ADD CONSTRAINT fiscal_settings_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: journal_lines fk_journal_lines_account; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.journal_lines
    ADD CONSTRAINT fk_journal_lines_account FOREIGN KEY (company_id, account_id) REFERENCES public.chart_of_accounts(company_id, account_id) ON DELETE RESTRICT;


--
-- Name: payments fk_payments_pricing_version; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT fk_payments_pricing_version FOREIGN KEY (pricing_tier_id, pricing_version) REFERENCES public.pricing_tier_versions(tier_id, version);


--
-- Name: job_levels job_levels_company_id_department_id_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_levels
    ADD CONSTRAINT job_levels_company_id_department_id_job_id_fkey FOREIGN KEY (company_id, department_id, job_id) REFERENCES public.jobs(company_id, department_id, job_id) ON DELETE CASCADE;


--
-- Name: jobs jobs_company_id_department_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_company_id_department_id_fkey FOREIGN KEY (company_id, department_id) REFERENCES public.departments(company_id, department_id) ON DELETE CASCADE;


--
-- Name: journal_entries journal_entries_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.journal_entries
    ADD CONSTRAINT journal_entries_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: journal_lines journal_lines_company_id_journal_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.journal_lines
    ADD CONSTRAINT journal_lines_company_id_journal_id_fkey FOREIGN KEY (company_id, journal_id) REFERENCES public.journal_entries(company_id, journal_id) ON DELETE CASCADE;


--
-- Name: leads_attachments leads_attachments_company_id_lead_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads_attachments
    ADD CONSTRAINT leads_attachments_company_id_lead_id_fkey FOREIGN KEY (company_id, lead_id) REFERENCES public.leads(company_id, lead_id) ON DELETE CASCADE;


--
-- Name: leads_profile leads_profile_company_id_lead_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads_profile
    ADD CONSTRAINT leads_profile_company_id_lead_id_fkey FOREIGN KEY (company_id, lead_id) REFERENCES public.leads(company_id, lead_id) ON DELETE CASCADE;


--
-- Name: liabilities liabilities_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.liabilities
    ADD CONSTRAINT liabilities_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: loans loans_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loans
    ADD CONSTRAINT loans_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: offboarding_processes offboarding_processes_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.offboarding_processes
    ADD CONSTRAINT offboarding_processes_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: offboarding_templates offboarding_templates_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.offboarding_templates
    ADD CONSTRAINT offboarding_templates_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: onboarding_processes onboarding_processes_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.onboarding_processes
    ADD CONSTRAINT onboarding_processes_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: onboarding_templates onboarding_templates_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.onboarding_templates
    ADD CONSTRAINT onboarding_templates_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: order_items order_items_company_id_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_company_id_order_id_fkey FOREIGN KEY (company_id, order_id) REFERENCES public.orders(company_id, order_id) ON DELETE CASCADE;


--
-- Name: order_items order_items_company_id_quote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_company_id_quote_id_fkey FOREIGN KEY (company_id, quote_id) REFERENCES public.quotes(company_id, quote_id) ON DELETE CASCADE;


--
-- Name: orders orders_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: orders orders_company_id_quote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_company_id_quote_id_fkey FOREIGN KEY (company_id, quote_id) REFERENCES public.quotes(company_id, quote_id) ON DELETE CASCADE;


--
-- Name: payments payments_pricing_tier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pricing_tier_id_fkey FOREIGN KEY (pricing_tier_id) REFERENCES public.pricing_tiers(tier_id);


--
-- Name: payroll_postings payroll_postings_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payroll_postings
    ADD CONSTRAINT payroll_postings_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: payroll_runs payroll_runs_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payroll_runs
    ADD CONSTRAINT payroll_runs_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: payslips payslips_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payslips
    ADD CONSTRAINT payslips_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: payslips payslips_payroll_run_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payslips
    ADD CONSTRAINT payslips_payroll_run_id_fkey FOREIGN KEY (payroll_run_id) REFERENCES public.payroll_runs(id) ON DELETE CASCADE;


--
-- Name: performance_feedback performance_feedback_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.performance_feedback
    ADD CONSTRAINT performance_feedback_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: performance_feedback performance_feedback_company_id_from_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.performance_feedback
    ADD CONSTRAINT performance_feedback_company_id_from_employee_id_fkey FOREIGN KEY (company_id, from_employee_id) REFERENCES public.employees(company_id, employee_id) ON DELETE SET NULL;


--
-- Name: performance_feedback performance_feedback_company_id_to_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.performance_feedback
    ADD CONSTRAINT performance_feedback_company_id_to_employee_id_fkey FOREIGN KEY (company_id, to_employee_id) REFERENCES public.employees(company_id, employee_id) ON DELETE SET NULL;


--
-- Name: performance_reviews performance_reviews_company_id_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.performance_reviews
    ADD CONSTRAINT performance_reviews_company_id_employee_id_fkey FOREIGN KEY (company_id, employee_id) REFERENCES public.employees(company_id, employee_id) ON DELETE CASCADE;


--
-- Name: performance_reviews performance_reviews_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.performance_reviews
    ADD CONSTRAINT performance_reviews_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: pricing_tier_versions pricing_tier_versions_tier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pricing_tier_versions
    ADD CONSTRAINT pricing_tier_versions_tier_id_fkey FOREIGN KEY (tier_id) REFERENCES public.pricing_tiers(tier_id) ON DELETE CASCADE;


--
-- Name: product_categories product_categories_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_categories
    ADD CONSTRAINT product_categories_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: product_costing_rules product_costing_rules_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_costing_rules
    ADD CONSTRAINT product_costing_rules_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: product_nesting_job_parts product_nesting_job_parts_company_id_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_job_parts
    ADD CONSTRAINT product_nesting_job_parts_company_id_job_id_fkey FOREIGN KEY (company_id, job_id) REFERENCES public.product_nesting_jobs(company_id, job_id) ON DELETE CASCADE;


--
-- Name: product_nesting_jobs product_nesting_jobs_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_jobs
    ADD CONSTRAINT product_nesting_jobs_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: product_nesting_layouts product_nesting_layouts_company_id_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_layouts
    ADD CONSTRAINT product_nesting_layouts_company_id_job_id_fkey FOREIGN KEY (company_id, job_id) REFERENCES public.product_nesting_jobs(company_id, job_id) ON DELETE CASCADE;


--
-- Name: product_nesting_materials product_nesting_materials_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_materials
    ADD CONSTRAINT product_nesting_materials_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: product_nesting_parts product_nesting_parts_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_nesting_parts
    ADD CONSTRAINT product_nesting_parts_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: product_offcuts product_offcuts_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_offcuts
    ADD CONSTRAINT product_offcuts_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: product_profile product_profile_company_id_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_profile
    ADD CONSTRAINT product_profile_company_id_product_id_fkey FOREIGN KEY (company_id, product_id) REFERENCES public.products(company_id, product_id) ON DELETE CASCADE;


--
-- Name: product_variants product_variants_company_id_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_variants
    ADD CONSTRAINT product_variants_company_id_product_id_fkey FOREIGN KEY (company_id, product_id) REFERENCES public.products(company_id, product_id) ON DELETE CASCADE;


--
-- Name: products products_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: project_items project_items_company_id_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_items
    ADD CONSTRAINT project_items_company_id_project_id_fkey FOREIGN KEY (company_id, project_id) REFERENCES public.projects(company_id, project_id) ON DELETE CASCADE;


--
-- Name: project_team_members project_team_members_company_id_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_team_members
    ADD CONSTRAINT project_team_members_company_id_project_id_fkey FOREIGN KEY (company_id, project_id) REFERENCES public.projects(company_id, project_id) ON DELETE CASCADE;


--
-- Name: project_tool_assignments project_tool_assignments_company_id_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_tool_assignments
    ADD CONSTRAINT project_tool_assignments_company_id_project_id_fkey FOREIGN KEY (company_id, project_id) REFERENCES public.projects(company_id, project_id) ON DELETE CASCADE;


--
-- Name: project_tool_assignments project_tool_assignments_tool_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_tool_assignments
    ADD CONSTRAINT project_tool_assignments_tool_id_fkey FOREIGN KEY (tool_id) REFERENCES public.tools_machinery(id) ON DELETE CASCADE;


--
-- Name: project_uploaded_files project_uploaded_files_company_id_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_uploaded_files
    ADD CONSTRAINT project_uploaded_files_company_id_project_id_fkey FOREIGN KEY (company_id, project_id) REFERENCES public.projects(company_id, project_id) ON DELETE CASCADE;


--
-- Name: projects projects_company_id_manager_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_company_id_manager_id_fkey FOREIGN KEY (company_id, manager_id) REFERENCES public.users(company_id, user_id) ON DELETE SET NULL;


--
-- Name: quote_attachments quote_attachments_company_id_quote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_attachments
    ADD CONSTRAINT quote_attachments_company_id_quote_id_fkey FOREIGN KEY (company_id, quote_id) REFERENCES public.quotes(company_id, quote_id) ON DELETE CASCADE;


--
-- Name: quote_item_attachments quote_item_attachments_quote_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_item_attachments
    ADD CONSTRAINT quote_item_attachments_quote_item_id_fkey FOREIGN KEY (quote_item_id) REFERENCES public.quote_items(id) ON DELETE CASCADE;


--
-- Name: quote_items quote_items_company_id_quote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quote_items
    ADD CONSTRAINT quote_items_company_id_quote_id_fkey FOREIGN KEY (company_id, quote_id) REFERENCES public.quotes(company_id, quote_id) ON DELETE CASCADE;


--
-- Name: quotes quotes_company_id_lead_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_company_id_lead_id_fkey FOREIGN KEY (company_id, lead_id) REFERENCES public.leads(company_id, lead_id) ON DELETE CASCADE;


--
-- Name: raw_materials raw_materials_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.raw_materials
    ADD CONSTRAINT raw_materials_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: rbac rbac_company_id_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.rbac
    ADD CONSTRAINT rbac_company_id_user_id_fkey FOREIGN KEY (company_id, user_id) REFERENCES public.users(company_id, user_id) ON DELETE CASCADE;


--
-- Name: security_risk_scores security_risk_scores_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.security_risk_scores
    ADD CONSTRAINT security_risk_scores_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: sms_queue sms_queue_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_queue
    ADD CONSTRAINT sms_queue_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: sms_settings sms_settings_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_settings
    ADD CONSTRAINT sms_settings_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: sms_templates sms_templates_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_templates
    ADD CONSTRAINT sms_templates_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: suppliers suppliers_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.suppliers
    ADD CONSTRAINT suppliers_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: tasks tasks_company_id_assignee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_company_id_assignee_id_fkey FOREIGN KEY (company_id, assignee_id) REFERENCES public.users(company_id, user_id) ON DELETE SET NULL;


--
-- Name: tasks tasks_company_id_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_company_id_project_id_fkey FOREIGN KEY (company_id, project_id) REFERENCES public.projects(company_id, project_id) ON DELETE CASCADE;


--
-- Name: tax_filings tax_filings_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tax_filings
    ADD CONSTRAINT tax_filings_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: tax_settings tax_settings_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tax_settings
    ADD CONSTRAINT tax_settings_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: telegram_automation_rules telegram_automation_rules_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.telegram_automation_rules
    ADD CONSTRAINT telegram_automation_rules_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: telegram_settings telegram_settings_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.telegram_settings
    ADD CONSTRAINT telegram_settings_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: telegram_subscribers telegram_subscribers_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.telegram_subscribers
    ADD CONSTRAINT telegram_subscribers_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: tenant_invoices tenant_invoices_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_invoices
    ADD CONSTRAINT tenant_invoices_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(company_id) ON DELETE CASCADE;


--
-- Name: user_profiles user_profiles_company_id_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_profiles
    ADD CONSTRAINT user_profiles_company_id_user_id_fkey FOREIGN KEY (company_id, user_id) REFERENCES public.users(company_id, user_id) ON DELETE CASCADE;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: postgres
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- PostgreSQL database dump complete
--

