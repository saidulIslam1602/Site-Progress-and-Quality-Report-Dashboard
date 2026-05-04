import { Router } from 'express';
import { z } from 'zod';
import db from '../db/client';
import { bustCache } from '../middleware/cache';

const router = Router();

const UpdateSchema = z.object({
  actualPct: z.number().min(0).max(100),
  updatedBy: z.string().optional(),
});

// GET /api/progress?discipline=&week=&page=&limit=
router.get('/', (req, res) => {
  const { discipline, week, projectId, page = '1', limit = '100' } = req.query as Record<string, string>;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  let sql = 'SELECT p.*, pr.name as project_name, pr.country FROM progress p LEFT JOIN projects pr ON p.project_id = pr.id WHERE 1=1';
  const params: unknown[] = [];

  if (discipline) { sql += ' AND p.discipline = ?'; params.push(discipline); }
  if (week)       { sql += ' AND p.week = ?'; params.push(week); }
  if (projectId)  { sql += ' AND p.project_id = ?'; params.push(projectId); }

  const total = (db.prepare(`SELECT COUNT(*) as c FROM (${sql})`).get(...params) as { c: number }).c;
  sql += ' ORDER BY p.discipline, p.activity LIMIT ? OFFSET ?';
  params.push(parseInt(limit), offset);

  const rows = db.prepare(sql).all(...params);
  res.json({ data: rows, total, page: parseInt(page), limit: parseInt(limit) });
});

// GET /api/progress/summary — discipline-level aggregation
router.get('/summary', (_req, res) => {
  const rows = db.prepare(`
    SELECT discipline,
      ROUND(AVG(planned_pct)) as planned,
      ROUND(AVG(actual_pct))  as actual,
      COUNT(*)                as count
    FROM progress
    GROUP BY discipline
    ORDER BY discipline
  `).all();
  res.json(rows);
});

// PATCH /api/progress/:id
router.patch('/:id', (req, res) => {
  const parsed = UpdateSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.flatten() }); return; }

  const { actualPct, updatedBy } = parsed.data;
  db.prepare('UPDATE progress SET actual_pct = ?, updated_by = COALESCE(?, updated_by), updated_at = date("now") WHERE id = ?')
    .run(actualPct, updatedBy ?? null, req.params.id);
  bustCache('/api/stats');
  bustCache('/api/progress');
  res.json({ ok: true });
});

// POST /api/progress
router.post('/', (req, res) => {
  const { id, projectId, discipline, activity, plannedPct, actualPct, week, updatedBy } = req.body;
  db.prepare(`
    INSERT INTO progress (id, project_id, discipline, activity, planned_pct, actual_pct, week, updated_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id || `p_${Date.now()}`, projectId || null, discipline, activity, plannedPct, actualPct, week, updatedBy);
  bustCache('/api/stats');
  res.status(201).json({ ok: true });
});

export default router;
