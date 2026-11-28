-- K4 slice 4: subscription state per studio (Stripe test mode) and processed webhook events (idempotency).
ALTER TABLE studios ADD COLUMN stripe_customer_id TEXT;
ALTER TABLE studios ADD COLUMN stripe_subscription_id TEXT;
ALTER TABLE studios ADD COLUMN subscription_status TEXT;
ALTER TABLE studios ADD COLUMN trial_ends_at TEXT;
CREATE TABLE webhook_events (id TEXT PRIMARY KEY, type TEXT NOT NULL, received_at TEXT NOT NULL);
