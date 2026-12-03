CREATE TABLE vendor_pickup_schedules (
  id uuid PRIMARY KEY,
  vendor_id uuid NOT NULL REFERENCES vendors(id),
  requested_by text NOT NULL REFERENCES "user"(id),
  weekday_numbers smallint[] NOT NULL CHECK (
    cardinality(weekday_numbers) BETWEEN 1 AND 7 AND
    weekday_numbers <@ ARRAY[1,2,3,4,5,6,7]::smallint[]
  ),
  pickup_window_start time NOT NULL,
  pickup_window_end time NOT NULL,
  pickup_address jsonb NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','declined','cancelled')),
  reviewed_by text REFERENCES "user"(id),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  reviewed_at timestamptz,
  CHECK (pickup_window_start < pickup_window_end),
  UNIQUE (id, vendor_id)
);

CREATE INDEX vendor_pickup_schedules_vendor ON vendor_pickup_schedules(vendor_id, created_at DESC);
CREATE INDEX vendor_pickup_schedules_pending ON vendor_pickup_schedules(created_at) WHERE status = 'pending';

CREATE TABLE vendor_pickup_runs (
  id uuid PRIMARY KEY,
  schedule_id uuid NOT NULL,
  vendor_id uuid NOT NULL REFERENCES vendors(id),
  requested_by text NOT NULL REFERENCES "user"(id),
  scheduled_for date NOT NULL,
  pickup_window_start time NOT NULL,
  pickup_window_end time NOT NULL,
  pickup_address jsonb NOT NULL,
  expected_deliveries integer NOT NULL CHECK (expected_deliveries BETWEEN 1 AND 1000),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','declined','cancelled')),
  reviewed_by text REFERENCES "user"(id),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  reviewed_at timestamptz,
  CHECK (pickup_window_start < pickup_window_end),
  FOREIGN KEY (schedule_id, vendor_id) REFERENCES vendor_pickup_schedules(id, vendor_id)
);

CREATE INDEX vendor_pickup_runs_vendor_date ON vendor_pickup_runs(vendor_id, scheduled_for DESC);
CREATE INDEX vendor_pickup_runs_pending ON vendor_pickup_runs(scheduled_for) WHERE status = 'pending';
CREATE UNIQUE INDEX vendor_pickup_runs_one_open_date
  ON vendor_pickup_runs(schedule_id, scheduled_for) WHERE status IN ('pending','confirmed');

ALTER TABLE rider_requests
  ADD COLUMN vendor_pickup_run_id uuid REFERENCES vendor_pickup_runs(id);
ALTER TABLE parcel_checkouts
  ADD COLUMN vendor_pickup_run_id uuid REFERENCES vendor_pickup_runs(id);
CREATE INDEX rider_requests_pickup_run ON rider_requests(vendor_pickup_run_id, created_at DESC)
  WHERE vendor_pickup_run_id IS NOT NULL;

ALTER TABLE vendor_pickup_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_pickup_runs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON vendor_pickup_schedules, vendor_pickup_runs FROM PUBLIC;
