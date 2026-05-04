import { useState } from 'react';
import { Plus, Download, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAppStore } from '../store';
import StatusBadge from '../components/StatusBadge';
import PageHeader from '../components/PageHeader';
import * as XLSX from 'xlsx';
import type { RiskItem, Discipline } from '../types';

const riskLevelColor: Record<string, string> = {
  Extreme: 'bg-red-500',
  High: 'bg-orange-400',
  Medium: 'bg-yellow-400',
  Low: 'bg-green-400',
};

const matrixScores = [1, 2, 3, 4, 5];

function getRiskLevel(score: number): RiskItem['riskLevel'] {
  if (score >= 15) return 'Extreme';
  if (score >= 9) return 'High';
  if (score >= 4) return 'Medium';
  return 'Low';
}

const schema = z.object({
  title: z.string().min(3),
  description: z.string().min(1),
  discipline: z.string(),
  category: z.string(),
  probability: z.string(),
  impact: z.string(),
  mitigation: z.string().min(1),
  owner: z.string().min(1),
  reviewDate: z.string().min(1),
});

type FormData = z.infer<typeof schema>;

const disciplines: Discipline[] = ['Civil', 'Structural', 'Mechanical', 'Electrical', 'Instrumentation', 'Piping', 'HSE', 'QA/QC'];

export default function RiskRegister() {
  const { risks, addRisk, updateRisk, deleteRisk } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [filterLevel, setFilterLevel] = useState('All');

  const { register, handleSubmit, reset } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = (data: FormData) => {
    const prob = Number(data.probability) as RiskItem['probability'];
    const imp = Number(data.impact) as RiskItem['impact'];
    const score = prob * imp;
    const newRisk: RiskItem = {
      id: `r${Date.now()}`,
      title: data.title,
      description: data.description,
      discipline: data.discipline as Discipline,
      category: data.category as RiskItem['category'],
      probability: prob,
      impact: imp,
      riskScore: score,
      riskLevel: getRiskLevel(score),
      mitigation: data.mitigation,
      owner: data.owner,
      reviewDate: data.reviewDate,
      status: 'Active',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    addRisk(newRisk);
    reset();
    setShowForm(false);
  };

  const filtered = risks.filter((r) => filterLevel === 'All' || r.riskLevel === filterLevel);

  const exportXLSX = () => {
    const ws = XLSX.utils.json_to_sheet(filtered);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Risks');
    XLSX.writeFile(wb, 'risk_register.xlsx');
  };

  // Build 5x5 heatmap
  const heatmap = matrixScores.map((p) =>
    matrixScores.map((i) => {
      const score = p * i;
      const count = risks.filter((r) => r.probability === p && r.impact === i && r.status === 'Active').length;
      return { p, i, score, count, level: getRiskLevel(score) };
    })
  );

  return (
    <div>
      <PageHeader
        title="Risk Register"
        subtitle={`${risks.filter((r) => r.status === 'Active').length} active risks · ${risks.filter((r) => r.riskLevel === 'Extreme').length} extreme`}
        actions={
          <>
            <button onClick={exportXLSX} className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 text-gray-600 text-sm rounded hover:bg-gray-50">
              <Download size={14} /> Export
            </button>
            <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700">
              <Plus size={14} /> Add Risk
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Risk Matrix */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm font-semibold text-gray-700 mb-3">Probability × Impact Matrix</p>
          <div className="relative">
            <div className="text-center text-xs text-gray-400 mb-1">Impact →</div>
            <div className="flex">
              <div className="flex flex-col justify-between mr-1.5 text-right">
                <span className="text-xs text-gray-400 writing-vertical" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', whiteSpace: 'nowrap' }}>
                  Probability ↑
                </span>
              </div>
              <div>
                <div className="flex gap-1 mb-1">
                  {['', '1', '2', '3', '4', '5'].map((h, i) => (
                    <div key={i} className="w-9 h-5 flex items-center justify-center text-xs text-gray-400 font-medium">{h}</div>
                  ))}
                </div>
                {[...heatmap].reverse().map((row, ri) => {
                  const p = 5 - ri;
                  return (
                    <div key={p} className="flex gap-1 mb-1 items-center">
                      <div className="w-9 h-9 flex items-center justify-center text-xs text-gray-400 font-medium">{p}</div>
                      {row.map(({ i, count, level }) => {
                        const bg = { Extreme: 'bg-red-400', High: 'bg-orange-300', Medium: 'bg-yellow-300', Low: 'bg-green-300' }[level];
                        return (
                          <div key={i} className={`w-9 h-9 rounded flex items-center justify-center text-xs font-bold ${bg} ${count > 0 ? 'ring-2 ring-offset-1 ring-gray-700' : ''}`}>
                            {count > 0 ? count : ''}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {[['bg-red-400', 'Extreme'], ['bg-orange-300', 'High'], ['bg-yellow-300', 'Medium'], ['bg-green-300', 'Low']].map(([bg, label]) => (
              <div key={label} className="flex items-center gap-1.5 text-xs text-gray-600">
                <div className={`w-3 h-3 rounded ${bg}`} />
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-gray-700">Risk Summary</p>
            <select value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)} className="text-xs border border-gray-200 rounded px-2 py-1 bg-white">
              <option value="All">All Levels</option>
              {['Extreme', 'High', 'Medium', 'Low'].map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            {filtered.map((r) => (
              <div key={r.id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${riskLevelColor[r.riskLevel]}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-gray-800">{r.title}</span>
                    <StatusBadge value={r.riskLevel} />
                    <span className="text-xs text-gray-400">Score: {r.riskScore}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">{r.mitigation}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                    <span>{r.discipline}</span>
                    <span>{r.owner}</span>
                    <span>Review: {r.reviewDate}</span>
                    <select
                      value={r.status}
                      onChange={(e) => updateRisk(r.id, { status: e.target.value as RiskItem['status'] })}
                      className="border border-gray-200 rounded px-1.5 py-0.5 text-xs bg-white"
                    >
                      {['Active', 'Mitigated', 'Closed', 'Accepted'].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <button onClick={() => deleteRisk(r.id)} className="text-gray-300 hover:text-red-500 flex-shrink-0">
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Risk Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold">New Risk</h2>
              <button onClick={() => setShowForm(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600">Title *</label>
                <input {...register('title')} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">Description</label>
                <textarea {...register('description')} rows={2} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600">Discipline</label>
                  <select {...register('discipline')} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm bg-white">
                    {disciplines.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Category</label>
                  <select {...register('category')} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm bg-white">
                    {['Technical', 'Schedule', 'Cost', 'HSE', 'Contractual', 'Environmental'].map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Probability (1–5)</label>
                  <input {...register('probability')} type="number" min={1} max={5} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" defaultValue={3} />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Impact (1–5)</label>
                  <input {...register('impact')} type="number" min={1} max={5} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" defaultValue={3} />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Owner</label>
                  <input {...register('owner')} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Review Date</label>
                  <input {...register('reviewDate')} type="date" className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">Mitigation Plan</label>
                <textarea {...register('mitigation')} rows={2} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded text-sm font-medium hover:bg-blue-700">Add Risk</button>
                <button type="button" onClick={() => { reset(); setShowForm(false); }} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded text-sm hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
