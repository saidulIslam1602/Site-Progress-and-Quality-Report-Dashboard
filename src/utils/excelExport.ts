import * as XLSX from 'xlsx';
import type { ProgressItem, ActionItem, RiskItem, QualityItem } from '../types';

// ─── Human-readable column mappings ─────────────────────────────────────────

const progressColumns: { key: keyof ProgressItem; label: string }[] = [
  { key: 'id', label: 'ID' },
  { key: 'week', label: 'Week' },
  { key: 'discipline', label: 'Discipline' },
  { key: 'activity', label: 'Activity' },
  { key: 'plannedPct', label: 'Planned %' },
  { key: 'actualPct', label: 'Actual %' },
  { key: 'updatedBy', label: 'Updated By' },
  { key: 'updatedAt', label: 'Updated Date' },
];

const actionColumns: { key: keyof ActionItem; label: string }[] = [
  { key: 'id', label: 'ID' },
  { key: 'title', label: 'Title' },
  { key: 'description', label: 'Description' },
  { key: 'discipline', label: 'Discipline' },
  { key: 'owner', label: 'Owner' },
  { key: 'dueDate', label: 'Due Date' },
  { key: 'status', label: 'Status' },
  { key: 'priority', label: 'Priority' },
  { key: 'source', label: 'Source' },
  { key: 'createdAt', label: 'Created Date' },
  { key: 'closedAt', label: 'Closed Date' },
];

const riskColumns: { key: keyof RiskItem; label: string }[] = [
  { key: 'id', label: 'ID' },
  { key: 'title', label: 'Title' },
  { key: 'description', label: 'Description' },
  { key: 'discipline', label: 'Discipline' },
  { key: 'category', label: 'Category' },
  { key: 'probability', label: 'Probability (1-5)' },
  { key: 'impact', label: 'Impact (1-5)' },
  { key: 'riskScore', label: 'Risk Score' },
  { key: 'riskLevel', label: 'Risk Level' },
  { key: 'mitigation', label: 'Mitigation Plan' },
  { key: 'owner', label: 'Owner' },
  { key: 'status', label: 'Status' },
  { key: 'createdAt', label: 'Created Date' },
  { key: 'reviewDate', label: 'Review Date' },
];

const qualityColumns: { key: keyof QualityItem; label: string }[] = [
  { key: 'id', label: 'ID' },
  { key: 'type', label: 'Type' },
  { key: 'title', label: 'Title' },
  { key: 'description', label: 'Description' },
  { key: 'discipline', label: 'Discipline' },
  { key: 'location', label: 'Location' },
  { key: 'severity', label: 'Severity' },
  { key: 'raisedBy', label: 'Raised By' },
  { key: 'assignedTo', label: 'Assigned To' },
  { key: 'dueDate', label: 'Due Date' },
  { key: 'status', label: 'Status' },
  { key: 'createdAt', label: 'Created Date' },
  { key: 'closedAt', label: 'Closed Date' },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function buildSheet<T extends Record<string, unknown>>(
  data: T[],
  columns: { key: keyof T; label: string }[]
): XLSX.WorkSheet {
  const rows = data.map((item) =>
    columns.reduce<Record<string, unknown>>((acc, col) => {
      acc[col.label] = item[col.key] ?? '';
      return acc;
    }, {})
  );

  const ws = XLSX.utils.json_to_sheet(rows, { header: columns.map((c) => c.label) });

  // Column widths
  ws['!cols'] = columns.map((c) => ({ wch: Math.max(c.label.length + 2, 14) }));

  // Freeze top row
  ws['!freeze'] = { xSplit: 0, ySplit: 1 };

  return ws;
}

function applyHeaderStyle(ws: XLSX.WorkSheet, colCount: number) {
  ws['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: 0, c: colCount - 1 } }) };
}

// ─── Computed columns ─────────────────────────────────────────────────────────

function enrichProgress(data: ProgressItem[]) {
  return data.map((p) => ({
    ...p,
    variancePct: p.actualPct - p.plannedPct,
    performanceStatus: p.actualPct >= p.plannedPct ? 'On Track' : 'Behind',
  }));
}

function enrichActions(data: ActionItem[]) {
  const today = '2026-05-04';
  return data.map((a) => ({
    ...a,
    isOverdue: a.status !== 'Closed' && a.dueDate < today ? 'Yes' : 'No',
    daysSinceCreated: Math.floor(
      (new Date(today).getTime() - new Date(a.createdAt).getTime()) / 86400000
    ),
  }));
}

function enrichRisks(data: RiskItem[]) {
  return data.map((r) => ({
    ...r,
    riskRating: `${r.probability}x${r.impact}`,
  }));
}

// ─── Exports ─────────────────────────────────────────────────────────────────

/**
 * Power BI Package: single workbook with all 4 data tables on separate sheets.
 * Power BI Desktop → Get Data → Excel Workbook → select this file.
 * Each sheet is a flat, header-first table — Power BI reads these natively.
 */
export function exportPowerBIPackage(
  progress: ProgressItem[],
  actions: ActionItem[],
  risks: RiskItem[],
  quality: QualityItem[]
) {
  const wb = XLSX.utils.book_new();
  const date = new Date().toISOString().slice(0, 10);

  // Progress sheet
  const enrichedProgress = enrichProgress(progress);
  const progressCols = [
    ...progressColumns,
    { key: 'variancePct' as keyof typeof enrichedProgress[0], label: 'Variance %' },
    { key: 'performanceStatus' as keyof typeof enrichedProgress[0], label: 'Performance Status' },
  ];
  const wsProgress = buildSheet(enrichedProgress as unknown as Record<string, unknown>[], progressCols as { key: string; label: string }[]);
  applyHeaderStyle(wsProgress, progressCols.length);
  XLSX.utils.book_append_sheet(wb, wsProgress, 'Progress');

  // Actions sheet
  const enrichedActions = enrichActions(actions);
  const actionCols = [
    ...actionColumns,
    { key: 'isOverdue' as keyof typeof enrichedActions[0], label: 'Is Overdue' },
    { key: 'daysSinceCreated' as keyof typeof enrichedActions[0], label: 'Days Since Created' },
  ];
  const wsActions = buildSheet(enrichedActions as unknown as Record<string, unknown>[], actionCols as { key: string; label: string }[]);
  applyHeaderStyle(wsActions, actionCols.length);
  XLSX.utils.book_append_sheet(wb, wsActions, 'Action Items');

  // Risks sheet
  const enrichedRisks = enrichRisks(risks);
  const riskCols = [
    ...riskColumns,
    { key: 'riskRating' as keyof typeof enrichedRisks[0], label: 'Risk Rating' },
  ];
  const wsRisks = buildSheet(enrichedRisks as unknown as Record<string, unknown>[], riskCols as { key: string; label: string }[]);
  applyHeaderStyle(wsRisks, riskCols.length);
  XLSX.utils.book_append_sheet(wb, wsRisks, 'Risks');

  // Quality sheet
  const wsQuality = buildSheet(quality as unknown as Record<string, unknown>[], qualityColumns as { key: string; label: string }[]);
  applyHeaderStyle(wsQuality, qualityColumns.length);
  XLSX.utils.book_append_sheet(wb, wsQuality, 'Quality');

  // Summary sheet
  const summaryData = [
    { Metric: 'Export Date', Value: date },
    { Metric: 'Reporting Period', Value: 'W18' },
    { Metric: 'Overall Planned %', Value: Math.round(progress.reduce((s, p) => s + p.plannedPct, 0) / progress.length) },
    { Metric: 'Overall Actual %', Value: Math.round(progress.reduce((s, p) => s + p.actualPct, 0) / progress.length) },
    { Metric: 'Open Action Items', Value: actions.filter((a) => a.status !== 'Closed').length },
    { Metric: 'Critical Actions', Value: actions.filter((a) => a.priority === 'Critical' && a.status !== 'Closed').length },
    { Metric: 'Active Risks', Value: risks.filter((r) => r.status === 'Active').length },
    { Metric: 'Extreme Risks', Value: risks.filter((r) => r.riskLevel === 'Extreme').length },
    { Metric: 'Open NCRs', Value: quality.filter((q) => q.type === 'NCR' && q.status !== 'Closed').length },
    { Metric: 'Total Quality Items Open', Value: quality.filter((q) => q.status !== 'Closed').length },
  ];
  const wsSummary = XLSX.utils.json_to_sheet(summaryData);
  wsSummary['!cols'] = [{ wch: 28 }, { wch: 16 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

  XLSX.writeFile(wb, `powerbi_data_package_${date}.xlsx`);
}

/**
 * Formatted Excel Report: styled progress report with per-discipline breakdown.
 * Intended to be opened in Excel directly or sent to clients.
 */
export function exportFormattedReport(
  progress: ProgressItem[],
  actions: ActionItem[],
  risks: RiskItem[],
  quality: QualityItem[],
  period: string
) {
  const wb = XLSX.utils.book_new();

  // ── Report Cover ──────────────────────────────────────────────────────────
  const coverData = [
    ['SITE PROGRESS & QUALITY REPORT'],
    [`Period: ${period}`],
    [`Generated: ${new Date().toLocaleDateString('en-GB')}`],
    [],
    ['EXECUTIVE SUMMARY'],
    ['Metric', 'Value'],
    ['Overall Planned %', Math.round(progress.reduce((s, p) => s + p.plannedPct, 0) / progress.length) + '%'],
    ['Overall Actual %', Math.round(progress.reduce((s, p) => s + p.actualPct, 0) / progress.length) + '%'],
    ['Variance', (Math.round(progress.reduce((s, p) => s + p.actualPct, 0) / progress.length) - Math.round(progress.reduce((s, p) => s + p.plannedPct, 0) / progress.length)) + '%'],
    [],
    ['PROGRESS BY DISCIPLINE'],
    ['Discipline', 'Planned %', 'Actual %', 'Variance', 'Status'],
    ...Array.from(new Set(progress.map((p) => p.discipline))).map((d) => {
      const items = progress.filter((p) => p.discipline === d);
      const planned = Math.round(items.reduce((s, p) => s + p.plannedPct, 0) / items.length);
      const actual = Math.round(items.reduce((s, p) => s + p.actualPct, 0) / items.length);
      const variance = actual - planned;
      return [d, `${planned}%`, `${actual}%`, `${variance >= 0 ? '+' : ''}${variance}%`, actual >= planned ? 'On Track' : 'Behind'];
    }),
    [],
    ['OPEN ACTIONS SUMMARY'],
    ['Priority', 'Count'],
    ['Critical', actions.filter((a) => a.priority === 'Critical' && a.status !== 'Closed').length],
    ['High', actions.filter((a) => a.priority === 'High' && a.status !== 'Closed').length],
    ['Medium', actions.filter((a) => a.priority === 'Medium' && a.status !== 'Closed').length],
    ['Low', actions.filter((a) => a.priority === 'Low' && a.status !== 'Closed').length],
    [],
    ['RISK SUMMARY'],
    ['Level', 'Count'],
    ['Extreme', risks.filter((r) => r.riskLevel === 'Extreme').length],
    ['High', risks.filter((r) => r.riskLevel === 'High').length],
    ['Medium', risks.filter((r) => r.riskLevel === 'Medium').length],
    ['Low', risks.filter((r) => r.riskLevel === 'Low').length],
    [],
    ['QUALITY SUMMARY'],
    ['Type', 'Open', 'Total'],
    ...(['NCR', 'Punch', 'Inspection', 'Observation'] as const).map((t) => [
      t,
      quality.filter((q) => q.type === t && q.status !== 'Closed').length,
      quality.filter((q) => q.type === t).length,
    ]),
  ];

  const wsCover = XLSX.utils.aoa_to_sheet(coverData);
  wsCover['!cols'] = [{ wch: 30 }, { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, wsCover, 'Report Summary');

  // ── Progress Detail ──────────────────────────────────────────────────────
  const wsProgress = buildSheet(
    enrichProgress(progress) as unknown as Record<string, unknown>[],
    [
      { key: 'discipline', label: 'Discipline' },
      { key: 'activity', label: 'Activity' },
      { key: 'plannedPct', label: 'Planned %' },
      { key: 'actualPct', label: 'Actual %' },
      { key: 'variancePct', label: 'Variance %' },
      { key: 'performanceStatus', label: 'Status' },
      { key: 'week', label: 'Week' },
      { key: 'updatedBy', label: 'Updated By' },
    ] as { key: string; label: string }[]
  );
  applyHeaderStyle(wsProgress, 8);
  XLSX.utils.book_append_sheet(wb, wsProgress, 'Progress Detail');

  // ── Open Actions ───────────────────────────────────────────────────────────
  const openActions = enrichActions(actions.filter((a) => a.status !== 'Closed'));
  const wsActions = buildSheet(
    openActions as unknown as Record<string, unknown>[],
    [
      { key: 'id', label: 'ID' },
      { key: 'title', label: 'Title' },
      { key: 'discipline', label: 'Discipline' },
      { key: 'owner', label: 'Owner' },
      { key: 'dueDate', label: 'Due Date' },
      { key: 'priority', label: 'Priority' },
      { key: 'status', label: 'Status' },
      { key: 'isOverdue', label: 'Overdue?' },
    ] as { key: string; label: string }[]
  );
  applyHeaderStyle(wsActions, 8);
  XLSX.utils.book_append_sheet(wb, wsActions, 'Open Actions');

  // ── Active Risks ───────────────────────────────────────────────────────────
  const activeRisks = risks.filter((r) => r.status === 'Active');
  const wsRisks = buildSheet(
    activeRisks as unknown as Record<string, unknown>[],
    [
      { key: 'id', label: 'ID' },
      { key: 'title', label: 'Title' },
      { key: 'discipline', label: 'Discipline' },
      { key: 'category', label: 'Category' },
      { key: 'riskLevel', label: 'Risk Level' },
      { key: 'riskScore', label: 'Score' },
      { key: 'owner', label: 'Owner' },
      { key: 'mitigation', label: 'Mitigation' },
      { key: 'reviewDate', label: 'Review Date' },
    ] as { key: string; label: string }[]
  );
  applyHeaderStyle(wsRisks, 9);
  XLSX.utils.book_append_sheet(wb, wsRisks, 'Active Risks');

  XLSX.writeFile(wb, `progress_report_${period.replace(/\s/g, '_')}.xlsx`);
}

/**
 * Single-table export for any dataset — used by individual module pages.
 * Clean, header-first, auto-filter enabled.
 */
export function exportTableXLSX(
  data: Record<string, unknown>[],
  sheetName: string,
  filename: string
) {
  if (!data.length) return;
  const ws = XLSX.utils.json_to_sheet(data);
  const colCount = Object.keys(data[0]).length;
  ws['!cols'] = Object.keys(data[0]).map(() => ({ wch: 18 }));
  ws['!autofilter'] = {
    ref: XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: 0, c: colCount - 1 } }),
  };
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, filename);
}
