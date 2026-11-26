CREATE TABLE dispatch_owner_access (
  user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE
);

ALTER TABLE dispatch_owner_access ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON dispatch_owner_access FROM PUBLIC;

INSERT INTO dispatch_owner_access (user_id)
SELECT id FROM "user"
WHERE lower(email) = nullif(current_setting('zoom_dispatch.owner_email', true), '');

ALTER TABLE vendors ADD COLUMN account_user_id text UNIQUE REFERENCES "user"(id) ON DELETE SET NULL;
