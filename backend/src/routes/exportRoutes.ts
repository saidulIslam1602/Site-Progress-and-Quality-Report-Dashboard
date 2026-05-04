import { Router } from 'express';
import * as XLSX from 'xlsx';
import db from '../db/client';

const router = Router();

function sheet(data: Record<string, unknown>[], name: string, colWidths?: number[]) {
  const ws = XLSX.utils.json_to_sheet(data);
  if (colWidths) ws['!cols'] = colWidths.map((w) => ({ wch: w }));
  ws['!autofilter'] = { ref: ws['!ref'] || 'A1' };
  return { ws, name };
}

function sendXLSX(res: ReturnType<Router['get']> extends (path: string, ...h: infer H) => unknown ? never : never, wb: XLSX.WorkBook, filename: string) {
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  (res as unknown as import('express').Response)
    .setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    .setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    .send(buf);
}

// GET /api/export/powerbi — full data package for Power BI Desktop
router.get('/powerbi', (_req, res) => {
  const progress = db.prepare(`
    SELECT p.*, pr.name as project_name, pr.country,
      ROUND(p.actual_pct - p.planned_pct) as variance_pct,
      CASE WHEN p.actual_pct >= p.planned_pct THEN 'On Track' ELSE 'Behind' END as performance_status
    FROM progress p LEFT JOIN projects pr ON p.project_id = pr.id
    ORDER BY p.discipline, p.activity
  `).all() as Record<string, unknown>[];

  const actions = db.prepare(`
    SELECT *, CASE WHEN status != 'Closed' AND due_date < date('now') THEN 'Yes' ELSE 'No' END as is_overdue
    FROM actions ORDER BY CASE priority WHEN 'Critical' THEN 1 WHEN 'High' THEN 2 ELSE 3 END
  `).all() as Record<string, unknown>[];

  const risks = db.prepare('SELECT * FROM risks ORDER BY risk_score DESC').all() as Record<string, unknown>[];
  const quality = db.prepare('SELECT * FROM quality ORDER BY severity, created_at DESC').all() as Record<string, unknown>[];
  const projects = db.prepare('SELECT * FROM projects ORDER BY name').all() as Record<string, unknown>[];

  const overall = db.prepare('SELECT ROUND(AVG(planned_pct)) as planned, ROUND(AVG(actual_pct)) as actual FROM progress').get() as { planned: number; actual: number };
  const summary = [
    { Metric: 'Export Date', Value: new Date().toISOString().slice(0, 10) },
    { Metric: 'Total Projects', Value: projects.length },
    { Metric: 'Overall Planned %', Value: `${overall.planned}%` },
    { Metric: 'Overall Actual %', Value: `${overall.actual}%` },
    { Metric: 'Open Actions', Value: actions.filter((a) => a.status !== 'Closed').length },
    { Metric: 'Critical Actions', Value: actions.filter((a) => a.priority === 'Critical' && a.status !== 'Closed').length },
    { Metric: 'Active Risks', Value: risks.filter((r) => r.status === 'Active').length },
    { Metric: 'Extreme Risks', Value: risks.filter((r) => r.risk_level === 'Extreme').length },
    { Metric: 'Open NCRs', Value: quality.filter((q) => q.type === 'NCR' && q.status !== 'Closed').length },
  ];

  const wb = XLSX.utils.book_new();
  const sheets = [
    sheet(progress, 'Progress'),
    sheet(actions, 'Action Items'),
    sheet(risks, 'Risks'),
    sheet(quality, 'Quality'),
    sheet(projects, 'Projects'),
    sheet(summary, 'Summary'),
  ];
  sheets.forEach(({ ws, name }) => XLSX.utils.book_append_sheet(wb, ws, name));

  const date = new Date().toISOString().slice(0, 10);
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  res.setHeader('Content-Disposition', `attachment; filename="powerbi_package_${date}.xlsx"`)
     .setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
     .send(buf);
});

// GET /api/export/report?period=W18 — formatted Excel report
router.get('/report', (req, res) => {
  const period = (req.query.period as string) || 'Current Period';

  const disciplineProgress = db.prepare(`
    SELECT discipline,
      ROUND(AVG(planned_pct)) as planned,
      ROUND(AVG(actual_pct))  as actual,
      ROUND(AVG(actual_pct) - AVG(planned_pct)) as variance
    FROM progress GROUP BY discipline ORDER BY discipline
  `).all() as { discipline: string; planned: number; actual: number; variance: number }[];

  const openActions = db.prepare(`
    SELECT id, title, discipline, owner, due_date, priority, status,
      CASE WHEN due_date < date('now') THEN 'YES' ELSE 'No' END as overdue
    FROM actions WHERE status != 'Closed'
    ORDER BY CASE priority WHEN 'Critical' THEN 1 WHEN 'High' THEN 2 ELSE 3 END
  `).all() as Record<string, unknown>[];

  const activeRisks = db.prepare(`
    SELECT id, title, discipline, category, risk_level, risk_score, owner, mitigation, review_date
    FROM risks WHERE status = 'Active' ORDER BY risk_score DESC
  `).all() as Record<string, unknown>[];

  const qualityItems = db.prepare(`
    SELECT id, type, title, discipline, location, severity, raised_by, assigned_to, due_date, status
    FROM quality WHERE status != 'Closed' ORDER BY severity, type
  `).all() as Record<string, unknown>[];

  const overall = db.prepare('SELECT ROUND(AVG(planned_pct)) as planned, ROUND(AVG(actual_pct)) as actual FROM progress').get() as { planned: number; actual: number };

  const coverData = [
    ['SITE PROGRESS & QUALITY REPORT'],
    [`Period: ${period}`],
    [`Generated: ${new Date().toLocaleDateString('en-GB')}`],
    [],
    ['EXECUTIVE SUMMARY'],
    ['Metric', 'Value'],
    ['Overall Planned %', `${overall.planned}%`],
    ['Overall Actual %', `${overall.actual}%`],
    ['Variance', `${overall.actual - overall.planned}%`],
    ['Open Action Items', openActions.length],
    ['Active Risks', activeRisks.length],
    ['Open Quality Items', qualityItems.length],
    [],
    ['PROGRESS BY DISCIPLINE'],
    ['Discipline', 'Planned %', 'Actual %', 'Variance', 'Status'],
    ...disciplineProgress.map((d) => [d.discipline, `${d.planned}%`, `${d.actual}%`, `${d.variance >= 0 ? '+' : ''}${d.variance}%`, d.actual >= d.planned ? 'On Track' : 'Behind']),
  ];

  const wb = XLSX.utils.book_new();
  const wsCover = XLSX.utils.aoa_to_sheet(coverData);
  wsCover['!cols'] = [{ wch: 30 }, { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, wsCover, 'Summary');

  const wsActions = XLSX.utils.json_to_sheet(openActions);
  XLSX.utils.book_append_sheet(wb, wsActions, 'Open Actions');

  const wsRisks = XLSX.utils.json_to_sheet(activeRisks);
  XLSX.utils.book_append_sheet(wb, wsRisks, 'Active Risks');

  const wsQuality = XLSX.utils.json_to_sheet(qualityItems);
  XLSX.utils.book_append_sheet(wb, wsQuality, 'Open Quality Items');

  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  res.setHeader('Content-Disposition', `attachment; filename="report_${period.replace(/\s/g, '_')}.xlsx"`)
     .setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
     .send(buf);
});

// GET /api/export/csv?source=progress|actions|risks|quality
router.get('/csv', (req, res) => {
  const source = (req.query.source as string) || 'progress';
  const tableMap: Record<string, string> = {
    progress: 'SELECT * FROM progress',
    actions: 'SELECT * FROM actions',
    risks: 'SELECT * FROM risks',
    quality: 'SELECT * FROM quality',
    documents: 'SELECT * FROM documents',
  };
  const sql = tableMap[source];
  if (!sql) { res.status(400).json({ error: 'Invalid source' }); return; }

  const rows = db.prepare(sql).all() as Record<string, unknown>[];
  if (!rows.length) { res.send(''); return; }

  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? '')).join(',')),
  ].join('\n');

  res.setHeader('Content-Disposition', `attachment; filename="${source}_${new Date().toISOString().slice(0, 10)}.csv"`)
     .setHeader('Content-Type', 'text/csv')
     .send(csv);
});

export default router;
