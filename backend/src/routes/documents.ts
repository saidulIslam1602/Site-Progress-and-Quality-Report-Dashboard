import { Router } from 'express';
import db from '../db/client';

const router = Router();

function hydrate(row: Record<string, unknown>) {
  return { ...row, tags: (() => { try { return JSON.parse(row.tags as string); } catch { return []; } })() };
}

// GET /api/documents?discipline=&type=&search=&page=&limit=
router.get('/', (req, res) => {
  const { discipline, type, search, page = '1', limit = '100' } = req.query as Record<string, string>;
  const offset = (parseInt(page) - 1) * parseInt(limit);
  let sql = 'SELECT * FROM documents WHERE 1=1';
  const params: unknown[] = [];

  if (discipline) { sql += ' AND discipline = ?'; params.push(discipline); }
  if (type)       { sql += ' AND type = ?'; params.push(type); }
  if (search)     { sql += ' AND (name LIKE ? OR tags LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

  const total = (db.prepare(`SELECT COUNT(*) as c FROM (${sql})`).get(...params) as { c: number }).c;
  sql += ' ORDER BY uploaded_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), offset);

  res.json({ data: (db.prepare(sql).all(...params) as Record<string, unknown>[]).map(hydrate), total });
});

// POST /api/documents
router.post('/', (req, res) => {
  const { name, discipline, type, version, uploadedBy, size, tags } = req.body;
  const id = `d_${Date.now()}`;
  db.prepare(`
    INSERT INTO documents (id, name, discipline, type, version, uploaded_by, size, tags)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, discipline ?? null, type ?? null, version ?? 'Rev A',
         uploadedBy ?? null, size ?? '—', JSON.stringify(tags ?? []));
  res.status(201).json({ id, ok: true });
});

export default router;
