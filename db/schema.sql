CREATE TABLE IF NOT EXISTS lookups (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 plate TEXT NOT NULL,
 county TEXT NOT NULL,
 stop_reason TEXT NOT NULL,
 record_json TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(plate, county)
);
CREATE TABLE IF NOT EXISTS stops (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 plate TEXT NOT NULL,
 county TEXT NOT NULL,
 stop_reason TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS dispatch_calls (
 id TEXT PRIMARY KEY, county TEXT, type TEXT, location TEXT, priority INTEGER,
 status TEXT, unit TEXT, details TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS bolos (
 id TEXT PRIMARY KEY, county TEXT, plate TEXT, subject TEXT, vehicle TEXT,
 reason TEXT, priority TEXT, status TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS citations (
 id TEXT PRIMARY KEY, type TEXT, plate TEXT, name TEXT, county TEXT,
 offense TEXT, fine INTEGER, officer TEXT, status TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS arrests (
 id TEXT PRIMARY KEY, plate TEXT, name TEXT, county TEXT, charges TEXT,
 officer TEXT, booking_no TEXT, status TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS stolen_plates (
 plate TEXT PRIMARY KEY, county TEXT, vehicle TEXT, status TEXT,
 reported_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS radio_log (
 id TEXT PRIMARY KEY, sender TEXT, message TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
