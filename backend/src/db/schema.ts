import db from './client';

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      country     TEXT,
      sector      TEXT,
      status      TEXT DEFAULT 'Active',
      amount      REAL,
      start_date  TEXT,
      end_date    TEXT,
      lead        TEXT,
      objective   TEXT,
      source      TEXT DEFAULT 'manual',
      created_at  TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS progress (
      id          TEXT PRIMARY KEY,
      project_id  TEXT REFERENCES projects(id) ON DELETE CASCADE,
      discipline  TEXT NOT NULL,
      activity    TEXT NOT NULL,
      planned_pct REAL NOT NULL DEFAULT 0,
      actual_pct  REAL NOT NULL DEFAULT 0,
      week        TEXT NOT NULL,
      updated_by  TEXT,
      updated_at  TEXT DEFAULT (date('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_progress_discipline ON progress(discipline);
    CREATE INDEX IF NOT EXISTS idx_progress_week ON progress(week);
    CREATE INDEX IF NOT EXISTS idx_progress_project ON progress(project_id);

    CREATE TABLE IF NOT EXISTS actions (
      id          TEXT PRIMARY KEY,
      title       TEXT NOT NULL,
      description TEXT,
      discipline  TEXT,
      owner       TEXT,
      due_date    TEXT,
      status      TEXT DEFAULT 'Open',
      priority    TEXT DEFAULT 'Medium',
      source      TEXT DEFAULT 'Manual',
      meeting_id  TEXT,
      closed_at   TEXT,
      created_at  TEXT DEFAULT (date('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_actions_status   ON actions(status);
    CREATE INDEX IF NOT EXISTS idx_actions_priority ON actions(priority);
    CREATE INDEX IF NOT EXISTS idx_actions_discipline ON actions(discipline);
    CREATE INDEX IF NOT EXISTS idx_actions_due_date ON actions(due_date);

    CREATE TABLE IF NOT EXISTS risks (
      id          TEXT PRIMARY KEY,
      title       TEXT NOT NULL,
      description TEXT,
      discipline  TEXT,
      category    TEXT,
      probability INTEGER NOT NULL DEFAULT 3,
      impact      INTEGER NOT NULL DEFAULT 3,
      risk_score  INTEGER GENERATED ALWAYS AS (probability * impact) STORED,
      risk_level  TEXT,
      mitigation  TEXT,
      owner       TEXT,
      status      TEXT DEFAULT 'Active',
      created_at  TEXT DEFAULT (date('now')),
      review_date TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_risks_level  ON risks(risk_level);
    CREATE INDEX IF NOT EXISTS idx_risks_status ON risks(status);

    CREATE TABLE IF NOT EXISTS quality (
      id          TEXT PRIMARY KEY,
      type        TEXT NOT NULL,
      title       TEXT NOT NULL,
      description TEXT,
      discipline  TEXT,
      location    TEXT,
      raised_by   TEXT,
      assigned_to TEXT,
      due_date    TEXT,
      status      TEXT DEFAULT 'Open',
      severity    TEXT DEFAULT 'Minor',
      created_at  TEXT DEFAULT (date('now')),
      closed_at   TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_quality_type       ON quality(type);
    CREATE INDEX IF NOT EXISTS idx_quality_status     ON quality(status);
    CREATE INDEX IF NOT EXISTS idx_quality_discipline ON quality(discipline);

    CREATE TABLE IF NOT EXISTS meetings (
      id              TEXT PRIMARY KEY,
      title           TEXT NOT NULL,
      date            TEXT NOT NULL,
      location        TEXT,
      attendees       TEXT DEFAULT '[]',
      agenda          TEXT DEFAULT '[]',
      minutes         TEXT,
      action_item_ids TEXT DEFAULT '[]',
      created_by      TEXT,
      created_at      TEXT DEFAULT (date('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_meetings_date ON meetings(date);

    CREATE TABLE IF NOT EXISTS documents (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      discipline  TEXT,
      type        TEXT,
      version     TEXT DEFAULT 'Rev A',
      uploaded_by TEXT,
      uploaded_at TEXT DEFAULT (date('now')),
      size        TEXT,
      tags        TEXT DEFAULT '[]'
    );
    CREATE INDEX IF NOT EXISTS idx_documents_discipline ON documents(discipline);
    CREATE INDEX IF NOT EXISTS idx_documents_type       ON documents(type);

    CREATE TABLE IF NOT EXISTS templates (
      id              TEXT PRIMARY KEY,
      name            TEXT NOT NULL,
      category        TEXT,
      discipline      TEXT DEFAULT 'All',
      version         TEXT DEFAULT 'v1.0',
      content         TEXT,
      last_updated_by TEXT,
      last_updated_at TEXT DEFAULT (date('now'))
    );

    CREATE TABLE IF NOT EXISTS seed_meta (
      key   TEXT PRIMARY KEY,
      value TEXT
    );
  `);
}
