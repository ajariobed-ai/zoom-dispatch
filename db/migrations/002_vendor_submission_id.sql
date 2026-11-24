ALTER TABLE vendors
ADD COLUMN submission_id uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE;
