import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  CheckSquare,
  AlertTriangle,
  ClipboardList,
  FileBarChart,
  Database,
  BookOpen,
  FolderOpen,
  FileText,
  HardHat,
  Menu,
  X,
  BarChart2,
} from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/progress', icon: TrendingUp, label: 'Progress Tracker' },
  { to: '/actions', icon: CheckSquare, label: 'Action Items' },
  { to: '/risks', icon: AlertTriangle, label: 'Risk Register' },
  { to: '/quality', icon: ClipboardList, label: 'Quality Register' },
  { to: '/reports', icon: FileBarChart, label: 'Reporting Engine' },
  { to: '/datasets', icon: Database, label: 'Dataset Builder' },
  { to: '/meetings', icon: BookOpen, label: 'Meeting Minutes' },
  { to: '/documents', icon: FolderOpen, label: 'Document Hub' },
  { to: '/templates', icon: FileText, label: 'Template Library' },
  { to: '/powerbi', icon: BarChart2, label: 'Excel & Power BI' },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <aside
        className={clsx(
          'flex flex-col bg-slate-900 text-white transition-all duration-200 flex-shrink-0',
          sidebarOpen ? 'w-60' : 'w-16'
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-slate-700">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <HardHat size={16} className="text-white" />
          </div>
          {sidebarOpen && (
            <span className="text-sm font-semibold leading-tight truncate">
              SiteReport Pro
            </span>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 space-y-0.5 px-2">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-2 py-2 rounded-md text-sm transition-colors',
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                )
              }
            >
              <Icon size={18} className="flex-shrink-0" />
              {sidebarOpen && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Toggle */}
        <button
          onClick={() => setSidebarOpen((v) => !v)}
          className="flex items-center gap-2 px-4 py-3 border-t border-slate-700 text-slate-400 hover:text-white text-xs"
        >
          {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
          {sidebarOpen && <span>Collapse</span>}
        </button>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between flex-shrink-0">
          <div>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
            Construction Project Management
          </p>
          <p className="text-sm font-semibold text-gray-800">
            Site Progress & Quality Reporting System
          </p>
          </div>
          <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400">W18 · 4 May 2026</span>
          <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
            PM
          </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
