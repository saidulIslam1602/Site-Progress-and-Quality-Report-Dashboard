import { useState } from 'react';
import { Plus, X, Edit2, Check } from 'lucide-react';
import { useAppStore } from '../store';
import PageHeader from '../components/PageHeader';
import type { ProcessTemplate, Discipline } from '../types';

const categories: ProcessTemplate['category'][] = ['Report Template', 'Checklist', 'SOP', 'Form'];
const disciplines: (Discipline | 'All')[] = ['All', 'Civil', 'Structural', 'Mechanical', 'Electrical', 'Instrumentation', 'Piping', 'HSE', 'QA/QC'];

const categoryColor: Record<string, string> = {
  'Report Template': 'bg-blue-50 text-blue-700',
  Checklist: 'bg-green-50 text-green-700',
  SOP: 'bg-purple-50 text-purple-700',
  Form: 'bg-orange-50 text-orange-700',
};

export default function TemplateLibrary() {
  const { templates, addTemplate, updateTemplate } = useAppStore();
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [selected, setSelected] = useState<ProcessTemplate | null>(templates[0] ?? null);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '', category: 'Report Template' as ProcessTemplate['category'],
    discipline: 'All' as Discipline | 'All', version: 'v1.0', content: '',
  });

  const filtered = templates.filter((t) => filterCategory === 'All' || t.category === filterCategory);

  const startEdit = (t: ProcessTemplate) => {
    setSelected(t);
    setEditContent(t.content);
    setEditing(true);
  };

  const saveEdit = () => {
    if (!selected) return;
    updateTemplate(selected.id, { content: editContent, lastUpdatedAt: new Date().toISOString().slice(0, 10) });
    setSelected({ ...selected, content: editContent });
    setEditing(false);
  };

  const handleAdd = () => {
    if (!form.name) return;
    const newT: ProcessTemplate = {
      id: `t${Date.now()}`,
      ...form,
      lastUpdatedBy: 'Project Coordinator',
      lastUpdatedAt: new Date().toISOString().slice(0, 10),
    };
    addTemplate(newT);
    setShowForm(false);
    setForm({ name: '', category: 'Report Template', discipline: 'All', version: 'v1.0', content: '' });
  };

  return (
    <div>
      <PageHeader
        title="Template Library"
        subtitle="Report templates, checklists, SOPs, and forms"
        actions={
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700">
            <Plus size={14} /> New Template
          </button>
        }
      />

      {/* Category filters */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {['All', ...categories].map((c) => (
          <button
            key={c}
            onClick={() => setFilterCategory(c)}
            className={`px-3 py-1.5 rounded text-sm font-medium border transition-colors ${filterCategory === c ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Template list */}
        <div className="space-y-2">
          {filtered.map((t) => (
            <button
              key={t.id}
              onClick={() => { setSelected(t); setEditing(false); }}
              className={`w-full text-left p-3 rounded-lg border transition-colors ${selected?.id === t.id ? 'border-blue-300 bg-blue-50' : 'border-gray-200 bg-white hover:bg-gray-50'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-gray-800 leading-snug">{t.name}</p>
                <span className={`text-xs px-1.5 py-0.5 rounded font-medium flex-shrink-0 ${categoryColor[t.category]}`}>{t.category.replace(' Template', '').replace(' ', ' ')}</span>
              </div>
              <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                <span>{t.discipline}</span>
                <span>·</span>
                <span className="font-mono">{t.version}</span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">Updated: {t.lastUpdatedAt}</p>
            </button>
          ))}
        </div>

        {/* Content viewer / editor */}
        <div className="lg:col-span-2">
          {selected ? (
            <div className="bg-white rounded-lg border border-gray-200 h-full flex flex-col">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <div>
                  <p className="text-sm font-semibold text-gray-800">{selected.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{selected.category} · {selected.discipline} · {selected.version} · Updated by {selected.lastUpdatedBy}</p>
                </div>
                <div className="flex gap-2">
                  {editing ? (
                    <button onClick={saveEdit} className="flex items-center gap-1 px-2.5 py-1.5 bg-green-600 text-white text-xs rounded hover:bg-green-700">
                      <Check size={12} /> Save
                    </button>
                  ) : (
                    <button onClick={() => startEdit(selected)} className="flex items-center gap-1 px-2.5 py-1.5 border border-gray-200 text-gray-600 text-xs rounded hover:bg-gray-50">
                      <Edit2 size={12} /> Edit
                    </button>
                  )}
                  {editing && (
                    <button onClick={() => setEditing(false)} className="px-2.5 py-1.5 border border-gray-200 text-gray-500 text-xs rounded hover:bg-gray-50">
                      Cancel
                    </button>
                  )}
                </div>
              </div>
              <div className="flex-1 p-4">
                {editing ? (
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full h-full min-h-[400px] text-xs font-mono border border-gray-200 rounded p-3 resize-none focus:outline-none focus:border-blue-400"
                  />
                ) : (
                  <pre className="text-xs text-gray-700 font-mono whitespace-pre-wrap leading-relaxed">{selected.content}</pre>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 flex items-center justify-center h-48">
              <p className="text-sm text-gray-400">Select a template to view</p>
            </div>
          )}
        </div>
      </div>

      {/* New Template Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold">New Template</h2>
              <button onClick={() => setShowForm(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600">Template Name *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" placeholder="e.g. Monthly HSE Report Template" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600">Category</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ProcessTemplate['category'] })} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm bg-white">
                    {categories.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Discipline</label>
                  <select value={form.discipline} onChange={(e) => setForm({ ...form, discipline: e.target.value as Discipline | 'All' })} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm bg-white">
                    {disciplines.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Version</label>
                  <input value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">Content</label>
                <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={8} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm font-mono" placeholder="# Template content here..." />
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={handleAdd} className="flex-1 bg-blue-600 text-white py-2 rounded text-sm font-medium hover:bg-blue-700">Create Template</button>
                <button onClick={() => setShowForm(false)} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded text-sm hover:bg-gray-50">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
