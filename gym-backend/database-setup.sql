-- PulseFit Gym Database Setup Script
-- Run this script in Oracle SQL Developer or similar tool

-- Create Members table (if not exists)
CREATE TABLE members (
    member_id NUMBER PRIMARY KEY,
    email VARCHAR2(100) UNIQUE NOT NULL,
    password VARCHAR2(100) NOT NULL,
    full_name VARCHAR2(100) NOT NULL,
    plan VARCHAR2(50) NOT NULL,
    join_date DATE DEFAULT SYSDATE,
    phone VARCHAR2(20),
    address VARCHAR2(200),
    is_active NUMBER(1) DEFAULT 1
);

-- Create sequence for member_id
CREATE SEQUENCE member_id_seq START WITH 1 INCREMENT BY 1;

-- Create trigger for auto-incrementing member_id
CREATE OR REPLACE TRIGGER member_id_trigger
    BEFORE INSERT ON members
    FOR EACH ROW
BEGIN
    IF :NEW.member_id IS NULL THEN
        :NEW.member_id := member_id_seq.NEXTVAL;
    END IF;
END;
/

-- Create Coaches table
CREATE TABLE coaches (
    coach_id NUMBER PRIMARY KEY,
    name VARCHAR2(100) NOT NULL,
    specialty VARCHAR2(200),
    phone VARCHAR2(20),
    email VARCHAR2(100),
    photo_url VARCHAR2(500),
    experience_years NUMBER,
    is_active NUMBER(1) DEFAULT 1
);

-- Create sequence for coach_id
CREATE SEQUENCE coach_id_seq START WITH 1 INCREMENT BY 1;

-- Create trigger for auto-incrementing coach_id
CREATE OR REPLACE TRIGGER coach_id_trigger
    BEFORE INSERT ON coaches
    FOR EACH ROW
BEGIN
    IF :NEW.coach_id IS NULL THEN
        :NEW.coach_id := coach_id_seq.NEXTVAL;
    END IF;
END;
/

-- Create Member-Coach Assignments table
CREATE TABLE member_coach_assignments (
    assignment_id NUMBER PRIMARY KEY,
    member_id NUMBER REFERENCES members(member_id),
    coach_id NUMBER REFERENCES coaches(coach_id),
    assigned_date DATE DEFAULT SYSDATE,
    is_active NUMBER(1) DEFAULT 1
);

-- Create sequence for assignment_id
CREATE SEQUENCE assignment_id_seq START WITH 1 INCREMENT BY 1;

-- Create trigger for auto-incrementing assignment_id
CREATE OR REPLACE TRIGGER assignment_id_trigger
    BEFORE INSERT ON member_coach_assignments
    FOR EACH ROW
BEGIN
    IF :NEW.assignment_id IS NULL THEN
        :NEW.assignment_id := assignment_id_seq.NEXTVAL;
    END IF;
END;
/

-- Create Workout Plans table
CREATE TABLE workout_plans (
    plan_id NUMBER PRIMARY KEY,
    name VARCHAR2(100) NOT NULL,
    description VARCHAR2(500),
    duration VARCHAR2(50),
    difficulty_level VARCHAR2(20),
    created_date DATE DEFAULT SYSDATE,
    is_active NUMBER(1) DEFAULT 1
);

-- Create sequence for plan_id
CREATE SEQUENCE plan_id_seq START WITH 1 INCREMENT BY 1;

-- Create trigger for auto-incrementing plan_id
CREATE OR REPLACE TRIGGER plan_id_trigger
    BEFORE INSERT ON workout_plans
    FOR EACH ROW
BEGIN
    IF :NEW.plan_id IS NULL THEN
        :NEW.plan_id := plan_id_seq.NEXTVAL;
    END IF;
END;
/

-- Create Member Workout Plans table
CREATE TABLE member_workout_plans (
    member_plan_id NUMBER PRIMARY KEY,
    member_id NUMBER REFERENCES members(member_id),
    plan_id NUMBER REFERENCES workout_plans(plan_id),
    assigned_date DATE DEFAULT SYSDATE,
    start_date DATE,
    end_date DATE,
    is_active NUMBER(1) DEFAULT 1
);

-- Create sequence for member_plan_id
CREATE SEQUENCE member_plan_id_seq START WITH 1 INCREMENT BY 1;

-- Create trigger for auto-incrementing member_plan_id
CREATE OR REPLACE TRIGGER member_plan_id_trigger
    BEFORE INSERT ON member_workout_plans
    FOR EACH ROW
BEGIN
    IF :NEW.member_plan_id IS NULL THEN
        :NEW.member_plan_id := member_plan_id_seq.NEXTVAL;
    END IF;
END;
/

-- Create Workout Sessions table
CREATE TABLE workout_sessions (
    session_id NUMBER PRIMARY KEY,
    member_id NUMBER REFERENCES members(member_id),
    coach_id NUMBER REFERENCES coaches(coach_id),
    session_type VARCHAR2(100),
    session_date DATE,
    duration_minutes NUMBER,
    status VARCHAR2(20) DEFAULT 'Scheduled',
    notes VARCHAR2(500)
);

-- Create sequence for session_id
CREATE SEQUENCE session_id_seq START WITH 1 INCREMENT BY 1;

-- Create trigger for auto-incrementing session_id
CREATE OR REPLACE TRIGGER session_id_trigger
    BEFORE INSERT ON workout_sessions
    FOR EACH ROW
BEGIN
    IF :NEW.session_id IS NULL THEN
        :NEW.session_id := session_id_seq.NEXTVAL;
    END IF;
END;
/

-- Insert sample coaches
INSERT INTO coaches (name, specialty, phone, email, photo_url, experience_years) VALUES
('Sarah Johnson', 'Strength Training & Nutrition', '+91 9876543210', 'sarah.johnson@pulsefit.com', 'https://via.placeholder.com/80x80?text=SJ', 5);

INSERT INTO coaches (name, specialty, phone, email, photo_url, experience_years) VALUES
('Mike Chen', 'Cardio & Weight Loss', '+91 9876543211', 'mike.chen@pulsefit.com', 'https://via.placeholder.com/80x80?text=MC', 7);

INSERT INTO coaches (name, specialty, phone, email, photo_url, experience_years) VALUES
('Lisa Park', 'Yoga & Flexibility', '+91 9876543212', 'lisa.park@pulsefit.com', 'https://via.placeholder.com/80x80?text=LP', 4);

-- Insert sample workout plans
INSERT INTO workout_plans (name, description, duration, difficulty_level) VALUES
('Strength & Cardio Combo', 'A comprehensive workout plan combining strength training and cardiovascular exercises to build muscle and improve endurance.', '8 weeks', 'Intermediate');

INSERT INTO workout_plans (name, description, duration, difficulty_level) VALUES
('Beginner Fitness Journey', 'Perfect for newcomers to fitness, focusing on building basic strength and cardiovascular health.', '6 weeks', 'Beginner');

INSERT INTO workout_plans (name, description, duration, difficulty_level) VALUES
('Advanced Athletic Training', 'High-intensity training for experienced athletes looking to push their limits.', '12 weeks', 'Advanced');

-- Create or replace the signup_user procedure
CREATE OR REPLACE PROCEDURE signup_user(
    p_full_name IN VARCHAR2,
    p_email IN VARCHAR2,
    p_password IN VARCHAR2,
    p_plan IN VARCHAR2
) AS
    v_member_id NUMBER;
    v_coach_id NUMBER;
    v_plan_id NUMBER;
BEGIN
    -- Insert new member
    INSERT INTO members (full_name, email, password, plan)
    VALUES (p_full_name, p_email, p_password, p_plan)
    RETURNING member_id INTO v_member_id;
    
    -- Assign a coach (randomly for demo)
    SELECT coach_id INTO v_coach_id 
    FROM (SELECT coach_id FROM coaches WHERE is_active = 1 ORDER BY DBMS_RANDOM.VALUE) 
    WHERE ROWNUM = 1;
    
    -- Assign coach to member
    INSERT INTO member_coach_assignments (member_id, coach_id)
    VALUES (v_member_id, v_coach_id);
    
    -- Assign a workout plan based on membership level
    CASE p_plan
        WHEN 'Monthly' THEN v_plan_id := 2; -- Beginner plan
        WHEN 'Quarterly' THEN v_plan_id := 1; -- Intermediate plan
        WHEN 'Half-Yearly' THEN v_plan_id := 1; -- Intermediate plan
        WHEN 'Yearly' THEN v_plan_id := 3; -- Advanced plan
        ELSE v_plan_id := 1; -- Default to intermediate
    END CASE;
    
    -- Assign workout plan to member
    INSERT INTO member_workout_plans (member_id, plan_id, start_date, end_date)
    VALUES (v_member_id, v_plan_id, SYSDATE, SYSDATE + 56); -- 8 weeks default
    
    COMMIT;
    
    DBMS_OUTPUT.PUT_LINE('User signup completed successfully for: ' || p_email);
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        RAISE_APPLICATION_ERROR(-20001, 'Signup failed: ' || SQLERRM);
END signup_user;
/

-- Grant necessary permissions (adjust as needed)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON members TO gym_user;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON coaches TO gym_user;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON member_coach_assignments TO gym_user;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON workout_plans TO gym_user;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON member_workout_plans TO gym_user;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON workout_sessions TO gym_user;

COMMIT;

-- Display setup completion message
SELECT 'Database setup completed successfully!' AS status FROM dual;
