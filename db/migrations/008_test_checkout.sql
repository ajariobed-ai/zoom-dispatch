ALTER TABLE rider_requests
  ADD COLUMN price_locked boolean NOT NULL DEFAULT false,
  ADD CONSTRAINT rider_requests_fixed_price
    CHECK (NOT price_locked OR (agreed_fee IS NULL OR agreed_fee = starting_fee));

CREATE FUNCTION protect_rider_request_price() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.price_locked AND (NOT NEW.price_locked OR NEW.starting_fee <> OLD.starting_fee) THEN
    RAISE EXCEPTION 'The booking price is fixed';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_rider_request_price
BEFORE UPDATE OF price_locked, starting_fee ON rider_requests
FOR EACH ROW EXECUTE FUNCTION protect_rider_request_price();

CREATE TABLE parcel_checkouts (
  id uuid PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id),
  category text NOT NULL CHECK (category IN ('ring', 'city')),
  price integer NOT NULL CHECK (price > 0),
  pickup jsonb NOT NULL,
  dropoff jsonb NOT NULL,
  recipient text NOT NULL,
  parcel text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  booking_id uuid UNIQUE REFERENCES rider_requests(id),
  CHECK (booking_id IS NULL OR booking_id = id)
);

CREATE INDEX parcel_checkouts_unpaid ON parcel_checkouts(user_id, created_at DESC) WHERE booking_id IS NULL;

CREATE TABLE parcel_checkout_attempts (
  reference uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  checkout_id uuid NOT NULL REFERENCES parcel_checkouts(id),
  checkout_url text,
  closed_at timestamptz,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX parcel_checkout_current_attempt
  ON parcel_checkout_attempts(checkout_id) WHERE closed_at IS NULL;
CREATE INDEX parcel_checkout_attempt_history ON parcel_checkout_attempts(checkout_id);
CREATE UNIQUE INDEX parcel_checkout_verified_attempt
  ON parcel_checkout_attempts(checkout_id) WHERE verified_at IS NOT NULL;

ALTER TABLE parcel_checkouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE parcel_checkout_attempts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON parcel_checkouts, parcel_checkout_attempts FROM PUBLIC;
