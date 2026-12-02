CREATE TABLE delivery_proofs (
  order_id uuid PRIMARY KEY REFERENCES orders(id),
  method text NOT NULL CHECK (method IN ('photo', 'recipient_confirmation')),
  media_type text,
  image_data bytea,
  recipient_name text CHECK (recipient_name IS NULL OR length(recipient_name) <= 100),
  recorded_by text NOT NULL REFERENCES "user"(id),
  recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CHECK (
    (method = 'photo' AND media_type = 'image/webp' AND image_data IS NOT NULL
      AND octet_length(image_data) BETWEEN 1 AND 768000 AND recipient_name IS NULL)
    OR
    (method = 'recipient_confirmation' AND media_type IS NULL AND image_data IS NULL)
  )
);

ALTER TABLE delivery_proofs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON delivery_proofs FROM PUBLIC;
