CREATE TABLE IF NOT EXISTS rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL, -- 'ip', 'path', 'user_agent'
    value TEXT NOT NULL,
    action TEXT NOT NULL, -- 'allow', 'block'
    description TEXT
);

CREATE TABLE IF NOT EXISTS access_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT (datetime('now', 'localtime')),
    ip_address TEXT,
    method TEXT,
    path TEXT,
    user_agent TEXT,
    status_code INTEGER,
    action_taken TEXT, -- 'allowed', 'blocked'
    reason TEXT
);
