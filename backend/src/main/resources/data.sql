-- Seed data: Tamil Nadu companies + sample drives for demo purposes

INSERT INTO companies (name, industry, tier, ai_health_score, status, avg_package_lpa, description)
SELECT * FROM (SELECT 'Zoho Corporation' as n, 'SaaS Product' as i, 'STRATEGIC' as t, 96 as h, 'Active Recruitment' as s, 12.0 as p, 'Homegrown Chennai SaaS giant, known for hiring across Tamil Nadu with no-degree pathways via Zoho Schools of Learning.' as d) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE name = 'Zoho Corporation') LIMIT 1;

INSERT INTO companies (name, industry, tier, ai_health_score, status, avg_package_lpa, description)
SELECT * FROM (SELECT 'Freshworks', 'SaaS / CRM', 'STRATEGIC', 91, 'Active Recruitment', 14.0, 'Global CX software company headquartered in Chennai.') AS tmp
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE name = 'Freshworks') LIMIT 1;

INSERT INTO companies (name, industry, tier, ai_health_score, status, avg_package_lpa, description)
SELECT * FROM (SELECT 'TCS Chennai (Siruseri)', 'IT Services', 'GOLD', 82, 'Upcoming Visit', 7.0, 'One of the largest IT campuses in India, mass recruiter for TN engineering graduates.') AS tmp
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE name = 'TCS Chennai (Siruseri)') LIMIT 1;

INSERT INTO companies (name, industry, tier, ai_health_score, status, avg_package_lpa, description)
SELECT * FROM (SELECT 'Cognizant Coimbatore', 'IT Services', 'GOLD', 78, 'Upcoming Visit', 6.5, 'Major delivery center in Coimbatore.') AS tmp
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE name = 'Cognizant Coimbatore') LIMIT 1;

INSERT INTO companies (name, industry, tier, ai_health_score, status, avg_package_lpa, description)
SELECT * FROM (SELECT 'Infosys Mahindra City', 'IT Services', 'GOLD', 80, 'Idle', 6.75, 'Large training + delivery campus near Chennai.') AS tmp
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE name = 'Infosys Mahindra City') LIMIT 1;

INSERT INTO companies (name, industry, tier, ai_health_score, status, avg_package_lpa, description)
SELECT * FROM (SELECT 'Ashok Leyland', 'Automotive / Core', 'GOLD', 74, 'Idle', 8.0, 'Iconic Chennai-based commercial vehicle manufacturer.') AS tmp
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE name = 'Ashok Leyland') LIMIT 1;

INSERT INTO companies (name, industry, tier, ai_health_score, status, avg_package_lpa, description)
SELECT * FROM (SELECT 'TVS Motor Company', 'Automotive', 'GOLD', 76, 'Idle', 7.5, 'Leading two-wheeler manufacturer with major plant in Hosur.') AS tmp
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE name = 'TVS Motor Company') LIMIT 1;

-- Sample drives (only inserted if drives table is empty, to avoid duplicates on every restart)
INSERT INTO drives (company_id, role_title, employment_type, eligibility_state, total_applications, eligible_pool, drive_date, mode, win_probability, status)
SELECT c.id, 'Software Developer Trainee', 'Full Time', 'VALIDATED', 0, 500, DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'On-Campus', 85, 'Open'
FROM companies c WHERE c.name = 'Zoho Corporation'
AND NOT EXISTS (SELECT 1 FROM drives WHERE role_title = 'Software Developer Trainee' AND company_id = c.id) LIMIT 1;

INSERT INTO drives (company_id, role_title, employment_type, eligibility_state, total_applications, eligible_pool, drive_date, mode, win_probability, status)
SELECT c.id, 'Associate Support Engineer', 'Full Time', 'AI_ANALYZING', 0, 300, DATE_ADD(CURDATE(), INTERVAL 11 DAY), 'Virtual Drive', 78, 'Open'
FROM companies c WHERE c.name = 'Freshworks'
AND NOT EXISTS (SELECT 1 FROM drives WHERE role_title = 'Associate Support Engineer' AND company_id = c.id) LIMIT 1;

INSERT INTO drives (company_id, role_title, employment_type, eligibility_state, total_applications, eligible_pool, drive_date, mode, win_probability, status)
SELECT c.id, 'Systems Engineer', 'Full Time', 'MATCH_LOCKED', 0, 1200, DATE_ADD(CURDATE(), INTERVAL 15 DAY), 'On-Campus', 91, 'Open'
FROM companies c WHERE c.name = 'TCS Chennai (Siruseri)'
AND NOT EXISTS (SELECT 1 FROM drives WHERE role_title = 'Systems Engineer' AND company_id = c.id) LIMIT 1;

INSERT INTO drives (company_id, role_title, employment_type, eligibility_state, total_applications, eligible_pool, drive_date, mode, win_probability, status)
SELECT c.id, 'Programmer Analyst', 'Full Time', 'VALIDATED', 0, 400, DATE_ADD(CURDATE(), INTERVAL 20 DAY), 'Hybrid', 70, 'Open'
FROM companies c WHERE c.name = 'Cognizant Coimbatore'
AND NOT EXISTS (SELECT 1 FROM drives WHERE role_title = 'Programmer Analyst' AND company_id = c.id) LIMIT 1;
