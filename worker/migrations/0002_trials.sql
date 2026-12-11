-- One free 7-day Pro trial per Google account. Kept apart from users so deleting and re-creating an
-- account cannot claim a second trial. Stores only a hash of Google's account ID, never the email.
CREATE TABLE trial_claims (
  sub_hash TEXT PRIMARY KEY,
  claimed_at TEXT NOT NULL
);
