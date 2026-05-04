import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_DIR = path.join(__dirname, '../../data');
const DB_PATH = path.join(DB_DIR, 'site_reporting.db');

if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

const db = new Database(DB_PATH);

// Production settings
db.pragma('journal_mode = WAL');      // Better concurrent read performance
db.pragma('synchronous = NORMAL');    // Durable without fsync on every write
db.pragma('foreign_keys = ON');
db.pragma('cache_size = -64000');     // 64MB page cache
db.pragma('temp_store = MEMORY');

export default db;
