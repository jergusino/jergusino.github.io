-- Database tally-waitlist. `waitlist` = confirmed, `pending` = waiting for the confirm click.
CREATE TABLE IF NOT EXISTS waitlist (id INTEGER, email TEXT NOT NULL, time TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS pending (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  token TEXT,
  source TEXT,
  consent TEXT,
  signed_up_at TEXT,
  list TEXT NOT NULL DEFAULT 'tally-wishlist'
);
CREATE UNIQUE INDEX IF NOT EXISTS pending_token ON pending (token);
