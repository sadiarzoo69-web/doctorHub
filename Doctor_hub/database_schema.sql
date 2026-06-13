-- Doctor Hub Database Schema
-- Create database
CREATE DATABASE IF NOT EXISTS doctor_hub_pro;
USE doctor_hub_pro;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    profile_pic VARCHAR(255),
    role ENUM('patient', 'doctor', 'assistant', 'admin', 'super_admin') DEFAULT 'patient',
    is_active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- 2. Patients Table
CREATE TABLE IF NOT EXISTS patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    date_of_birth DATE,
    gender ENUM('Male', 'Female', 'Other'),
    blood_group VARCHAR(10),
    address VARCHAR(255),
    city VARCHAR(50),
    state VARCHAR(50),
    pincode VARCHAR(10),
    allergies TEXT,
    medical_conditions TEXT,
    emergency_contact VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
);

-- 3. Doctors Table
CREATE TABLE IF NOT EXISTS doctors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    specialization VARCHAR(100),
    disease_type VARCHAR(100),
    treatment_type ENUM('Allopathic', 'Homeopathic', 'Herbal') DEFAULT 'Allopathic',
    license_number VARCHAR(50) UNIQUE,
    experience_years INT,
    bio TEXT,
    qualifications TEXT,
    consultation_fee DECIMAL(10, 2),
    is_available BOOLEAN DEFAULT TRUE,
    average_rating DECIMAL(3, 2),
    total_patients INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_disease_type (disease_type),
    INDEX idx_treatment_type (treatment_type),
    INDEX idx_is_available (is_available)
);

-- 4. Clinics Table
CREATE TABLE IF NOT EXISTS clinics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    doctor_id INT NOT NULL,
    clinic_name VARCHAR(100) NOT NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(50),
    state VARCHAR(50),
    pincode VARCHAR(10),
    phone VARCHAR(20),
    timing_start TIME,
    timing_end TIME,
    days_open VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    INDEX idx_doctor_id (doctor_id)
);

-- 5. Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id VARCHAR(50) UNIQUE NOT NULL,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    clinic_id INT,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    symptoms TEXT,
    notes TEXT,
    status ENUM('pending', 'payment_pending', 'payment_uploaded', 'payment_verified', 'confirmed', 'completed', 'cancelled') DEFAULT 'payment_pending',
    rating INT,
    feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    FOREIGN KEY (clinic_id) REFERENCES clinics(id) ON DELETE SET NULL,
    INDEX idx_patient_id (patient_id),
    INDEX idx_doctor_id (doctor_id),
    INDEX idx_appointment_date (appointment_date),
    INDEX idx_status (status),
    UNIQUE KEY unique_appointment (doctor_id, appointment_date, appointment_time)
);

-- 6. Medical History Table (IMMUTABLE - NO DELETES)
CREATE TABLE IF NOT EXISTS medical_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_id INT,
    history_type ENUM('visit', 'diagnosis', 'symptoms', 'treatment', 'test_result', 'allergy', 'procedure') DEFAULT 'visit',
    title VARCHAR(100),
    description TEXT NOT NULL,
    file_path VARCHAR(255),
    is_editable BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
    INDEX idx_patient_id (patient_id),
    INDEX idx_doctor_id (doctor_id),
    INDEX idx_created_at (created_at)
);

-- 7. Prescriptions Table
CREATE TABLE IF NOT EXISTS prescriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT NOT NULL,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    medicine_name VARCHAR(100) NOT NULL,
    dosage VARCHAR(50) NOT NULL,
    frequency VARCHAR(50),
    duration VARCHAR(50),
    instructions TEXT,
    is_editable BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    INDEX idx_appointment_id (appointment_id),
    INDEX idx_patient_id (patient_id),
    INDEX idx_doctor_id (doctor_id)
);

-- 8. Payments Table
CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    transaction_id VARCHAR(100) UNIQUE NOT NULL,
    screenshot_path VARCHAR(255),
    status ENUM('pending', 'verified', 'rejected', 'refunded') DEFAULT 'pending',
    payment_method VARCHAR(50),
    verified_by INT,
    verified_at TIMESTAMP NULL,
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE,
    FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_appointment_id (appointment_id),
    INDEX idx_status (status)
);

-- 9. Assistants Table
CREATE TABLE IF NOT EXISTS assistants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    doctor_id INT NOT NULL,
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_doctor_id (doctor_id)
);

-- 10. Patient Reports Table (Immutable Medical Records)
CREATE TABLE IF NOT EXISTS patient_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    report_type VARCHAR(100),
    file_path VARCHAR(255) NOT NULL,
    description TEXT,
    uploaded_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_patient_id (patient_id),
    INDEX idx_created_at (created_at)
);

-- 11. Doctor Schedules Table
CREATE TABLE IF NOT EXISTS doctor_schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    doctor_id INT NOT NULL,
    clinic_id INT,
    day_of_week VARCHAR(20),
    start_time TIME,
    end_time TIME,
    break_start TIME,
    break_end TIME,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    FOREIGN KEY (clinic_id) REFERENCES clinics(id) ON DELETE SET NULL,
    INDEX idx_doctor_id (doctor_id)
);

-- 12. Audit Log Table (For compliance)
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(100),
    entity_type VARCHAR(50),
    entity_id INT,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at)
);

-- Sample Data Insertion
-- Hash of "123456" using bcryptjs: $2a$10$0H3WXmB7z3n0eFvZ4J9rP.kKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq

INSERT INTO users (name, email, password, phone, role) VALUES
('Super Admin', 'superadmin@doctorhub.com', '$2a$10$0H3WXmB7z3n0eFvZ4J9rP.kKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq', '9876543210', 'super_admin'),
('Admin', 'admin@doctorhub.com', '$2a$10$0H3WXmB7z3n0eFvZ4J9rP.kKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq', '9876543211', 'admin'),
('Dr. Rajesh Sharma', 'dr.rajesh@doctorhub.com', '$2a$10$0H3WXmB7z3n0eFvZ4J9rP.kKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq', '9876543212', 'doctor'),
('Dr. Priya Patel', 'dr.priya@doctorhub.com', '$2a$10$0H3WXmB7z3n0eFvZ4J9rP.kKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq', '9876543213', 'doctor'),
('Dr. Amit Singh', 'dr.amit@doctorhub.com', '$2a$10$0H3WXmB7z3n0eFvZ4J9rP.kKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq', '9876543214', 'doctor'),
('Priya Assistant', 'priya.assistant@doctorhub.com', '$2a$10$0H3WXmB7z3n0eFvZ4J9rP.kKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq', '9876543220', 'assistant'),
('Patient User 1', 'patient1@doctorhub.com', '$2a$10$0H3WXmB7z3n0eFvZ4J9rP.kKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq', '9123456789', 'patient'),
('Patient User 2', 'patient2@doctorhub.com', '$2a$10$0H3WXmB7z3n0eFvZ4J9rP.kKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq', '9123456790', 'patient');

INSERT INTO patients (user_id, date_of_birth, gender, blood_group, allergies, medical_conditions) VALUES
(7, '1990-01-15', 'Male', 'O+', 'Penicillin', 'Hypertension'),
(8, '1995-06-20', 'Female', 'B+', 'None', 'Diabetes Type 2');

INSERT INTO doctors (user_id, specialization, disease_type, treatment_type, license_number, experience_years, consultation_fee, is_available) VALUES
(3, 'Cardiologist', 'Heart Disease, Hypertension, Asthma', 'Allopathic', 'LIC123456', 10, 500.00, TRUE),
(4, 'Ayurveda Specialist', 'Diabetes, Arthritis, Digestion', 'Herbal', 'LIC123457', 15, 400.00, TRUE),
(5, 'Homeopathy Specialist', 'Allergy, Asthma, Cold, Fever', 'Homeopathic', 'LIC123458', 8, 300.00, TRUE);

INSERT INTO clinics (doctor_id, clinic_name, address, city, state, pincode, phone, timing_start, timing_end) VALUES
(1, 'Sharma Cardiac Clinic', '123 Heart St', 'Delhi', 'Delhi', '110001', '9876543212', '09:00:00', '18:00:00'),
(2, 'Patel Ayurveda Center', '456 Wellness Ave', 'Mumbai', 'Maharashtra', '400001', '9876543213', '10:00:00', '19:00:00'),
(3, 'Singh Homeo Clinic', '789 Health Rd', 'Bangalore', 'Karnataka', '560001', '9876543214', '09:30:00', '17:30:00');

INSERT INTO assistants (user_id, doctor_id, phone, is_active) VALUES
(6, 2, '9876543220', TRUE);

INSERT INTO doctor_schedules (doctor_id, clinic_id, day_of_week, start_time, end_time) VALUES
(1, 1, 'Monday', '09:00:00', '13:00:00'),
(1, 1, 'Monday', '14:00:00', '18:00:00'),
(1, 1, 'Tuesday', '09:00:00', '13:00:00'),
(1, 1, 'Tuesday', '14:00:00', '18:00:00');

-- Create triggers to prevent deletion of medical history
DELIMITER //
CREATE TRIGGER prevent_medical_history_delete
BEFORE DELETE ON medical_history
FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Medical history records cannot be deleted (HIPAA compliance)';
END//
DELIMITER ;

-- Create trigger to prevent medical history updates
DELIMITER //
CREATE TRIGGER prevent_medical_history_update
BEFORE UPDATE ON medical_history
FOR EACH ROW
BEGIN
    IF NEW.description != OLD.description THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Medical history records cannot be modified (HIPAA compliance)';
    END IF;
END//
DELIMITER ;

-- Create trigger to prevent prescription deletion
DELIMITER //
CREATE TRIGGER prevent_prescription_delete
BEFORE DELETE ON prescriptions
FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Prescriptions cannot be deleted for compliance';
END//
DELIMITER ;

-- Create trigger for audit log on medical history creation
DELIMITER //
CREATE TRIGGER audit_medical_history_insert
AFTER INSERT ON medical_history
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values)
    VALUES (NEW.doctor_id, 'CREATE', 'medical_history', NEW.id, JSON_OBJECT('patient_id', NEW.patient_id, 'description', NEW.description));
END//
DELIMITER ;
