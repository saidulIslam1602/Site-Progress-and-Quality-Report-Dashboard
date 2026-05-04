import { useState } from 'react';
import { Plus, Download, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAppStore } from '../store';
import StatusBadge from '../components/StatusBadge';
import PageHeader from '../components/PageHeader';
import * as XLSX from 'xlsx';
import type { ActionItem, Discipline, Status, Priority } from '../types';

const schema = z.object({
  title: z.string().min(3, 'Required'),
  description: z.string().min(1, 'Required'),
  discipline: z.string().min(1),
  owner: z.string().min(1, 'Required'),
  dueDate: z.string().min(1, 'Required'),
  status: z.string().min(1),
  priority: z.string().min(1),
  source: z.string().min(1),
});

type FormData = z.infer<typeof schema>;

const disciplines: Discipline[] = ['Civil', 'Structural', 'Mechanical', 'Electrical', 'Instrumentation', 'Piping', 'HSE', 'QA/QC'];
const statuses: Status[] = ['Open', 'In Progress', 'Closed', 'On Hold'];
const priorities: Priority[] = ['Low', 'Medium', 'High', 'Critical'];

export default function ActionItems() {
  const { actions, addAction, updateAction, deleteAction } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = (data: FormData) => {
    const newItem: ActionItem = {
      id: `a${Date.now()}`,
      ...data,
      discipline: data.discipline as Discipline,
      status: data.status as Status,
      priority: data.priority as Priority,
      source: data.source as ActionItem['source'],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    addAction(newItem);
    reset();
    setShowForm(false);
  };

  const filtered = actions.filter((a) => {
    if (filterStatus !== 'All' && a.status !== filterStatus) return false;
    if (filterPriority !== 'All' && a.priority !== filterPriority) return false;
    return true;
  });

  const exportXLSX = () => {
    const ws = XLSX.utils.json_to_sheet(filtered);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Actions');
    XLSX.writeFile(wb, 'action_items.xlsx');
  };

  return (
    <div>
      <PageHeader
        title="Action Items Register"
        subtitle={`${actions.filter((a) => a.status !== 'Closed').length} open · ${actions.filter((a) => a.priority === 'Critical' && a.status !== 'Closed').length} critical`}
        actions={
          <>
            <button onClick={exportXLSX} className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 text-gray-600 text-sm rounded hover:bg-gray-50">
              <Download size={14} /> Export
            </button>
            <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700">
              <Plus size={14} /> New Action
            </button>
          </>
        }
      />

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="text-sm border border-gray-200 rounded px-3 py-1.5 bg-white"
        >
          <option value="All">All Statuses</option>
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="text-sm border border-gray-200 rounded px-3 py-1.5 bg-white"
        >
          <option value="All">All Priorities</option>
          {priorities.map((p) => <option key={p}>{p}</option>)}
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
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Title</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Discipline</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Owner</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Due</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Priority</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500">Status</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((a) => {
                const overdue = a.status !== 'Closed' && new Date(a.dueDate) < new Date('2026-05-04');
                return (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 text-xs text-gray-400 font-mono">{a.id.toUpperCase()}</td>
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-gray-800">{a.title}</div>
                      <div className="text-xs text-gray-400 mt-0.5">{a.source}</div>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-gray-600">{a.discipline}</td>
                    <td className="px-4 py-2.5 text-xs text-gray-600">{a.owner}</td>
                    <td className={`px-4 py-2.5 text-xs font-medium ${overdue ? 'text-red-600' : 'text-gray-600'}`}>
                      {a.dueDate}
                      {overdue && <span className="ml-1 text-red-500">!</span>}
                    </td>
                    <td className="px-4 py-2.5"><StatusBadge value={a.priority} /></td>
                    <td className="px-4 py-2.5">
                      <select
                        value={a.status}
                        onChange={(e) =>
                          updateAction(a.id, {
                            status: e.target.value as Status,
                            closedAt: e.target.value === 'Closed' ? new Date().toISOString().slice(0, 10) : undefined,
                          })
                        }
                        className="text-xs border border-gray-200 rounded px-2 py-1 bg-white"
                      >
                        {statuses.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-2.5">
                      <button
                        onClick={() => deleteAction(a.id)}
                        className="text-gray-300 hover:text-red-500"
                      >
                        <X size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Action Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-gray-900">New Action Item</h2>
              <button onClick={() => setShowForm(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600">Title *</label>
                <input {...register('title')} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" placeholder="Action title" />
                {errors.title && <p className="text-xs text-red-500 mt-0.5">{errors.title.message}</p>}
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">Description *</label>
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
                  <label className="text-xs font-medium text-gray-600">Owner *</label>
                  <input {...register('owner')} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" placeholder="Assignee name" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Due Date *</label>
                  <input {...register('dueDate')} type="date" className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Priority</label>
                  <select {...register('priority')} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm bg-white">
                    {priorities.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Status</label>
                  <select {...register('status')} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm bg-white">
                    {statuses.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Source</label>
                  <select {...register('source')} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm bg-white">
                    {['Meeting', 'Inspection', 'Report', 'Manual'].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded text-sm font-medium hover:bg-blue-700">
                  Add Action
                </button>
                <button type="button" onClick={() => { reset(); setShowForm(false); }} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded text-sm hover:bg-gray-50">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
