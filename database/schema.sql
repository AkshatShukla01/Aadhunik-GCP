-- Database: aadhunik_db
-- Run inside pgAdmin 4 Query Tool connected to aadhunik_db

DROP TABLE IF EXISTS customer_snapshots CASCADE;
DROP TABLE IF EXISTS banners CASCADE;
DROP TABLE IF EXISTS bills CASCADE;
DROP TABLE IF EXISTS site_jobs CASCADE;
DROP TABLE IF EXISTS enquiries CASCADE;

CREATE TABLE IF NOT EXISTS admin_users (
                                           id BIGSERIAL PRIMARY KEY,
                                           username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'ADMIN',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

INSERT INTO admin_users (username, password_hash, full_name, role)
VALUES ('admin', 'aadhunik@2026', 'Akshat Shukla', 'OWNER')
    ON CONFLICT (username) DO NOTHING;

CREATE TABLE IF NOT EXISTS enquiries (
                                         id BIGSERIAL PRIMARY KEY,
                                         submission_token VARCHAR(100) UNIQUE,
    full_name VARCHAR(200) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(150),
    address TEXT,
    property_category VARCHAR(100),
    tanks_json TEXT,
    total_tanks INTEGER NOT NULL DEFAULT 1,
    preferred_date VARCHAR(50),
    status VARCHAR(40) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

CREATE TABLE IF NOT EXISTS site_jobs (
                                         id BIGSERIAL PRIMARY KEY,
                                         client_name VARCHAR(200) NOT NULL,
    location TEXT,
    phone VARCHAR(30),
    email VARCHAR(150),
    tanks_json TEXT,
    total_tanks INTEGER NOT NULL DEFAULT 1,
    completed_tanks INTEGER NOT NULL DEFAULT 0,
    completed_today INTEGER NOT NULL DEFAULT 0,
    stage VARCHAR(50) NOT NULL DEFAULT 'Lead Received',
    scheduled_date VARCHAR(50),
    scheduled_at TIMESTAMP,
    completed_at TIMESTAMP,
    bill_source_type VARCHAR(50),
    bill_number_ref VARCHAR(50),
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

CREATE TABLE IF NOT EXISTS bills (
                                     id BIGSERIAL PRIMARY KEY,
                                     bill_number VARCHAR(50) NOT NULL UNIQUE,
    bill_date VARCHAR(50) NOT NULL,
    work_order_number VARCHAR(100),
    institution_name VARCHAR(255) NOT NULL,
    institution_address TEXT,
    client_mobile VARCHAR(30),
    client_email VARCHAR(150),
    job_detail TEXT,
    sub_total NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    gst_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    cgst_percent NUMERIC(5, 2) DEFAULT 0.00,
    cgst_amount NUMERIC(12, 2) DEFAULT 0.00,
    sgst_percent NUMERIC(5, 2) DEFAULT 0.00,
    sgst_amount NUMERIC(12, 2) DEFAULT 0.00,
    igst_percent NUMERIC(5, 2) DEFAULT 0.00,
    igst_amount NUMERIC(12, 2) DEFAULT 0.00,
    grand_total NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    amount_in_words TEXT,
    language VARCHAR(10) NOT NULL DEFAULT 'en',
    bill_source_type VARCHAR(50) NOT NULL DEFAULT 'SYSTEM_GENERATED',
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
    columns_json TEXT,
    line_items_json TEXT,
    bank_details_json TEXT,
    payment_bank_branch VARCHAR(255),
    cheque_no VARCHAR(100),
    cdr_storage_path TEXT,
    pdf_storage_path TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    approved_at TIMESTAMP,
    purge_due_date TIMESTAMP
    );
