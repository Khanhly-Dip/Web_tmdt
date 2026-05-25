-- Migration: Add role column to users table
-- Run this SQL in MySQL to add role column

ALTER TABLE users ADD COLUMN role VARCHAR(50) DEFAULT 'user' NOT NULL AFTER address;

-- Create admin user (password: admin123)
-- Note: The password hash is generated using bcrypt

-- To set a user as admin, run:
-- UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';

-- To create a new admin user, insert:
-- INSERT INTO users (email, password_hash, full_name, role) 
-- VALUES ('admin@example.com', '$2b$12$...', 'Admin User', 'admin');
