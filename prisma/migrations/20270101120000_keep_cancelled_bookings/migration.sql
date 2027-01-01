-- Cancelled bookings stay in the table, so the host can still see them.
-- The no-overlap rule skips them, so guests can book that time again.
ALTER TABLE "Booking"
  ADD COLUMN "cancelledAt" TIMESTAMPTZ(3),
  DROP CONSTRAINT "Booking_no_overlap",
  ADD CONSTRAINT "Booking_no_overlap"
    EXCLUDE USING gist ("userId" WITH =, tstzrange("startTime", "endTime") WITH &&)
    WHERE ("cancelledAt" IS NULL);
