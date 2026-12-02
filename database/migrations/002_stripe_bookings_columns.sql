-- Migration: Add Stripe Checkout columns to bookings and payments tables
-- Safe to run multiple times (idempotent)

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS stripe_session_id VARCHAR(255) UNIQUE;

ALTER TABLE payments
  ALTER COLUMN razorpay_order_id DROP NOT NULL,
  ALTER COLUMN razorpay_payment_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS stripe_session_id VARCHAR(255),
  ADD COLUMN IF NOT EXISTS stripe_payment_intent_id VARCHAR(255) UNIQUE;

CREATE INDEX IF NOT EXISTS idx_bookings_stripe_session ON bookings(stripe_session_id);
CREATE INDEX IF NOT EXISTS idx_payments_stripe_session ON payments(stripe_session_id);
