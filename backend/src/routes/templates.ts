import { Router } from 'express';
import db from '../db/client';

const router = Router();

router.get('/', (_req, res) => {
  res.json(db.prepare('SELECT * FROM templates ORDER BY category, name').all());
});

router.patch('/:id', (req, res) => {
  const { content, version, lastUpdatedBy } = req.body;
  db.prepare(`
    UPDATE templates SET content = COALESCE(?, content),
      version = COALESCE(?, version),
      last_updated_by = COALESCE(?, last_updated_by),
      last_updated_at = date('now')
    WHERE id = ?
  `).run(content ?? null, version ?? null, lastUpdatedBy ?? null, req.params.id);
  res.json({ ok: true });
});

router.post('/', (req, res) => {
  const { name, category, discipline, version, content, lastUpdatedBy } = req.body;
  const id = `t_${Date.now()}`;
  db.prepare(`
    INSERT INTO templates (id, name, category, discipline, version, content, last_updated_by)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, category ?? 'SOP', discipline ?? 'All', version ?? 'v1.0', content ?? '', lastUpdatedBy ?? null);
  res.status(201).json({ id, ok: true });
});

export default router;
