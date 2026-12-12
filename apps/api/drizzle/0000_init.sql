-- Baseline migration: intentionally empty. It sets up the migrations history so later
-- migrations (auth, reservations, orders) apply in order on every environment.
SELECT 1;
