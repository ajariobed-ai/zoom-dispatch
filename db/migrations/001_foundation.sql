CREATE TABLE vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL CHECK (char_length(business_name) BETWEEN 2 AND 100),
  owner_name text NOT NULL CHECK (char_length(owner_name) BETWEEN 2 AND 100),
  phone text NOT NULL CHECK (phone ~ '^\+?[0-9]{10,15}$'),
  instagram text CHECK (instagram ~ '^@[A-Za-z0-9._]{1,30}$'),
  pickup_area text NOT NULL CHECK (char_length(pickup_area) BETWEEN 2 AND 100),
  weekly_deliveries integer NOT NULL CHECK (weekly_deliveries >= 0),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code text NOT NULL UNIQUE,
  vendor_id uuid REFERENCES vendors(id),
  pickup_address jsonb NOT NULL,
  dropoff_address jsonb NOT NULL,
  status text NOT NULL DEFAULT 'order_received',
  rider_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status IN ('order_received', 'rider_assigned', 'picked_up', 'on_the_way', 'delivered', 'failed'))
);

CREATE TABLE status_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id),
  status text NOT NULL CHECK (status IN ('order_received', 'rider_assigned', 'picked_up', 'on_the_way', 'delivered', 'failed')),
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX status_updates_order_time ON status_updates(order_id, created_at);

CREATE TABLE complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code text NOT NULL,
  type text NOT NULL CHECK (type IN ('late', 'damaged', 'missing', 'rider_behaviour', 'other')),
  description text NOT NULL,
  photo_url text,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE status_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON vendors, orders, status_updates, complaints FROM PUBLIC;
