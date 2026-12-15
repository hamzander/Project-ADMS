-- Demonstrate customer CRUD operations without persisting the example changes.
-- Replace the placeholder password hash with an application-generated hash when adapting this script.
BEGIN;

-- Create (or reset) one isolated demo customer.
INSERT INTO customers (full_name, email, password_hash, phone_number)
VALUES (
    'CRUD Demo Customer',
    'crud-demo@example.test',
    'not-a-real-password-hash',
    '+1-555-0100'
)
ON CONFLICT (email) DO UPDATE
SET full_name = EXCLUDED.full_name,
    password_hash = EXCLUDED.password_hash,
    phone_number = EXCLUDED.phone_number
RETURNING customer_id, full_name, email, phone_number;

-- Read.
SELECT customer_id, full_name, email, phone_number
FROM customers
WHERE email = 'crud-demo@example.test';

-- Update.
UPDATE customers
SET phone_number = '+1-555-0101'
WHERE email = 'crud-demo@example.test'
RETURNING customer_id, full_name, email, phone_number;

-- Delete.
DELETE FROM customers
WHERE email = 'crud-demo@example.test'
RETURNING customer_id, full_name, email;

-- Change to COMMIT only if you intend to keep the example changes.
ROLLBACK;
