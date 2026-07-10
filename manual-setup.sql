-- ================================================
-- PlaceAI Database Setup — Safe, Idempotent, Final
-- Won't delete existing data. Won't error on re-run.
-- ================================================

CREATE DATABASE IF NOT EXISTS placeai_db;
USE placeai_db;

-- ================================================
-- 1. TABLES
-- ================================================
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('STUDENT','OFFICER','RECRUITER') NOT NULL,
    readiness_score INT DEFAULT 0,
    aptitude_score INT DEFAULT 0,
    coding_score INT DEFAULT 0,
    ats_score INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS companies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    industry VARCHAR(100),
    tier ENUM('STRATEGIC','GOLD','SILVER') DEFAULT 'SILVER',
    ai_health_score INT DEFAULT 50,
    status VARCHAR(50) DEFAULT 'Idle',
    avg_package_lpa DECIMAL(6,2) DEFAULT 0,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS drives (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    company_id BIGINT NOT NULL,
    role_title VARCHAR(150) NOT NULL,
    employment_type VARCHAR(50) DEFAULT 'Full Time',
    eligibility_state ENUM('MATCH_LOCKED','AI_ANALYZING','VALIDATED') DEFAULT 'AI_ANALYZING',
    total_applications INT DEFAULT 0,
    eligible_pool INT DEFAULT 0,
    drive_date DATE,
    mode VARCHAR(50) DEFAULT 'Virtual Drive',
    win_probability INT DEFAULT 0,
    status VARCHAR(50) DEFAULT 'Upcoming',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    drive_id BIGINT NOT NULL,
    match_percent INT DEFAULT 0,
    status ENUM('APPLIED','INTERVIEW_SCHEDULED','ASSESSMENT_PENDING','NOT_SELECTED','SELECTED') DEFAULT 'APPLIED',
    ai_feedback VARCHAR(255),
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (drive_id) REFERENCES drives(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS offers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT NOT NULL,
    package_amount DECIMAL(12,2) NOT NULL,
    department VARCHAR(100),
    status ENUM('ACCEPTED','PENDING','DECLINED','RESCINDED') DEFAULT 'PENDING',
    ai_yield_score INT DEFAULT 50,
    issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    responded_at TIMESTAMP NULL,
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS skill_gaps (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    skill_name VARCHAR(100) NOT NULL,
    priority ENUM('CRITICAL','HIGH','MODERATE') DEFAULT 'MODERATE',
    progress_percent INT DEFAULT 0,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ai_insights (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    context_type VARCHAR(50) NOT NULL,
    prompt_used TEXT,
    ai_response TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS study_progress (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    module_name VARCHAR(150) NOT NULL,
    category VARCHAR(50),
    modules_completed INT DEFAULT 0,
    modules_total INT DEFAULT 0,
    quizzes_completed INT DEFAULT 0,
    quizzes_total INT DEFAULT 0,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ================================================
-- 2. INDEXES (safe — checks information_schema first, so no duplicate-key error)
-- ================================================
SET @idx_exists := (SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema = 'placeai_db' AND table_name = 'users' AND index_name = 'idx_users_email');
SET @sql := IF(@idx_exists = 0, 'CREATE INDEX idx_users_email ON users(email)', 'SELECT "idx_users_email already exists"');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @idx_exists := (SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema = 'placeai_db' AND table_name = 'applications' AND index_name = 'idx_applications_student');
SET @sql := IF(@idx_exists = 0, 'CREATE INDEX idx_applications_student ON applications(student_id)', 'SELECT "idx_applications_student already exists"');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @idx_exists := (SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema = 'placeai_db' AND table_name = 'drives' AND index_name = 'idx_drives_company');
SET @sql := IF(@idx_exists = 0, 'CREATE INDEX idx_drives_company ON drives(company_id)', 'SELECT "idx_drives_company already exists"');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @idx_exists := (SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema = 'placeai_db' AND table_name = 'offers' AND index_name = 'idx_offers_application');
SET @sql := IF(@idx_exists = 0, 'CREATE INDEX idx_offers_application ON offers(application_id)', 'SELECT "idx_offers_application already exists"');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- ================================================
-- 3. SEED DATA (safe — skips rows that already exist by name)
-- ================================================
INSERT INTO companies (name, industry, tier, ai_health_score, status, avg_package_lpa, description)
SELECT * FROM (SELECT 'Zoho Corporation','SaaS Product','STRATEGIC',96,'Active Recruitment',12.0,'Homegrown Chennai SaaS giant, known for hiring across Tamil Nadu with no-degree pathways via Zoho Schools of Learning.') AS t
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE name = 'Zoho Corporation');

INSERT INTO companies (name, industry, tier, ai_health_score, status, avg_package_lpa, description)
SELECT * FROM (SELECT 'Freshworks','SaaS / CRM','STRATEGIC',91,'Active Recruitment',14.0,'Global CX software company headquartered in Chennai.') AS t
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE name = 'Freshworks');

INSERT INTO companies (name, industry, tier, ai_health_score, status, avg_package_lpa, description)
SELECT * FROM (SELECT 'TCS Chennai (Siruseri)','IT Services','GOLD',82,'Upcoming Visit',7.0,'One of the largest IT campuses in India, mass recruiter for TN engineering graduates.') AS t
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE name = 'TCS Chennai (Siruseri)');

INSERT INTO companies (name, industry, tier, ai_health_score, status, avg_package_lpa, description)
SELECT * FROM (SELECT 'Cognizant Coimbatore','IT Services','GOLD',78,'Upcoming Visit',6.5,'Major delivery center in Coimbatore.') AS t
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE name = 'Cognizant Coimbatore');

INSERT INTO companies (name, industry, tier, ai_health_score, status, avg_package_lpa, description)
SELECT * FROM (SELECT 'Infosys Mahindra City','IT Services','GOLD',80,'Idle',6.75,'Large training + delivery campus near Chennai.') AS t
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE name = 'Infosys Mahindra City');

INSERT INTO companies (name, industry, tier, ai_health_score, status, avg_package_lpa, description)
SELECT * FROM (SELECT 'Ashok Leyland','Automotive / Core','GOLD',74,'Idle',8.0,'Iconic Chennai-based commercial vehicle manufacturer.') AS t
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE name = 'Ashok Leyland');

INSERT INTO companies (name, industry, tier, ai_health_score, status, avg_package_lpa, description)
SELECT * FROM (SELECT 'TVS Motor Company','Automotive',' GOLD',76,'Idle',7.5,'Leading two-wheeler manufacturer with major plant in Hosur.') AS t
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE name = 'TVS Motor Company');

INSERT INTO drives (company_id, role_title, employment_type, eligibility_state, total_applications, eligible_pool, drive_date, mode, win_probability, status)
SELECT c.id, 'Software Developer Trainee', 'Full Time', 'VALIDATED', 0, 500, DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'On-Campus', 85, 'Open'
FROM companies c WHERE c.name = 'Zoho Corporation'
AND NOT EXISTS (SELECT 1 FROM drives WHERE role_title = 'Software Developer Trainee' AND company_id = c.id);

INSERT INTO drives (company_id, role_title, employment_type, eligibility_state, total_applications, eligible_pool, drive_date, mode, win_probability, status)
SELECT c.id, 'Associate Support Engineer', 'Full Time', 'AI_ANALYZING', 0, 300, DATE_ADD(CURDATE(), INTERVAL 11 DAY), 'Virtual Drive', 78, 'Open'
FROM companies c WHERE c.name = 'Freshworks'
AND NOT EXISTS (SELECT 1 FROM drives WHERE role_title = 'Associate Support Engineer' AND company_id = c.id);

INSERT INTO drives (company_id, role_title, employment_type, eligibility_state, total_applications, eligible_pool, drive_date, mode, win_probability, status)
SELECT c.id, 'Systems Engineer', 'Full Time', 'MATCH_LOCKED', 0, 1200, DATE_ADD(CURDATE(), INTERVAL 15 DAY), 'On-Campus', 91, 'Open'
FROM companies c WHERE c.name = 'TCS Chennai (Siruseri)'
AND NOT EXISTS (SELECT 1 FROM drives WHERE role_title = 'Systems Engineer' AND company_id = c.id);

INSERT INTO drives (company_id, role_title, employment_type, eligibility_state, total_applications, eligible_pool, drive_date, mode, win_probability, status)
SELECT c.id, 'Programmer Analyst', 'Full Time', 'VALIDATED', 0, 400, DATE_ADD(CURDATE(), INTERVAL 20 DAY), 'Hybrid', 70, 'Open'
FROM companies c WHERE c.name = 'Cognizant Coimbatore'
AND NOT EXISTS (SELECT 1 FROM drives WHERE role_title = 'Programmer Analyst' AND company_id = c.id);

-- ================================================
-- 4. Verify
-- ================================================
SHOW TABLES;
SELECT * FROM companies;
SELECT * FROM drives;