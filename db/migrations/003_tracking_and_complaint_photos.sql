CREATE TABLE complaint_photos (
  complaint_id uuid PRIMARY KEY REFERENCES complaints(id) ON DELETE CASCADE,
  media_type text NOT NULL CHECK (media_type IN ('image/jpeg', 'image/png', 'image/webp')),
  image_data bytea NOT NULL CHECK (octet_length(image_data) BETWEEN 1 AND 768000)
);

CREATE TABLE public_request_limits (
  action text NOT NULL CHECK (action IN ('tracking', 'complaint')),
  requester text NOT NULL,
  expires_at timestamptz NOT NULL,
  hits integer NOT NULL CHECK (hits > 0),
  PRIMARY KEY (action, requester)
);

ALTER TABLE complaint_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public_request_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON complaint_photos, public_request_limits FROM PUBLIC;
