-- Zdarzenia Stripe już obsłużone (identyfikator zdarzenia): ponowne doręczenie tego samego zdarzenia nic nie zmienia.
CREATE TABLE webhook_events (id TEXT PRIMARY KEY, type TEXT NOT NULL, received_at TEXT NOT NULL);
