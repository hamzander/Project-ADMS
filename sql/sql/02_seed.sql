-- ==========================================
-- 1. CUSTOMERS
-- ==========================================
INSERT INTO customers (full_name, email, password_hash, phone_number)
VALUES
    ('Ayesha Tariq', 'ayesha.tariq@example.com', '$2b$10$examplehashayesha123456', '+92-301-4567890'),
    ('Bilal Mahmood', 'bilal.mahmood@example.com', '$2b$10$examplehashbilal123456', '+92-321-9876543')
RETURNING *;

-- ==========================================
-- 2. BRANCHES
-- ==========================================
INSERT INTO branches (branch_name, address, city, contact_number)
VALUES
    ('Emporium Mall Cinema', 'Abdul Haq Road, Johar Town', 'Lahore', '+92-42-35900001'),
    ('Centaurus Cineplex', 'F-8/4, Jinnah Avenue', 'Islamabad', '+92-51-2700002')
RETURNING *;

-- ==========================================
-- 3. SCREENS
-- ==========================================
INSERT INTO screens (branch_id, screen_name, capacity)
VALUES
    (1, 'Screen 1 - Standard', 6),
    (1, 'Screen 2 - VIP', 4),
    (2, 'Screen 1 - Main', 4)
RETURNING *;

-- ==========================================
-- 4. SEATS
-- ==========================================
INSERT INTO seats (screen_id, row_label, seat_number, seat_type)
VALUES
    -- Screen 1 (6 seats)
    (1, 'A', 1, 'Standard'),
    (1, 'A', 2, 'Standard'),
    (1, 'A', 3, 'Standard'),
    (1, 'B', 1, 'Standard'),
    (1, 'B', 2, 'Standard'),
    (1, 'B', 3, 'Standard'),
    -- Screen 2 (4 seats)
    (2, 'A', 1, 'VIP'),
    (2, 'A', 2, 'VIP'),
    (2, 'B', 1, 'VIP'),
    (2, 'B', 2, 'VIP'),
    -- Screen 3 (4 seats)
    (3, 'A', 1, 'Standard'),
    (3, 'A', 2, 'Standard'),
    (3, 'B', 1, 'Standard'),
    (3, 'B', 2, 'Standard')
RETURNING *;

-- ==========================================
-- 5. MOVIES
-- ==========================================
INSERT INTO movies (title, genre, duration, release_date, description)
VALUES
    ('Echoes of Dawn', 'Sci-Fi / Drama', 142, '2026-11-15', 'A crew aboard an orbital station uncovers a signal from deep space.'),
    ('Midnight in Lahore', 'Thriller / Mystery', 128, '2026-12-04', 'A detective races against time to solve a vanished-evidence case.')
RETURNING *;

-- ==========================================
-- 6. SHOWS
-- ==========================================
INSERT INTO shows (movie_id, screen_id, show_date, start_time, end_time, ticket_price)
VALUES
    (1, 1, '2026-12-16', '15:00:00', '17:30:00', 1100.00),
    (1, 1, '2026-12-16', '18:30:00', '21:00:00', 1300.00),
    (2, 2, '2026-12-16', '20:00:00', '22:30:00', 1800.00),
    (2, 3, '2026-12-17', '17:00:00', '19:30:00', 1250.00)
RETURNING *;

-- ==========================================
-- 7. RESERVATIONS
-- ==========================================
INSERT INTO reservations (customer_id, show_id, status, total_amount)
VALUES
    (1, 1, 'CONFIRMED', 2200.00),
    (2, 3, 'CONFIRMED', 3600.00)
RETURNING *;

-- ==========================================
-- 8. RESERVATION_SEATS
-- ==========================================
INSERT INTO reservation_seats (reservation_id, seat_id, show_id, ticket_price)
VALUES
    -- Reservation 1: customer 1, show 1 (ticket_price = 1100.00), seats 1 & 2
    (1, 1, 1, 1100.00),
    (1, 2, 1, 1100.00),
    -- Reservation 2: customer 2, show 3 (ticket_price = 1800.00), seats 7 & 8
    (2, 7, 3, 1800.00),
    (2, 8, 3, 1800.00)
RETURNING *;
