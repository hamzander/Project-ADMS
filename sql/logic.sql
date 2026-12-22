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
