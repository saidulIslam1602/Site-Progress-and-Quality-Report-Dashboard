import { useState, useRef } from 'react';
import { Upload, Download, Database } from 'lucide-react';
import { useAppStore } from '../store';
import PageHeader from '../components/PageHeader';
import * as XLSX from 'xlsx';
import { exportTableXLSX } from '../utils/excelExport';

type DataSource = 'progress' | 'actions' | 'risks' | 'quality';

export default function DatasetBuilder() {
  const { progress, actions, risks, quality } = useAppStore();
  const [source, setSource] = useState<DataSource>('progress');
  const [filterDiscipline, setFilterDiscipline] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [importPreview, setImportPreview] = useState<Record<string, unknown>[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const disciplines = ['All', 'Civil', 'Structural', 'Mechanical', 'Electrical', 'Instrumentation', 'Piping', 'HSE', 'QA/QC'];

  const allData: Record<DataSource, Record<string, unknown>[]> = {
    progress: progress as unknown as Record<string, unknown>[],
    actions: actions as unknown as Record<string, unknown>[],
    risks: risks as unknown as Record<string, unknown>[],
    quality: quality as unknown as Record<string, unknown>[],
  };

  const filtered = allData[source].filter((row) => {
    if (filterDiscipline !== 'All' && row.discipline !== filterDiscipline) return false;
    if (filterStatus !== 'All' && row.status !== filterStatus) return false;
    return true;
  });

  const exportXLSX = () => {
    exportTableXLSX(
      filtered,
      source,
      `dataset_${source}_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  };

  const exportCSV = () => {
    const ws = XLSX.utils.json_to_sheet(filtered);
    const csv = XLSX.utils.sheet_to_csv(ws);
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `dataset_${source}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target?.result;
      const wb = XLSX.read(data, { type: 'binary' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);
      setImportPreview(rows.slice(0, 10));

      // Basic validation
      const errors: string[] = [];
      const requiredFields: Record<DataSource, string[]> = {
        progress: ['discipline', 'activity', 'plannedPct', 'actualPct'],
        actions: ['title', 'owner', 'dueDate', 'status'],
        risks: ['title', 'probability', 'impact'],
        quality: ['type', 'title', 'discipline'],
      };
      const required = requiredFields[source];
      rows.forEach((row, i) => {
        required.forEach((field) => {
          if (row[field] === undefined || row[field] === '') {
            errors.push(`Row ${i + 2}: Missing field "${field}"`);
          }
        });
        if (source === 'progress') {
          const pct = Number(row.actualPct);
          if (!isNaN(pct) && (pct < 0 || pct > 100)) {
            errors.push(`Row ${i + 2}: actualPct must be 0–100`);
          }
        }
        if (source === 'risks') {
          const p = Number(row.probability);
          const im = Number(row.impact);
          if (!isNaN(p) && (p < 1 || p > 5)) errors.push(`Row ${i + 2}: probability must be 1–5`);
          if (!isNaN(im) && (im < 1 || im > 5)) errors.push(`Row ${i + 2}: impact must be 1–5`);
        }
      });
      setValidationErrors(errors);
    };
    reader.readAsBinaryString(file);
  };

  const columns = filtered.length > 0 ? Object.keys(filtered[0]) : [];

  return (
    <div>
      <PageHeader
        title="Dataset Builder"
        subtitle="Filter, validate, and export structured datasets for reporting"
        actions={
          <div className="flex gap-2">
            <button onClick={() => fileRef.current?.click()} className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 text-gray-600 text-sm rounded hover:bg-gray-50">
              <Upload size={14} /> Import XLSX
            </button>
            <input ref={fileRef} type="file" accept=".xlsx,.csv" className="hidden" onChange={handleFileImport} />
            <button onClick={exportCSV} className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 text-gray-600 text-sm rounded hover:bg-gray-50">
              <Download size={14} /> CSV
            </button>
            <button onClick={exportXLSX} className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white text-sm rounded hover:bg-green-700">
              <Download size={14} /> XLSX
            </button>
          </div>
        }
      />

      {/* Source & Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Data Source</label>
            <div className="flex gap-1">
              {(['progress', 'actions', 'risks', 'quality'] as DataSource[]).map((s) => (
                <button
                  key={s}
                  onClick={() => { setSource(s); setFilterDiscipline('All'); setFilterStatus('All'); setImportPreview([]); setValidationErrors([]); }}
                  className={`px-3 py-1.5 rounded text-sm font-medium capitalize ${source === s ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Discipline</label>
            <select value={filterDiscipline} onChange={(e) => setFilterDiscipline(e.target.value)} className="text-sm border border-gray-200 rounded px-3 py-1.5 bg-white">
              {disciplines.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          {(source === 'actions' || source === 'quality') && (
            <div>
              <label className="text-xs font-medium text-gray-500 block mb-1">Status</label>
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="text-sm border border-gray-200 rounded px-3 py-1.5 bg-white">
                {['All', 'Open', 'In Progress', 'Closed'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          )}
          <div className="ml-auto flex items-center gap-2 text-sm text-gray-500">
            <Database size={14} />
            <span>{filtered.length} records</span>
          </div>
        </div>
      </div>

      {/* Import validation */}
      {importPreview.length > 0 && (
        <div className={`rounded-lg border p-4 mb-4 ${validationErrors.length > 0 ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}`}>
          <p className={`text-sm font-semibold mb-2 ${validationErrors.length > 0 ? 'text-red-700' : 'text-green-700'}`}>
            {validationErrors.length > 0 ? `Import Validation — ${validationErrors.length} errors found` : 'Import Validation — Passed'}
          </p>
          {validationErrors.length > 0 ? (
            <ul className="text-xs text-red-600 space-y-0.5 list-disc ml-4">
              {validationErrors.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          ) : (
            <p className="text-xs text-green-700">{importPreview.length} rows imported and validated successfully.</p>
          )}
        </div>
      )}

      {/* Data Grid */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-4 py-2.5 border-b border-gray-100 flex items-center justify-between">
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">{source} dataset</p>
          <p className="text-xs text-gray-400">{columns.length} columns · {filtered.length} rows</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {columns.map((col) => (
                  <th key={col} className="text-left px-3 py-2 font-semibold text-gray-500 whitespace-nowrap">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((row, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  {columns.map((col) => (
                    <td key={col} className="px-3 py-2 text-gray-700 max-w-[200px] truncate">
                      {String(row[col] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Import Preview */}
      {importPreview.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-semibold text-gray-700 mb-2">Import Preview (first 10 rows)</p>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {Object.keys(importPreview[0]).map((col) => (
                      <th key={col} className="text-left px-3 py-2 font-semibold text-gray-500">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {importPreview.map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      {Object.values(row).map((val, j) => (
                        <td key={j} className="px-3 py-2 text-gray-700 max-w-[150px] truncate">{String(val ?? '')}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
