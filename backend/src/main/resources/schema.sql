CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role VARCHAR(16) NOT NULL CHECK (role IN ('STUDENT', 'LECTURER', 'ADMIN')),
    full_name VARCHAR(120) NOT NULL,
    institutional_id VARCHAR(40) NOT NULL UNIQUE,
    department VARCHAR(120) NOT NULL,
    title_or_program VARCHAR(160) NOT NULL,
    year_level INTEGER,
    status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DEACTIVATED')),
    phone VARCHAR(40),
    address VARCHAR(240),
    emergency_contact VARCHAR(80),
    office_location VARCHAR(120),
    specialization VARCHAR(160)
);

CREATE TABLE IF NOT EXISTS courses (
    id VARCHAR(64) PRIMARY KEY,
    course_code VARCHAR(32) NOT NULL UNIQUE,
    title VARCHAR(160) NOT NULL,
    description VARCHAR(1000) NOT NULL DEFAULT '',
    department VARCHAR(120) NOT NULL,
    credits INTEGER NOT NULL CHECK (credits > 0),
    lecturer_id VARCHAR(64),
    schedule VARCHAR(160) NOT NULL DEFAULT '',
    room VARCHAR(120) NOT NULL DEFAULT '',
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    term VARCHAR(80) NOT NULL,
    min_year INTEGER,
    result_status VARCHAR(16) NOT NULL DEFAULT 'DRAFT'
        CHECK (result_status IN ('DRAFT', 'SUBMITTED', 'APPROVED')),
    CONSTRAINT fk_course_lecturer FOREIGN KEY (lecturer_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS enrollments (
    id VARCHAR(64) PRIMARY KEY,
    student_id VARCHAR(64) NOT NULL,
    course_id VARCHAR(64) NOT NULL,
    enrolled_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uq_enrollment_student_course UNIQUE (student_id, course_id),
    CONSTRAINT fk_enrollment_student FOREIGN KEY (student_id) REFERENCES users(id),
    CONSTRAINT fk_enrollment_course FOREIGN KEY (course_id) REFERENCES courses(id)
);

CREATE TABLE IF NOT EXISTS attendance_records (
    id VARCHAR(64) PRIMARY KEY,
    course_id VARCHAR(64) NOT NULL,
    student_id VARCHAR(64) NOT NULL,
    lecturer_id VARCHAR(64) NOT NULL,
    class_date DATE NOT NULL,
    status VARCHAR(16) NOT NULL CHECK (status IN ('PRESENT', 'LATE', 'EXCUSED', 'ABSENT')),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uq_attendance_course_student_date UNIQUE (course_id, student_id, class_date),
    CONSTRAINT fk_attendance_course FOREIGN KEY (course_id) REFERENCES courses(id),
    CONSTRAINT fk_attendance_student FOREIGN KEY (student_id) REFERENCES users(id),
    CONSTRAINT fk_attendance_lecturer FOREIGN KEY (lecturer_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS course_marks (
    id VARCHAR(64) PRIMARY KEY,
    course_id VARCHAR(64) NOT NULL,
    student_id VARCHAR(64) NOT NULL,
    ca_score DECIMAL(5,2) NOT NULL CHECK (ca_score >= 0 AND ca_score <= 100),
    exam_score DECIMAL(5,2) NOT NULL CHECK (exam_score >= 0 AND exam_score <= 100),
    total_score DECIMAL(5,1) NOT NULL,
    letter_grade VARCHAR(4) NOT NULL,
    grade_points DECIMAL(2,1) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uq_course_mark_student UNIQUE (course_id, student_id),
    CONSTRAINT fk_mark_course FOREIGN KEY (course_id) REFERENCES courses(id),
    CONSTRAINT fk_mark_student FOREIGN KEY (student_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS exam_slots (
    id VARCHAR(64) PRIMARY KEY,
    course_id VARCHAR(64) NOT NULL UNIQUE,
    exam_date DATE NOT NULL,
    exam_time VARCHAR(80) NOT NULL,
    venue VARCHAR(120) NOT NULL,
    CONSTRAINT fk_exam_course FOREIGN KEY (course_id) REFERENCES courses(id)
);

CREATE TABLE IF NOT EXISTS academic_settings (
    id VARCHAR(32) PRIMARY KEY,
    registration_open BOOLEAN NOT NULL,
    exam_timetable_published BOOLEAN NOT NULL,
    results_published BOOLEAN NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_enrollment_course ON enrollments(course_id);
CREATE INDEX IF NOT EXISTS ix_attendance_student ON attendance_records(student_id, class_date);
CREATE INDEX IF NOT EXISTS ix_marks_student ON course_marks(student_id, course_id);
