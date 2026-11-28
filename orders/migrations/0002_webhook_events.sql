-- Stripe events already handled (event id): redelivering the same event changes nothing.
CREATE TABLE webhook_events (id TEXT PRIMARY KEY, type TEXT NOT NULL, received_at TEXT NOT NULL);
