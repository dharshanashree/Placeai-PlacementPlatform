-- ================================================
-- PlaceAI Database Schema (Pure SQL - JDBC driven)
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
    context_type VARCHAR(50) NOT NULL, -- e.g. RESUME_ANALYSIS, SKILL_GAP, MATCH_EXPLANATION, MOCK_INTERVIEW
    prompt_used TEXT,
    ai_response TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS study_progress (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    module_name VARCHAR(150) NOT NULL,
    category VARCHAR(50), -- Technical, Behavioral, Aptitude
    modules_completed INT DEFAULT 0,
    modules_total INT DEFAULT 0,
    quizzes_completed INT DEFAULT 0,
    quizzes_total INT DEFAULT 0,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_applications_student ON applications(student_id);
CREATE INDEX idx_drives_company ON drives(company_id);
CREATE INDEX idx_offers_application ON offers(application_id);
