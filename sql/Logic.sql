-- CREATE OR REPLACE FUNCTION get_branch_revenue(
--     p_branch_id INT
-- )
-- RETURNS NUMERIC
-- LANGUAGE plpgsql
-- AS $$
-- DECLARE
--     total_revenue NUMERIC;
-- BEGIN
--     SELECT COALESCE(SUM(r.total_amount), 0)
--     INTO total_revenue
--     FROM reservations r
--     WHERE r.branch_id = p_branch_id
--       AND r.status = 'confirmed';

--     RETURN total_revenue;
-- END;
-- $$;
CREATE OR REPLACE FUNCTION cancel_reservation(
    p_reservation_id INT
)
RETURNS VOID AS $$
BEGIN
    -- Delete reserved seats first so UNIQUE (show_id, seat_id) releases them
    DELETE FROM reservation_seats
    WHERE reservation_id = p_reservation_id;

    UPDATE reservations
    SET status = 'CANCELLED'
    WHERE reservation_id = p_reservation_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Reservation % not found', p_reservation_id;
    END IF;
END;
$$ LANGUAGE plpgsql;
