CREATE TABLE IF NOT EXISTS portal_quotes (
 id TEXT PRIMARY KEY,
 status TEXT NOT NULL CHECK(status IN ('draft','issued','revoked')),
 data TEXT NOT NULL,
 expires_at INTEGER NOT NULL,
 token_hash TEXT UNIQUE,
 selection TEXT,
 selected_at INTEGER,
 updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS portal_limits (
 key TEXT NOT NULL,
 window INTEGER NOT NULL,
 count INTEGER NOT NULL,
 PRIMARY KEY (key,window)
);
