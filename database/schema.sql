-- =====================================================================
-- Training Institute Course and Batch Management System
-- MySQL schema (InnoDB). Run this once, or let Hibernate create tables
-- from the entities (spring.jpa.hibernate.ddl-auto=update).
--
-- This hand-written schema documents the design: primary keys, foreign
-- keys, unique constraints, NOT NULL, CHECK and column types. It matches
-- the JPA entities.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS training_institute
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE training_institute;

-- Drop in dependency order (child tables first) for a clean re-run.
DROP TABLE IF EXISTS enrolment;
DROP TABLE IF EXISTS batch;
DROP TABLE IF EXISTS student;
DROP TABLE IF EXISTS trainer;
DROP TABLE IF EXISTS course;

-- ---------------------------------------------------------------------
-- COURSE : one course can be offered as many batches
-- ---------------------------------------------------------------------
CREATE TABLE course (
    course_id      BIGINT       NOT NULL AUTO_INCREMENT,
    course_code    VARCHAR(30)  NOT NULL,
    title          VARCHAR(150) NOT NULL,
    category       VARCHAR(80),
    duration_hours INT          NOT NULL,
    fee            DECIMAL(10,2) NOT NULL,
    description    VARCHAR(500),
    active         BIT(1)       NOT NULL DEFAULT b'1',
    PRIMARY KEY (course_id),
    CONSTRAINT uk_course_code UNIQUE (course_code),
    CONSTRAINT chk_course_duration CHECK (duration_hours > 0),
    CONSTRAINT chk_course_fee CHECK (fee >= 0)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- TRAINER : one trainer can conduct many batches
-- ---------------------------------------------------------------------
CREATE TABLE trainer (
    trainer_id   BIGINT       NOT NULL AUTO_INCREMENT,
    trainer_code VARCHAR(30)  NOT NULL,
    full_name    VARCHAR(120) NOT NULL,
    email        VARCHAR(120) NOT NULL,
    phone        VARCHAR(20),
    expertise    VARCHAR(150),
    active       BIT(1)       NOT NULL DEFAULT b'1',
    PRIMARY KEY (trainer_id),
    CONSTRAINT uk_trainer_code UNIQUE (trainer_code),
    CONSTRAINT uk_trainer_email UNIQUE (email)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- STUDENT : a student can enrol in many batches
-- ---------------------------------------------------------------------
CREATE TABLE student (
    student_id        BIGINT       NOT NULL AUTO_INCREMENT,
    student_code      VARCHAR(30)  NOT NULL,
    full_name         VARCHAR(120) NOT NULL,
    email             VARCHAR(120) NOT NULL,
    phone             VARCHAR(20),
    qualification     VARCHAR(120),
    registration_date DATE         NOT NULL,
    status            VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',
    PRIMARY KEY (student_id),
    CONSTRAINT uk_student_code UNIQUE (student_code),
    CONSTRAINT uk_student_email UNIQUE (email),
    CONSTRAINT chk_student_status CHECK (status IN ('ACTIVE','INACTIVE'))
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- BATCH : each batch is for one course and one trainer
-- ---------------------------------------------------------------------
CREATE TABLE batch (
    batch_id      BIGINT       NOT NULL AUTO_INCREMENT,
    batch_code    VARCHAR(30)  NOT NULL,
    course_id     BIGINT       NOT NULL,
    trainer_id    BIGINT       NOT NULL,
    start_date    DATE         NOT NULL,
    end_date      DATE         NOT NULL,
    mode          VARCHAR(20)  NOT NULL,
    capacity      INT          NOT NULL,
    status        VARCHAR(20)  NOT NULL DEFAULT 'PLANNED',
    venue_address VARCHAR(250),
    PRIMARY KEY (batch_id),
    CONSTRAINT uk_batch_code UNIQUE (batch_code),
    CONSTRAINT fk_batch_course  FOREIGN KEY (course_id)  REFERENCES course(course_id),
    CONSTRAINT fk_batch_trainer FOREIGN KEY (trainer_id) REFERENCES trainer(trainer_id),
    CONSTRAINT chk_batch_capacity CHECK (capacity > 0),
    CONSTRAINT chk_batch_dates CHECK (end_date >= start_date),
    CONSTRAINT chk_batch_mode CHECK (mode IN ('ONLINE','OFFLINE','HYBRID')),
    CONSTRAINT chk_batch_status CHECK (status IN ('PLANNED','RUNNING','COMPLETED','CANCELLED'))
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- ENROLMENT : links a student to a batch
--
-- "One active enrolment per student per batch" cannot be a plain unique
-- key, because a student may withdraw and re-enrol. The active_flag column
-- holds 1 while the row is ENROLLED or WAITLISTED, and NULL otherwise.
-- MySQL treats multiple NULLs as distinct in a unique index, so the unique
-- key only bites on active rows. The application keeps active_flag in sync.
-- ---------------------------------------------------------------------
CREATE TABLE enrolment (
    enrolment_id          BIGINT      NOT NULL AUTO_INCREMENT,
    student_id            BIGINT      NOT NULL,
    batch_id              BIGINT      NOT NULL,
    enrolment_date        DATE        NOT NULL,
    status                VARCHAR(20) NOT NULL DEFAULT 'ENROLLED',
    attendance_percentage DECIMAL(5,2),
    remarks               VARCHAR(250),
    active_flag           INT,
    PRIMARY KEY (enrolment_id),
    CONSTRAINT fk_enrolment_student FOREIGN KEY (student_id) REFERENCES student(student_id),
    CONSTRAINT fk_enrolment_batch   FOREIGN KEY (batch_id)   REFERENCES batch(batch_id),
    CONSTRAINT uk_enrolment_active  UNIQUE (student_id, batch_id, active_flag),
    CONSTRAINT chk_enrolment_status CHECK (status IN ('ENROLLED','WAITLISTED','COMPLETED','WITHDRAWN')),
    CONSTRAINT chk_enrolment_attendance CHECK (attendance_percentage IS NULL
        OR (attendance_percentage >= 0 AND attendance_percentage <= 100))
) ENGINE=InnoDB;

-- Helpful secondary indexes for list/filter queries.
CREATE INDEX idx_batch_course   ON batch(course_id);
CREATE INDEX idx_batch_trainer  ON batch(trainer_id);
CREATE INDEX idx_enrolment_batch   ON enrolment(batch_id);
CREATE INDEX idx_enrolment_student ON enrolment(student_id);
