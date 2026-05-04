import { Router } from 'express';
import db from '../db/client';
import { cacheMiddleware } from '../middleware/cache';

const router = Router();

// GET /api/stats — dashboard KPIs (cached 30s)
router.get('/', cacheMiddleware(30), (_req, res) => {
  const overallProgress = db.prepare(`
    SELECT ROUND(AVG(planned_pct)) as planned, ROUND(AVG(actual_pct)) as actual FROM progress
  `).get() as { planned: number; actual: number };

  const actionSummary = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN status != 'Closed' THEN 1 ELSE 0 END) as open,
      SUM(CASE WHEN priority = 'Critical' AND status != 'Closed' THEN 1 ELSE 0 END) as critical,
      SUM(CASE WHEN status = 'Closed' THEN 1 ELSE 0 END) as closed,
      SUM(CASE WHEN status != 'Closed' AND due_date < date('now') THEN 1 ELSE 0 END) as overdue
    FROM actions
  `).get();

  const riskSummary = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) as active,
      SUM(CASE WHEN risk_level = 'Extreme' AND status = 'Active' THEN 1 ELSE 0 END) as extreme,
      SUM(CASE WHEN risk_level = 'High'    AND status = 'Active' THEN 1 ELSE 0 END) as high
    FROM risks
  `).get();

  const qualitySummary = db.prepare(`
    SELECT
      SUM(CASE WHEN type = 'NCR'   AND status != 'Closed' THEN 1 ELSE 0 END) as openNcrs,
      SUM(CASE WHEN status != 'Closed' THEN 1 ELSE 0 END) as openItems,
      COUNT(*) as total
    FROM quality
  `).get();

  const disciplineProgress = db.prepare(`
    SELECT discipline,
      ROUND(AVG(planned_pct)) as planned,
      ROUND(AVG(actual_pct))  as actual,
      COUNT(*) as activities
    FROM progress
    GROUP BY discipline ORDER BY discipline
  `).all();

  const weeklyTrend = db.prepare(`
    SELECT week,
      ROUND(AVG(planned_pct)) as planned,
      ROUND(AVG(actual_pct))  as actual
    FROM progress
    GROUP BY week ORDER BY week
  `).all();

  const riskMatrix = db.prepare(`
    SELECT probability, impact, COUNT(*) as count, risk_level
    FROM risks WHERE status = 'Active'
    GROUP BY probability, impact
  `).all();

  const recentActions = db.prepare(`
    SELECT id, title, owner, due_date, priority, status
    FROM actions
    WHERE status != 'Closed'
    ORDER BY CASE priority WHEN 'Critical' THEN 1 WHEN 'High' THEN 2 ELSE 3 END, due_date
    LIMIT 8
  `).all();

  const projectCount = (db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number }).c;

  res.json({
    overallProgress,
    actionSummary,
    riskSummary,
    qualitySummary,
    disciplineProgress,
    weeklyTrend,
    riskMatrix,
    recentActions,
    projectCount,
  });
});

// GET /api/stats/projects — project-level summary
router.get('/projects', cacheMiddleware(60), (_req, res) => {
  const rows = db.prepare(`
    SELECT pr.id, pr.name, pr.country, pr.sector, pr.status, pr.amount,
      pr.start_date, pr.end_date, pr.lead,
      ROUND(AVG(p.planned_pct)) as planned,
      ROUND(AVG(p.actual_pct))  as actual,
      COUNT(p.id) as activity_count
    FROM projects pr
    LEFT JOIN progress p ON p.project_id = pr.id
    GROUP BY pr.id
    ORDER BY pr.name
  `).all();
  res.json(rows);
});

export default router;
