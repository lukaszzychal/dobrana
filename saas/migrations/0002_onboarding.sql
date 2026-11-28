-- K4 slice 2: launch checklist state per studio (bouquets, weights, widget, plan), JSON object of booleans.
ALTER TABLE studios ADD COLUMN onboarding TEXT NOT NULL DEFAULT '{}';
