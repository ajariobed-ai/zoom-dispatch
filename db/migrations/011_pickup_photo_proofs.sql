CREATE TABLE pickup_photo_proofs (
  order_id uuid PRIMARY KEY REFERENCES orders(id),
  media_type text NOT NULL CHECK (media_type = 'image/webp'),
  image_data bytea NOT NULL CHECK (octet_length(image_data) BETWEEN 1 AND 768000),
  recorded_by text NOT NULL REFERENCES "user"(id),
  recorded_at timestamptz NOT NULL DEFAULT clock_timestamp()
);

ALTER TABLE pickup_photo_proofs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON pickup_photo_proofs FROM PUBLIC;
