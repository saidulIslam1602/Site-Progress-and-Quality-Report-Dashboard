import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, AlertTriangle, CheckSquare, ClipboardList, Globe, Loader2 } from 'lucide-react';
import { statsApi, type DashboardStats } from '../lib/api';
import PageHeader from '../components/PageHeader';

const KPI = ({ icon: Icon, label, value, sub, color }: { icon: React.ElementType; label: string; value: string | number; sub: string; color: string }) => (
  <div className="bg-white rounded-lg border border-gray-200 p-4 flex items-start gap-3">
    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
      <Icon size={18} className="text-white" />
    </div>
    <div className="min-w-0">
      <p className="text-xs text-gray-500 font-medium">{label}</p>
      <p className="text-2xl font-bold text-gray-900 leading-none mt-0.5">{value}</p>
      <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
    </div>
  </div>
);

function Skeleton({ className }: { className: string }) {
  return <div className={`bg-gray-100 animate-pulse rounded ${className}`} />;
}

export default function Dashboard() {
  const { data, isLoading, error } = useQuery<DashboardStats>({
    queryKey: ['stats'],
    queryFn: statsApi.getDashboard,
  });

  const { data: projectData } = useQuery({
    queryKey: ['projects'],
    queryFn: statsApi.getProjects,
  });

  if (error) return (
    <div className="p-6 bg-red-50 rounded-lg border border-red-200 text-red-700 text-sm">
      Failed to load dashboard: {(error as Error).message}. Make sure the backend is running on port 3001.
    </div>
  );

  if (isLoading || !data) return (
    <div>
      <PageHeader title="Project Dashboard" subtitle="Loading live data from database..." />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
      <div className="flex items-center gap-2 mt-4 text-sm text-gray-400">
        <Loader2 size={14} className="animate-spin" /> Fetching from SQLite database...
      </div>
    </div>
  );

  const { overallProgress, actionSummary, riskSummary, qualitySummary, disciplineProgress, weeklyTrend, riskMatrix, recentActions, projectCount } = data;

  // Build heatmap cells
  const heatCells = riskMatrix || [];

  return (
    <div>
      <PageHeader
        title="Project Dashboard"
        subtitle={`Live data · ${projectCount} projects loaded · ${disciplineProgress.length} disciplines`}
      />

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPI icon={TrendingUp}   label="Overall Progress" value={`${overallProgress.actual}%`} sub={`Plan: ${overallProgress.planned}% · Var: ${overallProgress.actual - overallProgress.planned}%`} color="bg-blue-600" />
        <KPI icon={CheckSquare}  label="Open Actions"     value={actionSummary.open}           sub={`${actionSummary.critical} critical · ${actionSummary.overdue} overdue`}                        color="bg-amber-500" />
        <KPI icon={AlertTriangle} label="Active Risks"    value={riskSummary.active}           sub={`${riskSummary.extreme} extreme · ${riskSummary.high} high`}                                    color="bg-red-500" />
        <KPI icon={ClipboardList} label="Open NCRs"       value={qualitySummary.openNcrs}      sub={`${qualitySummary.openItems} total quality items open`}                                         color="bg-orange-500" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm font-semibold text-gray-800 mb-3">Progress Trend (Planned vs Actual)</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={weeklyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="week" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => `${v}%`} />
              <Legend />
              <Line type="monotone" dataKey="planned" stroke="#9ca3af" strokeDasharray="5 5" name="Planned" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="actual"  stroke="#2563eb" name="Actual" dot={{ r: 4 }} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm font-semibold text-gray-800 mb-3">Discipline Progress</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={disciplineProgress} barSize={14}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="discipline" tick={{ fontSize: 10 }} />
              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => `${v}%`} />
              <Legend />
              <Bar dataKey="planned" fill="#d1d5db" name="Planned %" />
              <Bar dataKey="actual"  fill="#2563eb" name="Actual %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Risk level bars */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm font-semibold text-gray-800 mb-3">Risk Distribution</p>
          <div className="space-y-2">
            {(['Extreme', 'High', 'Medium', 'Low'] as const).map((lvl) => {
              const count = (riskSummary as Record<string, number>)[lvl.toLowerCase()] ?? heatCells.filter((c) => c.risk_level === lvl).reduce((s, c) => s + c.count, 0);
              const colors = { Extreme: 'bg-red-500', High: 'bg-orange-400', Medium: 'bg-yellow-400', Low: 'bg-green-400' };
              return (
                <div key={lvl}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className={`font-medium ${lvl === 'Extreme' ? 'text-red-700' : lvl === 'High' ? 'text-orange-700' : lvl === 'Medium' ? 'text-yellow-700' : 'text-green-700'}`}>{lvl}</span>
                    <span className="text-gray-400">{count ?? 0}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${colors[lvl]}`} style={{ width: `${riskSummary.active ? ((count ?? 0) / riskSummary.active) * 100 : 0}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent critical actions */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm font-semibold text-gray-800 mb-3">Open Actions — Priority Order</p>
          <div className="space-y-1.5">
            {recentActions.map((a) => {
              const overdue = a.status !== 'Closed' && a.due_date < '2026-05-04';
              const pColors: Record<string, string> = { Critical: 'bg-red-100 text-red-700', High: 'bg-orange-100 text-orange-700', Medium: 'bg-yellow-100 text-yellow-700', Low: 'bg-gray-100 text-gray-600' };
              return (
                <div key={a.id} className="flex items-center gap-3 text-xs py-1 border-b border-gray-50">
                  <span className={`px-1.5 py-0.5 rounded font-medium flex-shrink-0 ${pColors[a.priority] || 'bg-gray-100 text-gray-600'}`}>{a.priority}</span>
                  <span className="flex-1 text-gray-700 truncate">{a.title}</span>
                  <span className="text-gray-400 flex-shrink-0">{a.owner}</span>
                  <span className={`flex-shrink-0 font-medium ${overdue ? 'text-red-500' : 'text-gray-400'}`}>{a.due_date}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Project list from real WB data */}
      {projectData && projectData.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
            <Globe size={14} className="text-blue-600" />
            <p className="text-sm font-semibold text-gray-800">World Bank Infrastructure Projects — Real Dataset</p>
            <span className="ml-auto text-xs text-gray-400">{projectData.length} projects</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Project', 'Country', 'Sector', 'Budget (USD)', 'Activities', 'Planned %', 'Actual %'].map((h) => (
                    <th key={h} className="text-left px-3 py-2 font-semibold text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {projectData.slice(0, 15).map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-3 py-2 font-medium text-gray-800 max-w-[220px] truncate">{p.name}</td>
                    <td className="px-3 py-2 text-gray-500">{p.country}</td>
                    <td className="px-3 py-2 text-gray-500">{p.sector}</td>
                    <td className="px-3 py-2 text-gray-500">${(p.amount / 1_000_000).toFixed(0)}M</td>
                    <td className="px-3 py-2 text-center text-gray-500">{p.activity_count}</td>
                    <td className="px-3 py-2 text-center text-gray-500">{p.planned ?? '—'}%</td>
                    <td className="px-3 py-2 text-center">
                      <span className={`font-semibold ${(p.actual ?? 0) >= (p.planned ?? 0) ? 'text-green-600' : 'text-red-500'}`}>{p.actual ?? '—'}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
