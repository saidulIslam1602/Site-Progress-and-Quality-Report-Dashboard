import { Router } from 'express';
import db from '../db/client';

const router = Router();

function parseJSON<T>(val: string | null, fallback: T): T {
  try { return val ? JSON.parse(val) : fallback; } catch { return fallback; }
}

function hydrate(row: Record<string, unknown>) {
  return {
    ...row,
    attendees:     parseJSON(row.attendees as string, []),
    agenda:        parseJSON(row.agenda as string, []),
    actionItemIds: parseJSON(row.action_item_ids as string, []),
  };
}

// GET /api/meetings?page=&limit=
router.get('/', (req, res) => {
  const { page = '1', limit = '50' } = req.query as Record<string, string>;
  const offset = (parseInt(page) - 1) * parseInt(limit);
  const total = (db.prepare('SELECT COUNT(*) as c FROM meetings').get() as { c: number }).c;
  const rows = db.prepare('SELECT * FROM meetings ORDER BY date DESC LIMIT ? OFFSET ?').all(parseInt(limit), offset) as Record<string, unknown>[];
  res.json({ data: rows.map(hydrate), total, page: parseInt(page), limit: parseInt(limit) });
});

// GET /api/meetings/:id
router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM meetings WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
  if (!row) { res.status(404).json({ error: 'Not found' }); return; }
  res.json(hydrate(row));
});

// POST /api/meetings
router.post('/', (req, res) => {
  const { title, date, location, attendees, agenda, minutes, actionItemIds, createdBy } = req.body;
  const id = `m_${Date.now()}`;
  db.prepare(`
    INSERT INTO meetings (id, title, date, location, attendees, agenda, minutes, action_item_ids, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, title, date, location ?? null,
         JSON.stringify(attendees ?? []),
         JSON.stringify(agenda ?? []),
         minutes ?? null,
         JSON.stringify(actionItemIds ?? []),
         createdBy ?? null);
  res.status(201).json({ id, ok: true });
});

export default router;
