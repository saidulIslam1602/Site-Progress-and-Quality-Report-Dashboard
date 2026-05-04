import { Router } from 'express';
import { z } from 'zod';
import db from '../db/client';
import { bustCache } from '../middleware/cache';

const router = Router();

const QualitySchema = z.object({
  type: z.enum(['NCR', 'Punch', 'Inspection', 'Observation']),
  title: z.string().min(1),
  description: z.string().optional(),
  discipline: z.string().optional(),
  location: z.string().optional(),
  raisedBy: z.string().optional(),
  assignedTo: z.string().optional(),
  dueDate: z.string().optional(),
  severity: z.enum(['Minor', 'Major', 'Critical']).optional(),
});

// GET /api/quality?type=&status=&discipline=&severity=&page=&limit=
router.get('/', (req, res) => {
  const { type, status, discipline, severity, page = '1', limit = '200' } = req.query as Record<string, string>;
  const offset = (parseInt(page) - 1) * parseInt(limit);
  let sql = 'SELECT * FROM quality WHERE 1=1';
  const params: unknown[] = [];

  if (type)       { sql += ' AND type = ?'; params.push(type); }
  if (status)     { sql += ' AND status = ?'; params.push(status); }
  if (discipline) { sql += ' AND discipline = ?'; params.push(discipline); }
  if (severity)   { sql += ' AND severity = ?'; params.push(severity); }

  const total = (db.prepare(`SELECT COUNT(*) as c FROM (${sql})`).get(...params) as { c: number }).c;
  sql += ' ORDER BY CASE severity WHEN "Critical" THEN 1 WHEN "Major" THEN 2 ELSE 3 END, created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), offset);

  res.json({ data: db.prepare(sql).all(...params), total, page: parseInt(page), limit: parseInt(limit) });
});

// POST /api/quality
router.post('/', (req, res) => {
  const parsed = QualitySchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.flatten() }); return; }
  const d = parsed.data;
  const id = `q_${Date.now()}`;
  db.prepare(`
    INSERT INTO quality (id, type, title, description, discipline, location, raised_by, assigned_to, due_date, severity)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, d.type, d.title, d.description ?? null, d.discipline ?? null,
         d.location ?? null, d.raisedBy ?? null, d.assignedTo ?? null,
         d.dueDate ?? null, d.severity ?? 'Minor');
  bustCache('/api/stats');
  res.status(201).json({ id, ok: true });
});

// PATCH /api/quality/:id
router.patch('/:id', (req, res) => {
  const { status, assignedTo, dueDate } = req.body;
  const sets: string[] = [];
  const params: unknown[] = [];

  if (status !== undefined)     { sets.push('status = ?'); params.push(status); }
  if (assignedTo !== undefined) { sets.push('assigned_to = ?'); params.push(assignedTo); }
  if (dueDate !== undefined)    { sets.push('due_date = ?'); params.push(dueDate); }
  if (status === 'Closed') {
    sets.push('closed_at = ?');
    params.push(new Date().toISOString().slice(0, 10));
  }

  if (sets.length === 0) { res.status(400).json({ error: 'Nothing to update' }); return; }
  params.push(req.params.id);
  db.prepare(`UPDATE quality SET ${sets.join(', ')} WHERE id = ?`).run(...params);
  bustCache('/api/stats');
  res.json({ ok: true });
});

export default router;
