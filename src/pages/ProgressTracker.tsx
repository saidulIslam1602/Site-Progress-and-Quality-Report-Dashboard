import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { progressApi, exportApi, type ProgressRow } from '../lib/api';
import PageHeader from '../components/PageHeader';

export default function ProgressTracker() {
  const qc = useQueryClient();
  const [editId, setEditId] = useState<string | null>(null);
  const [editVal, setEditVal] = useState<number>(0);

  const { data, isLoading } = useQuery({
    queryKey: ['progress'],
    queryFn: () => progressApi.list({ limit: '500' }),
  });

  const { data: summaryData } = useQuery({
    queryKey: ['progress-summary'],
    queryFn: progressApi.summary,
  });

  const updateMut = useMutation({
    mutationFn: ({ id, val }: { id: string; val: number }) =>
      progressApi.update(id, { actualPct: val }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['progress'] }); qc.invalidateQueries({ queryKey: ['stats'] }); },
  });

  const progress: ProgressRow[] = data?.data ?? [];
  const chartData = summaryData ?? [];

  const startEdit = (id: string, val: number) => { setEditId(id); setEditVal(val); };
  const saveEdit = (id: string) => {
    updateMut.mutate({ id, val: Math.min(100, Math.max(0, editVal)) });
    setEditId(null);
  };

  return (
    <div>
      <PageHeader
        title="Progress Tracker"
        subtitle="Planned vs Actual completion per discipline and activity"
        actions={
          <button
            onClick={() => exportApi.csv('progress')}
            className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white text-sm rounded hover:bg-green-700"
          >
            <Download size={14} /> Export XLSX
          </button>
        }
      />

      {/* Bar chart */}
      {isLoading && <div className="flex items-center gap-2 text-sm text-gray-400 mb-4"><Loader2 size={14} className="animate-spin" /> Loading from database...</div>}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <p className="text-sm font-semibold text-gray-700 mb-3">Discipline Progress Summary</p>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chartData} barSize={20}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="discipline" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => `${v}%`} />
            <Legend />
            <Bar dataKey="planned" fill="#d1d5db" name="Planned %" />
            <Bar dataKey="actual" fill="#2563eb" name="Actual %" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Variance indicators */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {chartData.map((d) => {
          const variance = d.actual - d.planned;
          return (
          <div key={d.discipline} className="bg-white rounded-lg border border-gray-200 p-3">
            <p className="text-xs font-medium text-gray-500">{d.discipline}</p>
            <p className="text-xl font-bold text-gray-900">{d.actual}%</p>
            <div className="flex items-center gap-1 mt-1">
              <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${d.actual}%` }} />
              </div>
              <span className={`text-xs font-medium ${variance >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                {variance >= 0 ? '+' : ''}{variance}%
              </span>
            </div>
          </div>
          );
        })}
      </div>

      {/* Activity table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <p className="text-sm font-semibold text-gray-800">Activity Detail</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Discipline</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Activity</th>
                <th className="text-center px-4 py-2 text-xs font-semibold text-gray-500">Planned %</th>
                <th className="text-center px-4 py-2 text-xs font-semibold text-gray-500">Actual %</th>
                <th className="text-center px-4 py-2 text-xs font-semibold text-gray-500">Variance</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Updated By</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Date</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {progress.map((p) => {
                const variance = p.actual_pct - p.planned_pct;
                return (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5">
                      <span className="inline-block px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium">
                        {p.discipline}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-gray-700">{p.activity}</td>
                    <td className="px-4 py-2.5 text-center text-gray-500">{p.planned_pct}%</td>
                    <td className="px-4 py-2.5 text-center">
                      {editId === p.id ? (
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={editVal}
                          onChange={(e) => setEditVal(Number(e.target.value))}
                          onBlur={() => saveEdit(p.id)}
                          onKeyDown={(e) => e.key === 'Enter' && saveEdit(p.id)}
                          className="w-16 border border-blue-400 rounded px-1 py-0.5 text-center text-sm"
                          autoFocus
                        />
                      ) : (
                        <span
                          onClick={() => startEdit(p.id, p.actual_pct)}
                          className="cursor-pointer hover:underline font-medium text-gray-800"
                        >
                          {p.actual_pct}%
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <span className={`text-xs font-semibold ${variance >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                        {variance >= 0 ? '+' : ''}{variance}%
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-gray-500 text-xs">{p.updated_by}</td>
                    <td className="px-4 py-2.5 text-gray-400 text-xs">{p.updated_at}</td>
                    <td className="px-4 py-2.5">
                      <button
                        onClick={() => startEdit(p.id, p.actual_pct)}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
