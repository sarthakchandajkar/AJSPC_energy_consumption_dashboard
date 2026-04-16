import {
  LayoutDashboard,
  Map,
  Factory,
  BarChart2,
  Layers,
  ClipboardList,
  Zap,
  FileSpreadsheet,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';
import type { Page } from '../types';
import { alerts } from '../data/dummy';

interface SidebarProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
}

const navItems: { page: Page; label: string; icon: React.ReactNode }[] = [
  { page: 'overview', label: 'Overview', icon: <LayoutDashboard size={18} /> },
  { page: 'plant-map', label: 'Plant Map', icon: <Map size={18} /> },
  { page: 'mills', label: 'Mills', icon: <Factory size={18} /> },
  { page: 'product-analysis', label: 'Product Analysis', icon: <BarChart2 size={18} /> },
  { page: 'area-analysis', label: 'Area Analysis', icon: <Layers size={18} /> },
  { page: 'process-orders', label: 'Process Orders', icon: <ClipboardList size={18} /> },
  { page: 'power-factor', label: 'Power Factor', icon: <Zap size={18} /> },
  { page: 'reports', label: 'Reports', icon: <FileSpreadsheet size={18} /> },
];

const unacknowledgedAlerts = alerts.filter((a) => !a.acknowledged).length;

export default function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <aside className="w-60 bg-white border-r border-slate-200 flex flex-col h-screen fixed left-0 top-0 z-30">
      <div className="px-5 py-4 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-emerald-500 rounded flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <div>
            <p className="text-slate-900 font-semibold text-sm leading-none">AJSPC</p>
            <p className="text-slate-400 text-xs mt-0.5">Energy Consumption Monitor</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="text-slate-500 text-xs font-medium uppercase tracking-wider px-2 mb-2">Navigation</p>
        {navItems.map(({ page, label, icon }) => {
          const isActive = activePage === page;
          return (
            <button
              key={page}
              onClick={() => onNavigate(page)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 group ${
                isActive
                  ? 'bg-emerald-500/15 text-emerald-400 font-medium'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <span className={isActive ? 'text-emerald-400' : 'text-slate-500 group-hover:text-slate-700'}>
                {icon}
              </span>
              <span className="flex-1 text-left">{label}</span>
              {isActive && <ChevronRight size={14} className="text-emerald-400 opacity-70" />}
            </button>
          );
        })}
      </nav>

      <div className="px-4 py-3 border-t border-slate-200">
        <div className="flex items-center gap-2 px-2 py-2 rounded-lg bg-slate-100">
          <AlertTriangle size={14} className="text-amber-400 shrink-0" />
          <span className="text-slate-700 text-xs flex-1">Active Alerts</span>
          {unacknowledgedAlerts > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
              {unacknowledgedAlerts}
            </span>
          )}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-slate-400 text-xs">Live Data · 2s refresh</span>
        </div>
      </div>
    </aside>
  );
}
