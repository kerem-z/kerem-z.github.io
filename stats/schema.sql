-- One row for each page view. No address, no cookie, no name.
CREATE TABLE IF NOT EXISTS views (
  id INTEGER PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,      -- random, made by the page for this one view
  at INTEGER NOT NULL,           -- unix seconds
  day TEXT NOT NULL,             -- local day, YYYY-MM-DD
  path TEXT NOT NULL,
  source TEXT NOT NULL,
  country TEXT NOT NULL,
  device TEXT NOT NULL,
  browser TEXT NOT NULL,
  system TEXT NOT NULL,
  visitor TEXT NOT NULL,         -- hash with a salt that is erased after the day
  secs INTEGER,                  -- seconds with the page visible
  depth INTEGER                  -- how far the page was scrolled, in percent
);
CREATE INDEX IF NOT EXISTS views_day ON views (day);
CREATE INDEX IF NOT EXISTS views_visitor ON views (visitor, at);
CREATE TABLE IF NOT EXISTS days (day TEXT PRIMARY KEY, salt TEXT, views INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, until INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS attempts (who TEXT PRIMARY KEY, count INTEGER NOT NULL, until INTEGER NOT NULL);
