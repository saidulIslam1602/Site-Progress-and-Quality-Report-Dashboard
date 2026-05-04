import { useState } from 'react';
import { Upload, Search, X, FolderOpen } from 'lucide-react';
import { useAppStore } from '../store';
import PageHeader from '../components/PageHeader';
import type { ProjectDocument, Discipline } from '../types';

const typeIcon: Record<string, string> = {
  Drawing: '📐',
  Spec: '📋',
  Report: '📊',
  Procedure: '📝',
  Certificate: '🏅',
};

const disciplines: Discipline[] = ['Civil', 'Structural', 'Mechanical', 'Electrical', 'Instrumentation', 'Piping', 'HSE', 'QA/QC'];

export default function DocumentHub() {
  const { documents, addDocument } = useAppStore();
  const [search, setSearch] = useState('');
  const [filterDiscipline, setFilterDiscipline] = useState('All');
  const [filterType, setFilterType] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '', discipline: 'Civil' as Discipline, type: 'Drawing' as ProjectDocument['type'],
    version: 'Rev A', tags: '', uploadedBy: '',
  });

  const filtered = documents.filter((d) => {
    if (filterDiscipline !== 'All' && d.discipline !== filterDiscipline) return false;
    if (filterType !== 'All' && d.type !== filterType) return false;
    if (search && !d.name.toLowerCase().includes(search.toLowerCase()) && !d.tags.some((t) => t.includes(search.toLowerCase()))) return false;
    return true;
  });

  const handleAdd = () => {
    if (!form.name || !form.uploadedBy) return;
    addDocument({
      id: `d${Date.now()}`,
      name: form.name,
      discipline: form.discipline,
      type: form.type,
      version: form.version,
      uploadedBy: form.uploadedBy,
      uploadedAt: new Date().toISOString().slice(0, 10),
      size: '—',
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
    });
    setForm({ name: '', discipline: 'Civil', type: 'Drawing', version: 'Rev A', tags: '', uploadedBy: '' });
    setShowForm(false);
  };

  const types: ProjectDocument['type'][] = ['Drawing', 'Spec', 'Report', 'Procedure', 'Certificate'];

  const disciplineCounts = disciplines.map((d) => ({
    discipline: d,
    count: documents.filter((doc) => doc.discipline === d).length,
  }));

  return (
    <div>
      <PageHeader
        title="Document Hub"
        subtitle="Drawings, specifications, procedures, and certificates"
        actions={
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700">
            <Upload size={14} /> Upload Document
          </button>
        }
      />

      {/* Discipline quick-stats */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {disciplineCounts.map(({ discipline, count }) => (
          <button
            key={discipline}
            onClick={() => setFilterDiscipline(filterDiscipline === discipline ? 'All' : discipline)}
            className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
              filterDiscipline === discipline
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {discipline} ({count})
          </button>
        ))}
      </div>

      {/* Search + filters */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded bg-white"
            placeholder="Search documents, tags..."
          />
        </div>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="text-sm border border-gray-200 rounded px-3 py-1.5 bg-white">
          <option value="All">All Types</option>
          {types.map((t) => <option key={t}>{t}</option>)}
        </select>
        <span className="ml-auto text-sm text-gray-400 self-center">{filtered.length} docs</span>
      </div>

      {/* Document Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {filtered.map((doc) => (
          <div key={doc.id} className="bg-white rounded-lg border border-gray-200 p-4 flex items-start gap-3 hover:border-blue-200 transition-colors">
            <div className="text-2xl flex-shrink-0">{typeIcon[doc.type] ?? '📄'}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{doc.name}</p>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-400">
                    <span className="text-blue-600 font-medium">{doc.discipline}</span>
                    <span>{doc.type}</span>
                    <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-mono">{doc.version}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                {doc.tags.map((tag) => (
                  <span key={tag} className="text-xs bg-gray-50 border border-gray-100 text-gray-500 rounded px-1.5 py-0.5">{tag}</span>
                ))}
              </div>
              <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
                <span>{doc.uploadedBy} · {doc.uploadedAt}</span>
                <span>{doc.size}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <FolderOpen size={40} className="mx-auto mb-2 opacity-40" />
          <p className="text-sm">No documents found matching your filters</p>
        </div>
      )}

      {/* Add Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold">Upload Document</h2>
              <button onClick={() => setShowForm(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600">Document Name *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" placeholder="e.g. Civil Foundation Drawing Rev D" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600">Discipline</label>
                  <select value={form.discipline} onChange={(e) => setForm({ ...form, discipline: e.target.value as Discipline })} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm bg-white">
                    {disciplines.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Type</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as ProjectDocument['type'] })} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm bg-white">
                    {types.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Version</label>
                  <input value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" placeholder="Rev A" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Uploaded By</label>
                  <input value={form.uploadedBy} onChange={(e) => setForm({ ...form, uploadedBy: e.target.value })} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">Tags (comma separated)</label>
                <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" placeholder="foundation, area-a, rev-d" />
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={handleAdd} className="flex-1 bg-blue-600 text-white py-2 rounded text-sm font-medium hover:bg-blue-700">Add Document</button>
                <button onClick={() => setShowForm(false)} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded text-sm hover:bg-gray-50">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
