ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "accountType" text;

CREATE TABLE rider_requests (
  id uuid PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id),
  category text NOT NULL CHECK (category IN ('ring','city')),
  starting_fee integer NOT NULL CHECK (starting_fee > 0),
  pickup jsonb NOT NULL,
  dropoff jsonb NOT NULL,
  recipient text NOT NULL,
  parcel text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','declined')),
  agreed_fee integer,
  higher_fee_confirmed boolean NOT NULL DEFAULT false,
  decline_reason text,
  order_id uuid UNIQUE REFERENCES orders(id),
  CHECK (agreed_fee IS NULL OR (agreed_fee >= starting_fee AND (agreed_fee = starting_fee OR higher_fee_confirmed))),
  CHECK ((status = 'accepted') = (agreed_fee IS NOT NULL)),
  CHECK ((status = 'accepted') = (order_id IS NOT NULL)),
  CHECK ((status = 'declined') = (decline_reason IS NOT NULL))
);
CREATE INDEX rider_requests_user_created ON rider_requests(user_id, created_at DESC);
CREATE INDEX rider_requests_pending ON rider_requests(created_at) WHERE status = 'pending';
ALTER TABLE rider_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON rider_requests FROM PUBLIC;
