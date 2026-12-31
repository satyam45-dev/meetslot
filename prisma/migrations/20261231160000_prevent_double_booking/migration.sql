-- Prisma can't write these rules in schema.prisma, so they are plain SQL.

-- Lets one rule compare text ("userId") and time ranges together
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Two bookings of the same host can never overlap, even if two guests book at
-- the same moment. One meeting can still start exactly when another ends.
ALTER TABLE "Booking"
  ADD CONSTRAINT "Booking_time_order" CHECK ("endTime" > "startTime"),
  ADD CONSTRAINT "Booking_no_overlap"
    EXCLUDE USING gist ("userId" WITH =, tstzrange("startTime", "endTime") WITH &&);

ALTER TABLE "Event"
  ADD CONSTRAINT "Event_duration_positive" CHECK ("duration" > 0);

ALTER TABLE "DayAvailability"
  ADD CONSTRAINT "DayAvailability_valid_minutes"
    CHECK ("startMinute" >= 0 AND "endMinute" <= 1440 AND "endMinute" > "startMinute");
