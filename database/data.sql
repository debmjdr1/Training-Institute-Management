-- =====================================================================
-- Sample data for the Training Institute system.
-- Run after schema.sql. Safe to re-run: it clears the tables first.
-- =====================================================================
USE training_institute;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE enrolment;
TRUNCATE TABLE batch;
TRUNCATE TABLE student;
TRUNCATE TABLE trainer;
TRUNCATE TABLE course;
SET FOREIGN_KEY_CHECKS = 1;

-- ---- Courses ----
INSERT INTO course (course_code, title, category, duration_hours, fee, description, active) VALUES
('CRS-JAVA',   'Full Stack Java',        'Programming', 120, 25000.00, 'Spring Boot and Angular', b'1'),
('CRS-DSA',    'Data Structures in Java','Programming',  60, 12000.00, 'Core DSA with problem solving', b'1'),
('CRS-PY',     'Python for Data Science','Data',         80, 20000.00, 'Pandas, NumPy, ML basics', b'1'),
('CRS-SQL',    'SQL and Databases',      'Data',         40,  8000.00, 'MySQL design and queries', b'1'),
('CRS-LEGACY', 'Flash Development',      'Programming',  30,  5000.00, 'Retired course', b'0');

-- ---- Trainers ----
INSERT INTO trainer (trainer_code, full_name, email, phone, expertise, active) VALUES
('TRN-001', 'Anita Rao',     'anita.rao@institute.test',   '9800000001', 'Java, Spring Boot', b'1'),
('TRN-002', 'Vikram Singh',  'vikram.singh@institute.test','9800000002', 'Angular, TypeScript', b'1'),
('TRN-003', 'Meera Nair',    'meera.nair@institute.test',  '9800000003', 'Python, ML', b'1'),
('TRN-004', 'Old Trainer',   'old.trainer@institute.test', '9800000004', 'Flash', b'0');

-- ---- Students ----
INSERT INTO student (student_code, full_name, email, phone, qualification, registration_date, status) VALUES
('STU-001', 'Rahul Verma',   'rahul.verma@mail.test',   '9811111101', 'B.Tech', '2026-01-10', 'ACTIVE'),
('STU-002', 'Priya Das',     'priya.das@mail.test',     '9811111102', 'B.Sc',   '2026-01-12', 'ACTIVE'),
('STU-003', 'Arjun Mehta',   'arjun.mehta@mail.test',   '9811111103', 'BCA',    '2026-01-15', 'ACTIVE'),
('STU-004', 'Sana Khan',     'sana.khan@mail.test',     '9811111104', 'MCA',    '2026-01-18', 'ACTIVE'),
('STU-005', 'Deepak Iyer',   'deepak.iyer@mail.test',   '9811111105', 'B.Tech', '2026-02-01', 'ACTIVE'),
('STU-006', 'Former Student','former.student@mail.test','9811111106', 'B.A',    '2025-06-01', 'INACTIVE');

-- ---- Batches ----
-- Batch 1: Full Stack Java, capacity 3 (used to demo the "full batch" rule).
INSERT INTO batch (batch_code, course_id, trainer_id, start_date, end_date, mode, capacity, status, venue_address) VALUES
('BAT-JAVA-01', 1, 1, '2026-12-15', '2027-03-15', 'OFFLINE', 3, 'PLANNED',
    'MG Road, Bengaluru, Karnataka 560001'),
('BAT-PY-01',   3, 3, '2026-12-20', '2027-02-20', 'ONLINE',  30, 'PLANNED', NULL),
('BAT-SQL-01',  4, 2, '2026-11-01', '2026-11-30', 'HYBRID',  20, 'RUNNING',
    'Koramangala, Bengaluru, Karnataka 560095');

-- ---- Enrolments ----
-- Fill BAT-JAVA-01 to its capacity of 3 so a 4th enrolment is rejected in the demo.
INSERT INTO enrolment (student_id, batch_id, enrolment_date, status, attendance_percentage, remarks, active_flag) VALUES
(1, 1, '2026-12-01', 'ENROLLED',   NULL, NULL, 1),
(2, 1, '2026-12-01', 'ENROLLED',   NULL, NULL, 1),
(3, 1, '2026-12-02', 'ENROLLED',   NULL, NULL, 1),
(4, 3, '2026-11-01', 'ENROLLED',   85.50, 'Regular', 1),
(5, 3, '2026-11-01', 'ENROLLED',   92.00, 'Excellent', 1),
(1, 3, '2026-11-02', 'WITHDRAWN',  40.00, 'Dropped out', NULL);
