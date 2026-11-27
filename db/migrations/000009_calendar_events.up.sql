-- Administrator calendar. Dates and times are Europe/Istanbul wall-clock values.
-- Benefit validity and business contact dates are read from their own records.
CREATE TABLE calendar_events (
    id uuid PRIMARY KEY,
    kind text NOT NULL CHECK (kind IN ('meeting', 'agreement_start', 'agreement_end', 'other')),
    title text NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 160),
    event_date date NOT NULL,
    start_time time,
    end_time time,
    business_id uuid REFERENCES businesses(id) ON DELETE SET NULL,
    location text NOT NULL DEFAULT '' CHECK (char_length(location) <= 200),
    notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 2000),
    revision integer NOT NULL DEFAULT 1 CHECK (revision > 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK (end_time IS NULL OR (start_time IS NOT NULL AND end_time >= start_time))
);
CREATE INDEX calendar_events_date_idx ON calendar_events(event_date, start_time);
CREATE INDEX calendar_events_business_idx ON calendar_events(business_id);
