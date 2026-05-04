import { Router } from 'express';
import { z } from 'zod';
import db from '../db/client';
import { bustCache } from '../middleware/cache';

const router = Router();

const ActionSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  discipline: z.string().optional(),
  owner: z.string().optional(),
  dueDate: z.string().optional(),
  status: z.enum(['Open', 'In Progress', 'Closed', 'On Hold']).optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']).optional(),
  source: z.enum(['Meeting', 'Inspection', 'Report', 'Manual']).optional(),
  meetingId: z.string().optional(),
});

// GET /api/actions?status=&priority=&discipline=&page=&limit=
router.get('/', (req, res) => {
  const { status, priority, discipline, overdue, page = '1', limit = '200' } = req.query as Record<string, string>;
  const offset = (parseInt(page) - 1) * parseInt(limit);
  let sql = 'SELECT * FROM actions WHERE 1=1';
  const params: unknown[] = [];

  if (status)     { sql += ' AND status = ?'; params.push(status); }
  if (priority)   { sql += ' AND priority = ?'; params.push(priority); }
  if (discipline) { sql += ' AND discipline = ?'; params.push(discipline); }
  if (overdue === 'true') { sql += " AND status != 'Closed' AND due_date < date('now')"; }

  const total = (db.prepare(`SELECT COUNT(*) as c FROM (${sql})`).get(...params) as { c: number }).c;
  sql += ' ORDER BY CASE priority WHEN "Critical" THEN 1 WHEN "High" THEN 2 WHEN "Medium" THEN 3 ELSE 4 END, due_date LIMIT ? OFFSET ?';
  params.push(parseInt(limit), offset);

  res.json({ data: db.prepare(sql).all(...params), total, page: parseInt(page), limit: parseInt(limit) });
});

// POST /api/actions
router.post('/', (req, res) => {
  const parsed = ActionSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.flatten() }); return; }
  const d = parsed.data;
  const id = `a_${Date.now()}`;
  db.prepare(`
    INSERT INTO actions (id, title, description, discipline, owner, due_date, status, priority, source, meeting_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, d.title, d.description ?? null, d.discipline ?? null, d.owner ?? null,
         d.dueDate ?? null, d.status ?? 'Open', d.priority ?? 'Medium',
         d.source ?? 'Manual', d.meetingId ?? null);
  bustCache('/api/stats');
  res.status(201).json({ id, ok: true });
});

// PATCH /api/actions/:id
router.patch('/:id', (req, res) => {
  const { status, priority, owner, dueDate, closedAt } = req.body;
  const sets: string[] = [];
  const params: unknown[] = [];

  if (status !== undefined)   { sets.push('status = ?'); params.push(status); }
  if (priority !== undefined) { sets.push('priority = ?'); params.push(priority); }
  if (owner !== undefined)    { sets.push('owner = ?'); params.push(owner); }
  if (dueDate !== undefined)  { sets.push('due_date = ?'); params.push(dueDate); }
  if (status === 'Closed') {
    sets.push('closed_at = ?');
    params.push(closedAt || new Date().toISOString().slice(0, 10));
  }

  if (sets.length === 0) { res.status(400).json({ error: 'Nothing to update' }); return; }
  params.push(req.params.id);
  db.prepare(`UPDATE actions SET ${sets.join(', ')} WHERE id = ?`).run(...params);
  bustCache('/api/stats');
  res.json({ ok: true });
});

// DELETE /api/actions/:id
router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM actions WHERE id = ?').run(req.params.id);
  bustCache('/api/stats');
  res.json({ ok: true });
});

export default router;
