-- K4 Dobrana Studio: studios (tenants) and their bouquets. Every tenant-owned row carries studio_id.
-- The access key is never stored; only its SHA-256 hash. Times are ISO strings in UTC.
CREATE TABLE studios (
  id TEXT PRIMARY KEY,
  public_id TEXT NOT NULL UNIQUE,
  key_hash TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro')),
  weights TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX studios_expires ON studios (expires_at);

CREATE TABLE bouquets (
  id TEXT PRIMARY KEY,
  studio_id TEXT NOT NULL REFERENCES studios (id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price > 0),
  description TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL,
  who TEXT NOT NULL,
  occasions TEXT NOT NULL,
  moods TEXT NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0,
  position INTEGER NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX bouquets_studio ON bouquets (studio_id, position);
