
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

// 1. Create database directory
const dataDirectory = path.join(__dirname, "../../data");

if (!fs.existsSync(dataDirectory)) {
  fs.mkdirSync(dataDirectory, { recursive: true });
}

// 2. Define database file path
const databasePath = path.join(dataDirectory, "knowledge.db");

// 3. Create SQLite database connection
const db = new Database(databasePath);

// 4. Enable foreign key support
db.pragma("foreign_keys = ON");

// 5. Create database tables
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    content TEXT NOT NULL,
    source_type TEXT NOT NULL,
    source_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS chunks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id INTEGER NOT NULL,
    chunk_text TEXT NOT NULL,
    embedding TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (item_id)
      REFERENCES items(id)
      ON DELETE CASCADE
  );
`);

console.log("SQLite database connected successfully!");

// 6. Export database connection
module.exports = db;
