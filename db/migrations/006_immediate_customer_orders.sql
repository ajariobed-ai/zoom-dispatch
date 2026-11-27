-- Run the backfill and install the booking trigger under the same writer lock.
LOCK TABLE rider_requests IN SHARE ROW EXCLUSIVE MODE;

CREATE FUNCTION create_booked_order() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  booked_order uuid;
BEGIN
  INSERT INTO orders (order_code, pickup_address, dropoff_address, created_at)
  VALUES ('ZD-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 20)),
          NEW.pickup, NEW.dropoff, NEW.created_at)
  RETURNING id INTO booked_order;

  INSERT INTO status_updates (order_id, status, created_at)
  VALUES (booked_order, 'order_received', NEW.created_at);

  UPDATE rider_requests
  SET status = 'accepted', agreed_fee = NEW.starting_fee, order_id = booked_order
  WHERE id = NEW.id;
  RETURN NULL;
END;
$$;

-- AFTER INSERT fires only for the winning insert on an idempotency-key conflict.
CREATE TRIGGER book_customer_order
AFTER INSERT OR UPDATE OF status ON rider_requests
FOR EACH ROW WHEN (NEW.status = 'pending')
EXECUTE FUNCTION create_booked_order();

UPDATE rider_requests SET status = 'pending' WHERE status = 'pending';
