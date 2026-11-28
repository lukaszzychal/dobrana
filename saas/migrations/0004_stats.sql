-- K4 slice 5: anonymous widget statistics aggregated per studio and day (no cookies, no personal data, no IPs).
CREATE TABLE stats_daily (
  studio_id TEXT NOT NULL REFERENCES studios (id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  starts INTEGER NOT NULL DEFAULT 0,
  finishes INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (studio_id, day)
);
CREATE TABLE stats_wins (
  studio_id TEXT NOT NULL REFERENCES studios (id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  bouquet TEXT NOT NULL,
  wins INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (studio_id, day, bouquet)
);
