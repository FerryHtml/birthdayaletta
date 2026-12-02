CREATE TABLE IF NOT EXISTS invitation_rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_key text NOT NULL UNIQUE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  attendance text NOT NULL CHECK (attendance IN ('accepts', 'declines')),
  guests smallint NOT NULL CHECK (
    (attendance = 'accepts' AND guests = 1) OR
    (attendance = 'declines' AND guests = 0)
  ),
  message text NOT NULL DEFAULT '' CHECK (char_length(message) <= 600),
  edit_token_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS invitation_rsvps_updated_at_idx
  ON invitation_rsvps (updated_at DESC);
