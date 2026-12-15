-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. CUSTOMERS & BRANCHES
-- ==========================================

CREATE TABLE customers (
    customer_id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    phone_number VARCHAR(20)
);

CREATE TABLE branches (
    branch_id SERIAL PRIMARY KEY,
    branch_name VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    contact_number VARCHAR(20)
);

-- ==========================================
-- 2. SCREENS & SEATS
-- ==========================================

CREATE TABLE screens (
    screen_id SERIAL PRIMARY KEY,
    branch_id INT NOT NULL REFERENCES branches(branch_id) ON DELETE CASCADE,
    screen_name VARCHAR(50) NOT NULL,
    capacity INT NOT NULL CHECK (capacity > 0),
    UNIQUE (branch_id, screen_name)
);

CREATE TABLE seats (
    seat_id SERIAL PRIMARY KEY,
    screen_id INT NOT NULL REFERENCES screens(screen_id) ON DELETE CASCADE,
    row_label VARCHAR(5) NOT NULL,
    seat_number INT NOT NULL CHECK (seat_number > 0),
    seat_type VARCHAR(30) DEFAULT 'Standard',
    UNIQUE (screen_id, row_label, seat_number)
);

-- ==========================================
-- 3. MOVIES & SHOWS
-- ==========================================

CREATE TABLE movies (
    movie_id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    genre VARCHAR(100),
    duration INT NOT NULL CHECK (duration > 0), -- duration in minutes
    release_date DATE,
    description TEXT
);

CREATE TABLE shows (
    show_id SERIAL PRIMARY KEY,
    movie_id INT NOT NULL REFERENCES movies(movie_id) ON DELETE CASCADE,
    screen_id INT NOT NULL REFERENCES screens(screen_id) ON DELETE CASCADE,
    show_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    ticket_price NUMERIC(10, 2) NOT NULL CHECK (ticket_price >= 0),
    CONSTRAINT valid_show_window CHECK (end_time > start_time)
);

-- ==========================================
-- 4. RESERVATIONS & RESERVATION_SEATS
-- ==========================================

CREATE TABLE reservations (
    reservation_id SERIAL PRIMARY KEY,
    customer_id INT NOT NULL REFERENCES customers(customer_id) ON DELETE RESTRICT,
    show_id INT NOT NULL REFERENCES shows(show_id) ON DELETE RESTRICT,
    booking_date TIMESTAMPTZ DEFAULT NOW(),
    status VARCHAR(20) NOT NULL DEFAULT 'CONFIRMED', -- 'PENDING', 'CONFIRMED', 'CANCELLED'
    total_amount NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0)
);

CREATE TABLE reservation_seats (
    reservation_id INT NOT NULL REFERENCES reservations(reservation_id) ON DELETE CASCADE,
    seat_id INT NOT NULL REFERENCES seats(seat_id) ON DELETE RESTRICT,
    show_id INT NOT NULL REFERENCES shows(show_id) ON DELETE CASCADE,
    ticket_price NUMERIC(10, 2) NOT NULL CHECK (ticket_price >= 0),
    PRIMARY KEY (reservation_id, seat_id),
    -- Prevents two customers from booking the same seat for the same show
    UNIQUE (show_id, seat_id)
);

