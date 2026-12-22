-- ============================================================
-- 03_CRUD_OPERATIONS.SQL
-- Multi-Branch Cinema Management System (8 Tables)
-- ============================================================

-- ------------------------------------------------------------
-- 1. CUSTOMERS (Create, Read, Update, Delete)
-- ------------------------------------------------------------
-- CREATE
INSERT INTO customers (full_name, email, password_hash, phone_number)
VALUES ('Zainab Siddiqui', 'zainab.siddiqui@example.com', '$2b$10$examplehashzainab123456', '+92-300-5551122')
RETURNING customer_id, full_name, email, phone_number;

-- READ
SELECT customer_id, full_name, email, phone_number FROM customers ORDER BY customer_id;
SELECT customer_id, full_name, email, phone_number FROM customers WHERE email = 'ayesha.tariq@example.com';

-- UPDATE
UPDATE customers
SET phone_number = '+92-301-9998877'
WHERE email = 'zainab.siddiqui@example.com'
RETURNING customer_id, full_name, email, phone_number;

-- DELETE
DELETE FROM customers
WHERE email = 'zainab.siddiqui@example.com'
RETURNING customer_id, full_name;


-- ------------------------------------------------------------
-- 2. BRANCHES (Create, Read, Update, Delete)
-- ------------------------------------------------------------
-- CREATE
INSERT INTO branches (branch_name, address, city, contact_number)
VALUES ('Packages Mall Cinema', 'Main Walton Road', 'Lahore', '+92-42-38100003')
RETURNING *;

-- READ
SELECT * FROM branches ORDER BY branch_id;
SELECT * FROM branches WHERE city = 'Lahore';

-- UPDATE
UPDATE branches
SET contact_number = '+92-42-38100099'
WHERE branch_name = 'Packages Mall Cinema'
RETURNING *;

-- DELETE
DELETE FROM branches
WHERE branch_name = 'Packages Mall Cinema'
RETURNING *;


-- ------------------------------------------------------------
-- 3. SCREENS (Create, Read, Update, Delete)
-- ------------------------------------------------------------
-- CREATE
INSERT INTO screens (branch_id, screen_name, capacity)
VALUES (2, 'Screen 2 - VIP', 50)
RETURNING *;

-- READ (with branch name)
SELECT s.screen_id, b.branch_name, b.city, s.screen_name, s.capacity
FROM screens s
JOIN branches b ON s.branch_id = b.branch_id
ORDER BY s.screen_id;

-- UPDATE
UPDATE screens
SET capacity = 60
WHERE branch_id = 2 AND screen_name = 'Screen 2 - VIP'
RETURNING *;

-- DELETE
DELETE FROM screens
WHERE branch_id = 2 AND screen_name = 'Screen 2 - VIP'
RETURNING *;


-- ------------------------------------------------------------
-- 4. SEATS (Create, Read, Update, Delete)
-- ------------------------------------------------------------
-- CREATE
INSERT INTO seats (screen_id, row_label, seat_number, seat_type)
VALUES
    (1, 'C', 1, 'VIP'),
    (1, 'C', 2, 'VIP')
RETURNING *;

-- READ (seats for Screen 1)
SELECT se.seat_id, sc.screen_name, se.row_label, se.seat_number, se.seat_type
FROM seats se
JOIN screens sc ON se.screen_id = sc.screen_id
WHERE se.screen_id = 1
ORDER BY se.row_label, se.seat_number;

-- UPDATE
UPDATE seats
SET seat_type = 'Recliner'
WHERE screen_id = 1 AND row_label = 'C' AND seat_number = 1
RETURNING *;

-- DELETE
DELETE FROM seats
WHERE screen_id = 1 AND row_label = 'C' AND seat_number IN (1, 2)
RETURNING *;


-- ------------------------------------------------------------
-- 5. MOVIES (Create, Read, Update, Delete)
-- ------------------------------------------------------------
-- CREATE
INSERT INTO movies (title, genre, duration, release_date, description)
VALUES ('Horizon Protocol', 'Action / Sci-Fi', 135, '2026-12-20', 'An engineer races to stop a rogue orbital relay.')
RETURNING *;

-- READ
SELECT * FROM movies ORDER BY movie_id;
SELECT * FROM movies WHERE genre ILIKE '%Sci-Fi%';

-- UPDATE
UPDATE movies
SET duration = 138
WHERE title = 'Horizon Protocol'
RETURNING *;

-- DELETE
DELETE FROM movies
WHERE title = 'Horizon Protocol'
RETURNING *;


-- ------------------------------------------------------------
-- 6. SHOWS (Create, Read, Update, Delete)
-- ------------------------------------------------------------
-- CREATE
INSERT INTO shows (movie_id, screen_id, show_date, start_time, end_time, ticket_price)
VALUES (1, 2, '2026-12-18', '19:00:00', '21:30:00', 1750.00)
RETURNING *;

-- READ (full schedule with movie, screen, and branch info)
SELECT
    sh.show_id,
    b.branch_name,
    b.city,
    sc.screen_name,
    m.title AS movie_title,
    sh.show_date,
    sh.start_time,
    sh.end_time,
    sh.ticket_price
FROM shows sh
JOIN movies m ON sh.movie_id = m.movie_id
JOIN screens sc ON sh.screen_id = sc.screen_id
JOIN branches b ON sc.branch_id = b.branch_id
ORDER BY sh.show_date, sh.start_time;

-- UPDATE
UPDATE shows
SET ticket_price = 1850.00
WHERE screen_id = 2 AND show_date = '2026-12-18' AND start_time = '19:00:00'
RETURNING *;

-- DELETE
DELETE FROM shows
WHERE screen_id = 2 AND show_date = '2026-12-18' AND start_time = '19:00:00'
RETURNING *;


-- ------------------------------------------------------------
-- 7. RESERVATIONS & 8. RESERVATION_SEATS (Create, Read, Update, Delete)
-- ------------------------------------------------------------
-- CREATE a new reservation + assign seats (wrapped in a transaction)
BEGIN;

WITH new_res AS (
    INSERT INTO reservations (customer_id, show_id, status, total_amount)
    VALUES (1, 2, 'CONFIRMED', 2600.00) -- Show 2 is 1300.00 x 2 seats
    RETURNING reservation_id, show_id
)
INSERT INTO reservation_seats (reservation_id, seat_id, show_id, ticket_price)
SELECT reservation_id, 3, show_id, 1300.00 FROM new_res
UNION ALL
SELECT reservation_id, 4, show_id, 1300.00 FROM new_res
RETURNING *;

COMMIT;

-- READ customer booking history with booked seat labels
SELECT
    r.reservation_id,
    c.full_name AS customer_name,
    m.title AS movie_title,
    b.branch_name,
    sc.screen_name,
    sh.show_date,
    sh.start_time,
    r.status,
    r.total_amount,
    STRING_AGG(se.row_label || se.seat_number::TEXT, ', ' ORDER BY se.row_label, se.seat_number) AS booked_seats
FROM reservations r
JOIN customers c ON r.customer_id = c.customer_id
JOIN shows sh ON r.show_id = sh.show_id
JOIN movies m ON sh.movie_id = m.movie_id
JOIN screens sc ON sh.screen_id = sc.screen_id
JOIN branches b ON sc.branch_id = b.branch_id
LEFT JOIN reservation_seats rs ON r.reservation_id = rs.reservation_id
LEFT JOIN seats se ON rs.seat_id = se.seat_id
GROUP BY
    r.reservation_id, c.full_name, m.title, b.branch_name,
    sc.screen_name, sh.show_date, sh.start_time, r.status, r.total_amount
ORDER BY r.reservation_id;

-- READ already-booked seats for a given show (e.g., show_id = 1)
SELECT
    rs.show_id,
    se.seat_id,
    se.row_label,
    se.seat_number,
    se.seat_type,
    rs.ticket_price
FROM reservation_seats rs
JOIN seats se ON rs.seat_id = se.seat_id
JOIN reservations r ON rs.reservation_id = r.reservation_id
WHERE rs.show_id = 1
  AND r.status <> 'CANCELLED'
ORDER BY se.row_label, se.seat_number;

-- UPDATE reservation status (e.g., cancel a reservation)
UPDATE reservations
SET status = 'CANCELLED'
WHERE reservation_id = 1
RETURNING *;

-- DELETE reservation_seats first, then reservation (safe cleanup example)
BEGIN;
DELETE FROM reservation_seats WHERE reservation_id = 3;
DELETE FROM reservations WHERE reservation_id = 3 RETURNING *;
COMMIT;


-- ------------------------------------------------------------
-- 9. SAFE DRY-RUN TEMPLATE (Tests changes without saving)
-- ------------------------------------------------------------
BEGIN;
UPDATE movies SET title = 'Temporary Test Title' WHERE movie_id = 1 RETURNING movie_id, title;
ROLLBACK; -- Reverts the test update above

--Func
CREATE OR REPLACE FUNCTION get_branch_revenue(
    p_branch_id INT
)
RETURNS NUMERIC
LANGUAGE plpgsql
AS $$
DECLARE
    total_revenue NUMERIC;
BEGIN
    SELECT COALESCE(SUM(r.total_amount), 0)
    INTO total_revenue
    FROM reservations r
    WHERE r.branch_id = p_branch_id
      AND r.status = 'confirmed';

    RETURN total_revenue;
END;
$$;
