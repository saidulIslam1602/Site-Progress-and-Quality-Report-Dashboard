import { useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { statsApi, exportApi } from '../lib/api';
import PageHeader from '../components/PageHeader';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const periods = [
  { label: 'W18 (28 Apr – 4 May 2026)', value: 'W18', type: 'Weekly' as const },
  { label: 'W17 (21–27 Apr 2026)', value: 'W17', type: 'Weekly' as const },
  { label: 'April 2026', value: 'Apr2026', type: 'Monthly' as const },
];

export default function ReportingEngine() {
  const [selectedPeriod, setSelectedPeriod] = useState(periods[0]);
  const { data: stats } = useQuery({ queryKey: ['stats'], queryFn: statsApi.getDashboard });

  const disciplineProgress = stats?.disciplineProgress ?? [];
  const overall = stats?.overallProgress ?? { planned: 0, actual: 0 };
  const actions = stats?.recentActions ?? [];

  const getDisciplineProgress = (d: string) => {
    const found = disciplineProgress.find((dp) => dp.discipline === d);
    return found ? { planned: found.planned, actual: found.actual, variance: found.actual - found.planned } : { planned: 0, actual: 0, variance: 0 };
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const title = `${selectedPeriod.type} Progress Report – ${selectedPeriod.label}`;

    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(title, 14, 20);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100);
    doc.text('Active Construction Site · Site Progress & Quality Reporting System', 14, 28);
    doc.text(`Generated: ${new Date().toLocaleDateString('en-GB')}`, 14, 34);

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0);
    doc.text('1. Executive Summary', 14, 46);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `Overall progress: ${overall.actual}% actual vs ${overall.planned}% planned (variance: ${overall.actual - overall.planned}%).`,
      14, 54
    );
    doc.text(
      `Open action items: ${stats?.actionSummary?.open ?? 0}. Active risks: ${stats?.riskSummary?.active ?? 0}. Open NCRs: ${stats?.qualitySummary?.openNcrs ?? 0}.`,
      14, 61
    );

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('2. Progress by Discipline', 14, 73);

    autoTable(doc, {
      startY: 78,
      head: [['Discipline', 'Planned %', 'Actual %', 'Variance']],
      body: disciplineProgress.map((d) => {
        const { planned, actual, variance } = getDisciplineProgress(d.discipline);
        return [d.discipline, `${planned}%`, `${actual}%`, `${variance >= 0 ? '+' : ''}${variance}%`];
      }),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [30, 64, 175] },
    });

    const y1 = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('3. Open Actions (Critical & High)', 14, y1);

    autoTable(doc, {
      startY: y1 + 5,
      head: [['ID', 'Title', 'Owner', 'Due', 'Priority', 'Status']],
      body: actions
        .filter((a) => a.priority === 'Critical' || a.priority === 'High')
        .map((a) => [a.id.toUpperCase(), a.title, a.owner, a.due_date, a.priority, a.status]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [30, 64, 175] },
    });

    const y2 = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('4. Active Risks', 14, y2);

    autoTable(doc, {
      startY: y2 + 5,
      head: [['ID', 'Title', 'Level', 'Score', 'Owner']],
      body: (stats?.riskMatrix ?? [])
        .map((r) => [r.risk_level, r.probability, r.impact, r.count, '']),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [30, 64, 175] },
    });

    doc.save(`report_${selectedPeriod.value}.pdf`);
  };

  return (
    <div>
      <PageHeader
          title="Reporting Engine"
        subtitle="Weekly and monthly progress reports — PDF and Excel export"
        actions={
          <div className="flex gap-2">
            <button
              onClick={() => exportApi.report(selectedPeriod.label)}
              className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white text-sm rounded hover:bg-green-700"
            >
              <Download size={14} /> Excel Report
            </button>
            <button
              onClick={generatePDF}
              className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 text-gray-600 text-sm rounded hover:bg-gray-50"
            >
              <Download size={14} /> PDF
            </button>
          </div>
        }
      />

      {/* Period selector */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-5">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Select Reporting Period</p>
        <div className="flex flex-wrap gap-2">
          {periods.map((p) => (
            <button
              key={p.value}
              onClick={() => setSelectedPeriod(p)}
              className={`px-3 py-1.5 rounded text-sm font-medium border ${
                selectedPeriod.value === p.value
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {p.type === 'Monthly' ? '📅 ' : '📆 '}
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Report Preview */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="border-b border-gray-100 pb-4 mb-4">
          <div className="flex items-center gap-2 mb-1">
            <FileText size={16} className="text-blue-600" />
            <p className="text-sm font-bold text-gray-900">
              {selectedPeriod.type} Progress Report — {selectedPeriod.label}
            </p>
          </div>
          <p className="text-xs text-gray-400">Active Construction Site · Site Progress & Quality Reporting System</p>
        </div>

        {/* Section 1: Summary */}
        <div className="mb-5">
          <p className="text-sm font-semibold text-gray-800 mb-2">1. Executive Summary</p>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <p className="text-xs text-gray-500">Overall Progress</p>
              <p className="text-xl font-bold text-blue-600">{overall.actual}%</p>
              <p className="text-xs text-gray-400">Plan: {overall.planned}%</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <p className="text-xs text-gray-500">Open Actions</p>
              <p className="text-xl font-bold text-amber-500">{stats?.actionSummary?.open ?? '—'}</p>
              <p className="text-xs text-gray-400">{stats?.actionSummary?.critical ?? 0} critical</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <p className="text-xs text-gray-500">Open NCRs</p>
              <p className="text-xl font-bold text-red-500">{stats?.qualitySummary?.openNcrs ?? '—'}</p>
              <p className="text-xs text-gray-400">Active risks: {stats?.riskSummary?.active ?? 0}</p>
            </div>
          </div>
        </div>

        {/* Section 2: Discipline */}
        <div className="mb-5">
          <p className="text-sm font-semibold text-gray-800 mb-2">2. Progress by Discipline</p>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-y border-gray-100">
                <th className="text-left px-3 py-1.5 text-xs font-semibold text-gray-500">Discipline</th>
                <th className="text-center px-3 py-1.5 text-xs font-semibold text-gray-500">Planned %</th>
                <th className="text-center px-3 py-1.5 text-xs font-semibold text-gray-500">Actual %</th>
                <th className="text-center px-3 py-1.5 text-xs font-semibold text-gray-500">Variance</th>
                <th className="px-3 py-1.5 text-xs font-semibold text-gray-500">Progress Bar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {disciplineProgress.map((dp) => {
                const { planned, actual, variance } = getDisciplineProgress(dp.discipline);
                const d = dp.discipline;
                return (
                  <tr key={d}>
                    <td className="px-3 py-2 text-gray-700 font-medium text-xs">{d}</td>
                    <td className="px-3 py-2 text-center text-xs text-gray-500">{planned}%</td>
                    <td className="px-3 py-2 text-center text-xs font-semibold text-gray-800">{actual}%</td>
                    <td className={`px-3 py-2 text-center text-xs font-semibold ${variance >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                      {variance >= 0 ? '+' : ''}{variance}%
                    </td>
                    <td className="px-3 py-2">
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden w-full">
                        <div className={`h-full rounded-full ${actual >= planned ? 'bg-green-500' : 'bg-blue-500'}`} style={{ width: `${actual}%` }} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Section 3: Actions */}
        <div className="mb-5">
          <p className="text-sm font-semibold text-gray-800 mb-2">3. Critical & High Priority Actions</p>
          <div className="space-y-1">
            {actions
              .filter((a) => a.status !== 'Closed' && (a.priority === 'Critical' || a.priority === 'High'))
              .map((a) => (
                <div key={a.id} className="flex items-center gap-3 text-xs py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-mono w-8">{a.id.toUpperCase()}</span>
                  <span className="flex-1 text-gray-700">{a.title}</span>
                  <span className="text-gray-500">{a.owner}</span>
                  <span className={`font-medium ${a.priority === 'Critical' ? 'text-red-600' : 'text-orange-600'}`}>{a.priority}</span>
                  <span className="text-gray-400">{(a as { due_date?: string }).due_date ?? ''}</span>
                </div>
              ))}
          </div>
        </div>

        {/* Section 4: Look-ahead */}
        <div>
          <p className="text-sm font-semibold text-gray-800 mb-2">4. Look-Ahead (Next 2 Weeks)</p>
          <ul className="text-xs text-gray-600 space-y-1 list-disc ml-4">
            <li>Continue high-priority activities per current schedule</li>
            <li>Follow up on all critical and overdue action items</li>
            <li>Schedule next coordination and QA/QC meeting</li>
            <li>Issue updated discipline progress report for client review</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
