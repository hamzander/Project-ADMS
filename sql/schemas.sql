CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TYPE reservation_status AS ENUM (
    'pending',
    'confirmed',
    'cancelled'
);

CREATE TYPE show_status AS ENUM (
    'scheduled',
    'cancelled',
    'completed'
);
