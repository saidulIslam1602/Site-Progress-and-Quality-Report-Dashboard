import { Router } from 'express';
import { z } from 'zod';
import db from '../db/client';
import { bustCache } from '../middleware/cache';

const router = Router();

function riskLevel(prob: number, imp: number) {
  const s = prob * imp;
  if (s >= 15) return 'Extreme';
  if (s >= 9) return 'High';
  if (s >= 4) return 'Medium';
  return 'Low';
}

const RiskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  discipline: z.string().optional(),
  category: z.string().optional(),
  probability: z.number().int().min(1).max(5),
  impact: z.number().int().min(1).max(5),
  mitigation: z.string().optional(),
  owner: z.string().optional(),
  reviewDate: z.string().optional(),
});

// GET /api/risks?level=&status=&discipline=&page=&limit=
router.get('/', (req, res) => {
  const { level, status, discipline, page = '1', limit = '200' } = req.query as Record<string, string>;
  const offset = (parseInt(page) - 1) * parseInt(limit);
  let sql = 'SELECT * FROM risks WHERE 1=1';
  const params: unknown[] = [];

  if (level)      { sql += ' AND risk_level = ?'; params.push(level); }
  if (status)     { sql += ' AND status = ?'; params.push(status); }
  if (discipline) { sql += ' AND discipline = ?'; params.push(discipline); }

  const total = (db.prepare(`SELECT COUNT(*) as c FROM (${sql})`).get(...params) as { c: number }).c;
  sql += ' ORDER BY risk_score DESC, created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), offset);

  res.json({ data: db.prepare(sql).all(...params), total, page: parseInt(page), limit: parseInt(limit) });
});

// POST /api/risks
router.post('/', (req, res) => {
  const parsed = RiskSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.flatten() }); return; }
  const d = parsed.data;
  const id = `r_${Date.now()}`;
  db.prepare(`
    INSERT INTO risks (id, title, description, discipline, category, probability, impact, risk_level, mitigation, owner, status, review_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active', ?)
  `).run(id, d.title, d.description ?? null, d.discipline ?? null, d.category ?? null,
         d.probability, d.impact, riskLevel(d.probability, d.impact),
         d.mitigation ?? null, d.owner ?? null, d.reviewDate ?? null);
  bustCache('/api/stats');
  res.status(201).json({ id, ok: true });
});

// PATCH /api/risks/:id
router.patch('/:id', (req, res) => {
  const { status, probability, impact, mitigation, reviewDate } = req.body;
  const sets: string[] = [];
  const params: unknown[] = [];

  if (status !== undefined)      { sets.push('status = ?'); params.push(status); }
  if (mitigation !== undefined)  { sets.push('mitigation = ?'); params.push(mitigation); }
  if (reviewDate !== undefined)  { sets.push('review_date = ?'); params.push(reviewDate); }
  if (probability !== undefined && impact !== undefined) {
    sets.push('probability = ?', 'impact = ?', 'risk_level = ?');
    params.push(probability, impact, riskLevel(probability, impact));
  }

  if (sets.length === 0) { res.status(400).json({ error: 'Nothing to update' }); return; }
  params.push(req.params.id);
  db.prepare(`UPDATE risks SET ${sets.join(', ')} WHERE id = ?`).run(...params);
  bustCache('/api/stats');
  res.json({ ok: true });
});

// DELETE /api/risks/:id
router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM risks WHERE id = ?').run(req.params.id);
  bustCache('/api/stats');
  res.json({ ok: true });
});

export default router;
