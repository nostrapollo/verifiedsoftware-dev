-- Private agent & human traffic telemetry table for verifiedsoftware.dev.
-- Apply to production D1 (`verifiedsoftware-subscribers`, binding DB) only after review.
-- Never expose this table over any public HTTP endpoint.

CREATE TABLE IF NOT EXISTS pageviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  path TEXT NOT NULL,
  referrer_host TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  colo TEXT NOT NULL DEFAULT '',
  ua_kind TEXT NOT NULL DEFAULT 'human',
  ua_name TEXT NOT NULL DEFAULT '',
  format TEXT NOT NULL DEFAULT 'html',
  ts INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pageviews_ts ON pageviews (ts DESC);
CREATE INDEX IF NOT EXISTS idx_pageviews_path ON pageviews (path, ts DESC);
CREATE INDEX IF NOT EXISTS idx_pageviews_ua_kind ON pageviews (ua_kind, ts DESC);
