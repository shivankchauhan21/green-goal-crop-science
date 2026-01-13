-- Add password hashes for demo users
-- Password for all demo users is "password123"
-- Hash generated using bcrypt with 12 rounds

UPDATE users SET password_hash = '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBdXfs2opQjuhW' 
WHERE phone IN ('+919999999999', '+919876543220', '+919876543221', '+910000000000', '+911111111111', '+912222222222');

-- Update phone numbers to match the expected format for demo
UPDATE users SET phone = '+910000000000' WHERE phone = '+910000000000';
UPDATE users SET phone = '+911111111111' WHERE phone = '+911111111111'; 
UPDATE users SET phone = '+912222222222' WHERE phone = '+912222222222';