import { useState } from 'react';
import { areaSummaries, areaHourlyData } from '../../data/dummy';
import type { FunctionalArea } from '../../types';
import LineChart from '../charts/LineChart';
import BarChart from '../charts/BarChart';

const areaColors: Record<string, string> = {
  Mill1: '#10b981',
  Mill2: '#06b6d4',
  Mill3: '#8b5cf6',
  Mill4: '#64748b',
  BlackCoating: '#f59e0b',
  Hydrotesting: '#10b981',
  GI: '#f97316',
  Packing: '#6366f1',
};

export default function AreaAnalysis() {
  const [selected, setSelected] = useState<FunctionalArea>('Mill1');
  const [metric, setMetric] = useState<'kWh' | 'kW' | 'pf'>('kWh');

  const summary = areaSummaries.find((s) => s.area === selected)!;
  const hourly = areaHourlyData[selected] ?? [];

  const chartData = hourly.map((r) => ({
    label: new Date(r.hour).getHours() + 'h',
    value: metric === 'kWh' ? r.kWh : metric === 'kW' ? r.kW : r.powerFactor,
  }));

  const millWeeklyBar = [
    { label: 'Mill 1', value: areaSummaries[0].weekKWh, color: areaColors.Mill1 },
    { label: 'Mill 2', value: areaSummaries[1].weekKWh, color: areaColors.Mill2 },
    { label: 'Mill 3', value: areaSummaries[2].weekKWh, color: areaColors.Mill3 },
    { label: 'Mill 4', value: areaSummaries[3].weekKWh, color: areaColors.Mill4 },
  ];

  const stationWeeklyBar = [
    { label: 'Black Coat.', value: areaSummaries[4].weekKWh, color: areaColors.BlackCoating },
    { label: 'Hydrotest', value: areaSummaries[5].weekKWh, color: areaColors.Hydrotesting },
    { label: 'GI Line', value: areaSummaries[6].weekKWh, color: areaColors.GI },
    { label: 'Packing', value: areaSummaries[7].weekKWh, color: areaColors.Packing },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-slate-900 font-semibold text-sm mb-1">Mills — Weekly kWh</h2>
          <p className="text-slate-500 text-xs mb-4">Energy per mill this week</p>
          <BarChart data={millWeeklyBar} height={160} />
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-slate-900 font-semibold text-sm mb-1">Stations — Weekly kWh</h2>
          <p className="text-slate-500 text-xs mb-4">Energy per process station this week</p>
          <BarChart data={stationWeeklyBar} height={160} />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-slate-900 font-semibold text-sm">Area Deep-Dive</h2>
            <p className="text-slate-500 text-xs">Select an area to inspect 24h trends</p>
          </div>
          <div className="flex gap-1">
            {(['kWh', 'kW', 'pf'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMetric(m)}
                className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                  metric === m ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                }`}
              >
                {m === 'pf' ? 'Power Factor' : m}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {areaSummaries.map((s) => (
            <button
              key={s.area}
              onClick={() => setSelected(s.area)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selected === s.area
                  ? 'ring-1 text-white'
                  : 'bg-slate-700/40 text-white hover:text-white hover:bg-slate-700/70'
              }`}
              style={selected === s.area ? {
                background: areaColors[s.area] + '25',
                border: `1px solid ${areaColors[s.area]}50`,
                color: areaColors[s.area],
              } : {}}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-3 mb-5">
          <div className="bg-slate-100 rounded-lg p-3 border border-slate-200">
            <p className="text-slate-500 text-xs">Today</p>
            <p className="font-bold text-lg mt-1" style={{ color: areaColors[selected] }}>{summary.todayKWh.toLocaleString()}</p>
            <p className="text-slate-600 text-xs">kWh</p>
          </div>
          <div className="bg-slate-100 rounded-lg p-3 border border-slate-200">
            <p className="text-slate-500 text-xs">This Week</p>
            <p className="text-slate-900 font-bold text-lg mt-1">{summary.weekKWh.toLocaleString()}</p>
            <p className="text-slate-600 text-xs">kWh</p>
          </div>
          <div className="bg-slate-100 rounded-lg p-3 border border-slate-200">
            <p className="text-slate-500 text-xs">Power Factor</p>
            <p className={`font-bold text-lg mt-1 ${summary.avgPowerFactor >= 0.90 ? 'text-emerald-400' : summary.avgPowerFactor > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
              {summary.avgPowerFactor > 0 ? summary.avgPowerFactor.toFixed(3) : 'N/A'}
            </p>
            <p className="text-slate-600 text-xs">average</p>
          </div>
          <div className="bg-slate-100 rounded-lg p-3 border border-slate-200">
            <p className="text-slate-500 text-xs">Peak kW</p>
            <p className="text-orange-400 font-bold text-lg mt-1">{summary.peakDemandKW}</p>
            <p className="text-slate-600 text-xs">today max</p>
          </div>
        </div>

        <LineChart
          data={chartData}
          height={200}
          color={areaColors[selected]}
          showArea
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h2 className="text-slate-900 font-semibold text-sm mb-3">All Areas — Comparison Table</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                {['Area', 'Today (kWh)', 'Week (kWh)', 'Month (kWh)', 'Current (kW)', 'Peak (kW)', 'Power Factor', 'Share (Today)'].map((h) => (
                  <th key={h} className="text-left text-slate-500 text-xs font-medium pb-3 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {areaSummaries.map((s) => {
                const totalToday = areaSummaries.reduce((a, b) => a + b.todayKWh, 0);
                const share = ((s.todayKWh / totalToday) * 100).toFixed(1);
                return (
                  <tr key={s.area} className={`hover:bg-slate-100 ${selected === s.area ? 'bg-slate-100' : ''}`} onClick={() => setSelected(s.area)} style={{ cursor: 'pointer' }}>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-sm" style={{ background: areaColors[s.area] }} />
                        <span className="text-slate-800 font-medium text-xs">{s.label}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-slate-800 text-xs">{s.todayKWh.toLocaleString()}</td>
                    <td className="py-3 pr-4 text-slate-400 text-xs">{s.weekKWh.toLocaleString()}</td>
                    <td className="py-3 pr-4 text-slate-400 text-xs">{s.monthKWh.toLocaleString()}</td>
                    <td className={`py-3 pr-4 text-xs font-medium ${s.currentKW > 0 ? 'text-amber-400' : 'text-slate-500'}`}>{s.currentKW || '—'}</td>
                    <td className="py-3 pr-4 text-slate-400 text-xs">{s.peakDemandKW}</td>
                    <td className="py-3 pr-4">
                      <span className={`text-xs font-semibold ${s.avgPowerFactor >= 0.90 ? 'text-emerald-400' : s.avgPowerFactor > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                        {s.avgPowerFactor > 0 ? s.avgPowerFactor.toFixed(3) : 'N/A'}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-200 rounded-full h-1.5">
                          <div className="h-1.5 rounded-full" style={{ width: `${share}%`, background: areaColors[s.area] }} />
                        </div>
                        <span className="text-slate-400 text-xs">{share}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
