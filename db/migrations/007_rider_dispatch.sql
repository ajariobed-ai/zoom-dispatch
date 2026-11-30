CREATE TABLE dispatch_riders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text UNIQUE REFERENCES "user"(id),
  name text NOT NULL,
  email text NOT NULL UNIQUE CHECK (email = lower(email)),
  enabled boolean NOT NULL DEFAULT true,
  online boolean NOT NULL DEFAULT false,
  heartbeat_at timestamptz,
  available_since timestamptz NOT NULL DEFAULT now(),
  invite_hash text UNIQUE,
  invite_expires_at timestamptz
);

CREATE TABLE dispatch_queue (
  order_id uuid PRIMARY KEY REFERENCES orders(id),
  queued_at timestamptz NOT NULL DEFAULT now(),
  round integer NOT NULL DEFAULT 1,
  waiting boolean NOT NULL DEFAULT true
);

CREATE TABLE dispatch_pilot (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  enabled boolean NOT NULL DEFAULT false
);
INSERT INTO dispatch_pilot DEFAULT VALUES;

CREATE TABLE rider_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id),
  rider_id uuid NOT NULL REFERENCES dispatch_riders(id),
  rider_name text NOT NULL,
  round integer,
  state text NOT NULL CHECK (state IN ('offered', 'accepted', 'declined', 'expired', 'withdrawn', 'completed')),
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  CHECK (state <> 'offered' OR (expires_at IS NOT NULL AND round IS NOT NULL))
);

CREATE UNIQUE INDEX rider_jobs_live_order ON rider_jobs(order_id) WHERE state IN ('offered', 'accepted');
CREATE UNIQUE INDEX rider_jobs_live_rider ON rider_jobs(rider_id) WHERE state IN ('offered', 'accepted');
CREATE INDEX rider_jobs_attempt ON rider_jobs(order_id, round, rider_id);
CREATE INDEX dispatch_queue_waiting ON dispatch_queue(queued_at, order_id) WHERE waiting;
ALTER TABLE dispatch_riders ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispatch_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE rider_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispatch_pilot ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON dispatch_riders, dispatch_queue, rider_jobs, dispatch_pilot FROM PUBLIC;
