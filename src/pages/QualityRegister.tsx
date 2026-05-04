import { useState } from 'react';
import { Plus, Download, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAppStore } from '../store';
import StatusBadge from '../components/StatusBadge';
import PageHeader from '../components/PageHeader';
import * as XLSX from 'xlsx';
import type { QualityItem, Discipline, Status } from '../types';

const schema = z.object({
  type: z.string(),
  title: z.string().min(3),
  description: z.string(),
  discipline: z.string(),
  location: z.string().min(1),
  raisedBy: z.string().min(1),
  assignedTo: z.string().min(1),
  dueDate: z.string().min(1),
  severity: z.string(),
});

type FormData = z.infer<typeof schema>;

const disciplines: Discipline[] = ['Civil', 'Structural', 'Mechanical', 'Electrical', 'Instrumentation', 'Piping', 'HSE', 'QA/QC'];
const types: QualityItem['type'][] = ['NCR', 'Punch', 'Inspection', 'Observation'];
const severities: QualityItem['severity'][] = ['Minor', 'Major', 'Critical'];
const statuses: Status[] = ['Open', 'In Progress', 'Closed', 'On Hold'];

export default function QualityRegister() {
  const { quality, addQuality, updateQuality } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [filterType, setFilterType] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  const { register, handleSubmit, reset } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = (data: FormData) => {
    addQuality({
      id: `q${Date.now()}`,
      ...data,
      discipline: data.discipline as Discipline,
      type: data.type as QualityItem['type'],
      severity: data.severity as QualityItem['severity'],
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 10),
    });
    reset();
    setShowForm(false);
  };

  const filtered = quality.filter((q) => {
    if (filterType !== 'All' && q.type !== filterType) return false;
    if (filterStatus !== 'All' && q.status !== filterStatus) return false;
    return true;
  });

  const exportXLSX = () => {
    const ws = XLSX.utils.json_to_sheet(filtered);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Quality');
    XLSX.writeFile(wb, 'quality_register.xlsx');
  };

  const typeCounts = types.map((t) => ({
    type: t,
    open: quality.filter((q) => q.type === t && q.status !== 'Closed').length,
    total: quality.filter((q) => q.type === t).length,
  }));

  return (
    <div>
      <PageHeader
        title="Quality Register"
        subtitle="NCRs · Punch List · Inspections · Observations"
        actions={
          <>
            <button onClick={exportXLSX} className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 text-gray-600 text-sm rounded hover:bg-gray-50">
              <Download size={14} /> Export
            </button>
            <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700">
              <Plus size={14} /> New Item
            </button>
          </>
        }
      />

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {typeCounts.map(({ type, open, total }) => (
          <div key={type} className="bg-white rounded-lg border border-gray-200 p-3">
            <p className="text-xs text-gray-500 font-medium">{type}</p>
            <p className="text-xl font-bold text-gray-900">{open} <span className="text-sm font-normal text-gray-400">open</span></p>
            <p className="text-xs text-gray-400">{total} total</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="text-sm border border-gray-200 rounded px-3 py-1.5 bg-white">
          <option value="All">All Types</option>
          {types.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="text-sm border border-gray-200 rounded px-3 py-1.5 bg-white">
          <option value="All">All Statuses</option>
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
        <span className="ml-auto text-sm text-gray-400 self-center">{filtered.length} items</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">ID</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Type</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Title</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Discipline</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Location</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Severity</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Assigned To</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Due</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((q) => (
                <tr key={q.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5 text-xs text-gray-400 font-mono">{q.id.toUpperCase()}</td>
                  <td className="px-4 py-2.5">
                    <span className={`text-xs font-semibold px-1.5 py-0.5 rounded ${
                      q.type === 'NCR' ? 'bg-red-50 text-red-700' :
                      q.type === 'Punch' ? 'bg-orange-50 text-orange-700' :
                      q.type === 'Inspection' ? 'bg-blue-50 text-blue-700' :
                      'bg-gray-50 text-gray-600'
                    }`}>{q.type}</span>
                  </td>
                  <td className="px-4 py-2.5 font-medium text-gray-800 max-w-[200px] truncate">{q.title}</td>
                  <td className="px-4 py-2.5 text-xs text-gray-600">{q.discipline}</td>
                  <td className="px-4 py-2.5 text-xs text-gray-500">{q.location}</td>
                  <td className="px-4 py-2.5"><StatusBadge value={q.severity} /></td>
                  <td className="px-4 py-2.5 text-xs text-gray-600">{q.assignedTo}</td>
                  <td className="px-4 py-2.5 text-xs text-gray-500">{q.dueDate}</td>
                  <td className="px-4 py-2.5">
                    <select
                      value={q.status}
                      onChange={(e) => updateQuality(q.id, { status: e.target.value as Status, closedAt: e.target.value === 'Closed' ? new Date().toISOString().slice(0, 10) : undefined })}
                      className="text-xs border border-gray-200 rounded px-2 py-1 bg-white"
                    >
                      {statuses.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold">New Quality Item</h2>
              <button onClick={() => setShowForm(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600">Type</label>
                  <select {...register('type')} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm bg-white">
                    {types.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Severity</label>
                  <select {...register('severity')} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm bg-white">
                    {severities.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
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
                  <label className="text-xs font-medium text-gray-600">Location</label>
                  <input {...register('location')} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Raised By</label>
                  <input {...register('raisedBy')} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Assigned To</label>
                  <input {...register('assignedTo')} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Due Date</label>
                  <input {...register('dueDate')} type="date" className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded text-sm font-medium hover:bg-blue-700">Add Item</button>
                <button type="button" onClick={() => { reset(); setShowForm(false); }} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded text-sm hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
