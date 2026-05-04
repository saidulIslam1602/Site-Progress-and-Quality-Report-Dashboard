import { Download, FileSpreadsheet, BarChart2, ArrowRight, RefreshCw, Table2, FileDown } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { exportApi } from '../lib/api';

const steps = [
  {
    step: '1',
    title: 'Export Power BI Package',
    desc: 'Click "Export Power BI Package" below. This generates a single .xlsx file with 5 sheets: Progress, Action Items, Risks, Quality, and Summary.',
    icon: FileDown,
  },
  {
    step: '2',
    title: 'Open Power BI Desktop',
    desc: 'Launch Power BI Desktop → Home → Get Data → Excel Workbook. Select the exported .xlsx file.',
    icon: BarChart2,
  },
  {
    step: '3',
    title: 'Select All 4 Tables',
    desc: 'In the Navigator panel, check all sheets: Progress, Action Items, Risks, Quality. Click Load (or Transform Data to clean first).',
    icon: Table2,
  },
  {
    step: '4',
    title: 'Build Your Dashboards',
    desc: 'Drag fields onto the canvas. Use Discipline as a slicer, Actual % for bar charts, Risk Level for colour coding, and Status for pie charts.',
    icon: BarChart2,
  },
  {
    step: '5',
    title: 'Refresh Weekly',
    desc: 'Each week: export a fresh package from this page, overwrite the file, then click Refresh All in Power BI. Your dashboards update instantly.',
    icon: RefreshCw,
  },
];

const tableSchemas = [
  {
    name: 'Progress',
    color: 'bg-blue-50 border-blue-200',
    badge: 'bg-blue-100 text-blue-700',
    columns: ['ID', 'Week', 'Discipline', 'Activity', 'Planned %', 'Actual %', 'Variance %', 'Performance Status', 'Updated By', 'Updated Date'],
    powerBIUse: 'Bar chart (Planned vs Actual), slicer by Discipline, conditional formatting on Variance %',
  },
  {
    name: 'Action Items',
    color: 'bg-amber-50 border-amber-200',
    badge: 'bg-amber-100 text-amber-700',
    columns: ['ID', 'Title', 'Discipline', 'Owner', 'Due Date', 'Status', 'Priority', 'Source', 'Is Overdue', 'Days Since Created'],
    powerBIUse: 'Donut chart by Status/Priority, table visual for overdue items, card for open count',
  },
  {
    name: 'Risks',
    color: 'bg-red-50 border-red-200',
    badge: 'bg-red-100 text-red-700',
    columns: ['ID', 'Title', 'Discipline', 'Category', 'Probability (1-5)', 'Impact (1-5)', 'Risk Score', 'Risk Level', 'Risk Rating', 'Owner', 'Status', 'Review Date'],
    powerBIUse: 'Matrix heatmap (Probability × Impact), bar chart by Risk Level, scatter plot Risk Score',
  },
  {
    name: 'Quality',
    color: 'bg-orange-50 border-orange-200',
    badge: 'bg-orange-100 text-orange-700',
    columns: ['ID', 'Type', 'Title', 'Discipline', 'Location', 'Severity', 'Raised By', 'Assigned To', 'Due Date', 'Status', 'Created Date'],
    powerBIUse: 'Column chart NCRs by Discipline, KPI card for open NCRs, timeline for closure rate',
  },
  {
    name: 'Summary',
    color: 'bg-green-50 border-green-200',
    badge: 'bg-green-100 text-green-700',
    columns: ['Metric', 'Value'],
    powerBIUse: 'Card visuals for KPIs — Overall Progress, Open Actions, Active Risks, Open NCRs',
  },
];

const excelUseCases = [
  {
    title: 'Weekly Client Report',
    desc: 'Formatted multi-sheet Excel workbook with Report Summary, Progress Detail, Open Actions, and Active Risks — ready to email.',
    action: 'Export Excel Report',
  },
  {
    title: 'Ad-hoc Analysis',
    desc: 'Export individual module data (Progress, Actions, Risks, Quality) with auto-filter and freeze panes for pivot table analysis.',
    action: 'Export from each module',
  },
  {
    title: 'Data Import',
    desc: 'Fill in the provided column schema in Excel, then import back into this system via the Dataset Builder for bulk updates.',
    action: 'Use Dataset Builder',
  },
];

export default function PowerBIIntegration() {
  const handlePowerBIExport = () => exportApi.powerBI();
  const handleExcelReport = () => exportApi.report('Current Period');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Excel & Power BI Integration"
        subtitle="This system is the data layer. Excel and Power BI are the reporting outputs."
        actions={
          <div className="flex gap-2">
            <button
              onClick={handleExcelReport}
              className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50"
            >
              <FileSpreadsheet size={14} />
              Excel Report
            </button>
            <button
              onClick={handlePowerBIExport}
              className="flex items-center gap-2 px-3 py-1.5 bg-yellow-500 text-white text-sm rounded hover:bg-yellow-600 font-medium"
            >
              <Download size={14} />
              Export Power BI Package
            </button>
          </div>
        }
      />

      {/* Architecture flow */}
      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <p className="text-sm font-semibold text-gray-800 mb-4">How It Works</p>
        <div className="flex items-center gap-2 flex-wrap">
          {[
            { label: 'Data Entry', sub: 'Manual + XLSX import', color: 'bg-blue-50 border-blue-200 text-blue-800' },
            null,
            { label: 'This System', sub: 'Validates & structures data', color: 'bg-slate-100 border-slate-300 text-slate-800' },
            null,
            { label: 'Excel Export', sub: '.xlsx — client reports', color: 'bg-green-50 border-green-200 text-green-800' },
            null,
            { label: 'Power BI', sub: 'Connects to .xlsx file', color: 'bg-yellow-50 border-yellow-300 text-yellow-800' },
            null,
            { label: 'Live Dashboard', sub: 'Refresh weekly', color: 'bg-purple-50 border-purple-200 text-purple-800' },
          ].map((item, i) =>
            item === null ? (
              <ArrowRight key={i} size={16} className="text-gray-300 flex-shrink-0" />
            ) : (
              <div key={i} className={`border rounded-lg px-3 py-2 text-center min-w-[110px] ${item.color}`}>
                <p className="text-xs font-semibold">{item.label}</p>
                <p className="text-xs opacity-70 mt-0.5">{item.sub}</p>
              </div>
            )
          )}
        </div>
      </div>

      {/* Power BI steps */}
      <div>
        <p className="text-sm font-semibold text-gray-800 mb-3">Power BI Setup — Step by Step</p>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
          {steps.map(({ step, title, desc, icon: Icon }) => (
            <div key={step} className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded-full bg-yellow-100 text-yellow-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {step}
                </span>
                <Icon size={14} className="text-gray-400" />
              </div>
              <p className="text-xs font-semibold text-gray-800 mb-1">{title}</p>
              <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Table schemas */}
      <div>
        <p className="text-sm font-semibold text-gray-800 mb-3">
          Power BI Package — Sheet Schemas
          <span className="ml-2 text-xs text-gray-400 font-normal">5 sheets · all auto-filter enabled · freeze panes on row 1</span>
        </p>
        <div className="space-y-3">
          {tableSchemas.map((t) => (
            <div key={t.name} className={`rounded-lg border p-4 ${t.color}`}>
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded ${t.badge}`}>{t.name}</span>
                  <span className="text-xs text-gray-500">{t.columns.length} columns</span>
                </div>
                <p className="text-xs text-gray-500 text-right max-w-xs">{t.powerBIUse}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {t.columns.map((col) => (
                  <span key={col} className="text-xs bg-white border border-gray-200 text-gray-600 rounded px-1.5 py-0.5 font-mono">
                    {col}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Excel use cases */}
      <div>
        <p className="text-sm font-semibold text-gray-800 mb-3">Excel Reporting Use Cases</p>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {excelUseCases.map((uc) => (
            <div key={uc.title} className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileSpreadsheet size={16} className="text-green-600" />
                <p className="text-sm font-semibold text-gray-800">{uc.title}</p>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed mb-3">{uc.desc}</p>
              <span className="text-xs font-medium text-green-700 bg-green-50 border border-green-200 rounded px-2 py-1">
                {uc.action}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Refresh cadence */}
      <div className="bg-slate-50 rounded-lg border border-slate-200 p-4">
        <p className="text-sm font-semibold text-gray-800 mb-2">Recommended Weekly Workflow</p>
        <div className="space-y-1">
          {[
            'Monday: discipline leads update progress % in this system',
            'Tuesday: project coordinator reviews and closes action items',
            'Wednesday: export Power BI Package — overwrite last week\'s file',
            'Wednesday: click "Refresh All" in Power BI Desktop to pull new data',
            'Thursday: export Excel Report and attach to weekly progress email',
            'Friday: review dashboard in Power BI, flag variances for next week',
          ].map((line, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-gray-600">
              <span className="text-gray-300 font-mono flex-shrink-0">{i + 1}.</span>
              <span>{line}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
