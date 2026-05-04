// Typed API client — all backend calls go through here

const BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `API error ${res.status}`);
  }
  return res.json();
}

export interface Paginated<T> { data: T[]; total: number; page: number; limit: number }

// ─── Stats ────────────────────────────────────────────────────────────────────
export const statsApi = {
  getDashboard: () => request<DashboardStats>('/stats'),
  getProjects: () => request<ProjectStat[]>('/stats/projects'),
};

export interface DashboardStats {
  overallProgress: { planned: number; actual: number };
  actionSummary: { total: number; open: number; critical: number; closed: number; overdue: number };
  riskSummary: { total: number; active: number; extreme: number; high: number };
  qualitySummary: { openNcrs: number; openItems: number; total: number };
  disciplineProgress: { discipline: string; planned: number; actual: number; activities: number }[];
  weeklyTrend: { week: string; planned: number; actual: number }[];
  riskMatrix: { probability: number; impact: number; count: number; risk_level: string }[];
  recentActions: { id: string; title: string; owner: string; due_date: string; priority: string; status: string }[];
  projectCount: number;
}

export interface ProjectStat {
  id: string; name: string; country: string; sector: string; status: string;
  amount: number; start_date: string; end_date: string; lead: string;
  planned: number; actual: number; activity_count: number;
}

// ─── Progress ─────────────────────────────────────────────────────────────────
export interface ProgressRow {
  id: string; project_id: string; discipline: string; activity: string;
  planned_pct: number; actual_pct: number; week: string;
  updated_by: string; updated_at: string;
  project_name?: string; country?: string;
}

export const progressApi = {
  list: (params?: Record<string, string>) => request<Paginated<ProgressRow>>(`/progress?${new URLSearchParams(params)}`),
  summary: () => request<{ discipline: string; planned: number; actual: number; count: number }[]>('/progress/summary'),
  update: (id: string, body: { actualPct: number; updatedBy?: string }) =>
    request<{ ok: boolean }>(`/progress/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  create: (body: Partial<ProgressRow>) =>
    request<{ id: string; ok: boolean }>('/progress', { method: 'POST', body: JSON.stringify(body) }),
};

// ─── Actions ──────────────────────────────────────────────────────────────────
export interface ActionRow {
  id: string; title: string; description: string; discipline: string; owner: string;
  due_date: string; status: string; priority: string; source: string;
  meeting_id: string | null; closed_at: string | null; created_at: string;
}

export const actionsApi = {
  list: (params?: Record<string, string>) => request<Paginated<ActionRow>>(`/actions?${new URLSearchParams(params)}`),
  create: (body: Partial<ActionRow>) => request<{ id: string; ok: boolean }>('/actions', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: Partial<ActionRow>) => request<{ ok: boolean }>(`/actions/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (id: string) => request<{ ok: boolean }>(`/actions/${id}`, { method: 'DELETE' }),
};

// ─── Risks ────────────────────────────────────────────────────────────────────
export interface RiskRow {
  id: string; title: string; description: string; discipline: string; category: string;
  probability: number; impact: number; risk_score: number; risk_level: string;
  mitigation: string; owner: string; status: string; created_at: string; review_date: string;
}

export const risksApi = {
  list: (params?: Record<string, string>) => request<Paginated<RiskRow>>(`/risks?${new URLSearchParams(params)}`),
  create: (body: Partial<RiskRow>) => request<{ id: string; ok: boolean }>('/risks', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: Partial<RiskRow>) => request<{ ok: boolean }>(`/risks/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (id: string) => request<{ ok: boolean }>(`/risks/${id}`, { method: 'DELETE' }),
};

// ─── Quality ──────────────────────────────────────────────────────────────────
export interface QualityRow {
  id: string; type: string; title: string; description: string; discipline: string;
  location: string; raised_by: string; assigned_to: string; due_date: string;
  status: string; severity: string; created_at: string; closed_at: string | null;
}

export const qualityApi = {
  list: (params?: Record<string, string>) => request<Paginated<QualityRow>>(`/quality?${new URLSearchParams(params)}`),
  create: (body: Partial<QualityRow>) => request<{ id: string; ok: boolean }>('/quality', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: Partial<QualityRow>) => request<{ ok: boolean }>(`/quality/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
};

// ─── Meetings ─────────────────────────────────────────────────────────────────
export interface MeetingRow {
  id: string; title: string; date: string; location: string;
  attendees: string[]; agenda: string[]; minutes: string;
  actionItemIds: string[]; created_by: string; created_at: string;
}

export const meetingsApi = {
  list: (params?: Record<string, string>) => request<Paginated<MeetingRow>>(`/meetings?${new URLSearchParams(params)}`),
  get: (id: string) => request<MeetingRow>(`/meetings/${id}`),
  create: (body: Partial<MeetingRow>) => request<{ id: string; ok: boolean }>('/meetings', { method: 'POST', body: JSON.stringify(body) }),
};

// ─── Documents ────────────────────────────────────────────────────────────────
export interface DocumentRow {
  id: string; name: string; discipline: string; type: string; version: string;
  uploaded_by: string; uploaded_at: string; size: string; tags: string[];
}

export const documentsApi = {
  list: (params?: Record<string, string>) => request<Paginated<DocumentRow> & { data: DocumentRow[] }>(`/documents?${new URLSearchParams(params)}`),
  create: (body: Partial<DocumentRow>) => request<{ id: string; ok: boolean }>('/documents', { method: 'POST', body: JSON.stringify(body) }),
};

// ─── Templates ────────────────────────────────────────────────────────────────
export interface TemplateRow {
  id: string; name: string; category: string; discipline: string; version: string;
  content: string; last_updated_by: string; last_updated_at: string;
}

export const templatesApi = {
  list: () => request<TemplateRow[]>('/templates'),
  create: (body: Partial<TemplateRow>) => request<{ id: string; ok: boolean }>('/templates', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: Partial<TemplateRow>) => request<{ ok: boolean }>(`/templates/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
};

// ─── Export ───────────────────────────────────────────────────────────────────
export const exportApi = {
  powerBI: () => window.open('/api/export/powerbi', '_blank'),
  report: (period: string) => window.open(`/api/export/report?period=${encodeURIComponent(period)}`, '_blank'),
  csv: (source: string) => window.open(`/api/export/csv?source=${source}`, '_blank'),
};
