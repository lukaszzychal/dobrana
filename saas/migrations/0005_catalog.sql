-- K4: link to the Dobrana catalogue (K1/K2) for bouquets copied from it. The widget can then hand the order
-- over to K2. Cleared when the florist changes the name or price (K2 would sell it differently).
ALTER TABLE bouquets ADD COLUMN catalog_id TEXT;
