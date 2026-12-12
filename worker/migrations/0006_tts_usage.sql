-- Characters of natural voice generated per account per day (user_id 0 = the whole app), for limits.
-- Counts only; the spoken text is never stored.
CREATE TABLE tts_usage (
  user_id INTEGER NOT NULL,
  day TEXT NOT NULL,
  chars INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);
