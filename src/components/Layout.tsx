import { useEffect, useState } from 'react';
import { Bell, Settings, RefreshCw } from 'lucide-react';
import type { Page } from '../types';
import Sidebar from './Sidebar';
import { alerts } from '../data/dummy';

interface LayoutProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
  children: React.ReactNode;
}

const pageTitles: Record<Page, { title: string; subtitle: string }> = {
  overview: { title: 'Energy Overview', subtitle: 'Plant-wide energy consumption dashboard' },
  'plant-map': { title: 'Plant Map', subtitle: 'AutoCAD view · PLC status & energy distribution' },
  mills: { title: 'Mills', subtitle: 'Per-mill energy consumption and performance' },
  'product-analysis': { title: 'Product Analysis', subtitle: 'Energy consumption by pipe size' },
  'area-analysis': { title: 'Area Analysis', subtitle: 'Energy consumption by functional area' },
  'process-orders': { title: 'Process Orders', subtitle: 'Energy tracking per process order' },
  'power-factor': { title: 'Power Factor', subtitle: 'Power factor monitoring and correction status' },
  reports: { title: 'Reports', subtitle: 'Generate and export energy reports' },
};

const unacknowledgedAlerts = alerts.filter((a) => !a.acknowledged).length;

export default function Layout({ activePage, onNavigate, children }: LayoutProps) {
  const { title, subtitle } = pageTitles[activePage];
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const dateText = now.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeText = now.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  return (
    <div className="flex bg-white min-h-screen">
      <Sidebar activePage={activePage} onNavigate={onNavigate} />
      <div className="flex-1 ml-60 flex flex-col min-h-screen bg-white">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-slate-900 font-semibold text-xl">{title}</h1>
            <p className="text-slate-500 text-sm mt-0.5">{subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-slate-500 text-sm bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
              <span className="text-slate-700">{dateText}</span>
              <span className="mx-2 text-slate-400">|</span>
              <span className="text-emerald-500">{timeText}</span>
            </div>
            <button className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
              <Bell size={18} />
              {unacknowledgedAlerts > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </button>
            <button className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
              <RefreshCw size={18} />
            </button>
            <button className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
              <Settings size={18} />
            </button>
          </div>
        </header>
        <main className="flex-1 px-8 py-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
