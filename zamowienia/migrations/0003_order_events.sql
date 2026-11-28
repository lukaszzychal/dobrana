-- K3 Dobrana: status change history (florist dashboard). Every transition, including steps back, with direction and time (UTC, ISO).
CREATE TABLE order_events (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE, from_status TEXT NOT NULL, to_status TEXT NOT NULL, direction TEXT NOT NULL CHECK (direction IN ('forward','back','payment')), at TEXT NOT NULL);
CREATE INDEX idx_order_events_order ON order_events(order_id, id);
