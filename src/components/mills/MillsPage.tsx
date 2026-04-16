import { useState } from 'react';
import { areaSummaries, areaHourlyData, plcs, processOrders } from '../../data/dummy';
import type { Mill } from '../../types';
import LineChart from '../charts/LineChart';

const millAreas = ['Mill1', 'Mill2', 'Mill3', 'Mill4'] as const;
const millColors = ['#10b981', '#34d399', '#059669', '#f59e0b'];

const millInfo: Record<Mill, { pipes: string[]; capacity: number; description: string }> = {
  Mill1: { pipes: ['2"', '3"', '4"', '6"'], capacity: 120, description: 'Small-to-medium bore pipes' },
  Mill2: { pipes: ['4"', '6"', '8"'], capacity: 160, description: 'Medium bore production line' },
  Mill3: { pipes: ['8"', '10"', '12"'], capacity: 100, description: 'Large bore heavy pipes' },
  Mill4: { pipes: ['2"', '4"', '6"', '10"'], capacity: 140, description: 'Multi-size flexible line' },
};

export default function MillsPage() {
  const [selectedMill, setSelectedMill] = useState<Mill>('Mill1');

  const millSummary = areaSummaries.find((s) => s.area === selectedMill)!;
  const millPlcs = plcs.filter((p) => p.area === selectedMill);
  const millOrders = processOrders.filter((o) => o.mill === selectedMill);

  const hourlyData = areaHourlyData[selectedMill] ?? [];
  const chartData = hourlyData.map((r) => ({
    label: new Date(r.hour).getHours() + 'h',
    value: r.kWh,
    value2: r.powerFactor * 1000,
  }));

  const info = millInfo[selectedMill];
  const idx = millAreas.indexOf(selectedMill);
  const accentColor = millColors[idx];

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {millAreas.map((m) => {
          const s = areaSummaries.find((s) => s.area === m)!;
          const isActive = selectedMill === m;
          return (
            <button
              key={m}
              onClick={() => setSelectedMill(m)}
              className={`flex-1 p-4 rounded-xl border transition-all ${
                isActive
                  ? 'border-emerald-500/50 bg-emerald-500/10'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-xs font-semibold uppercase tracking-wide ${isActive ? 'text-emerald-400' : 'text-slate-400'}`}>{m}</span>
                <span className={`w-2 h-2 rounded-full ${s.currentKW > 0 ? 'bg-emerald-400' : 'bg-red-400'}`} />
              </div>
              <p className={`text-lg font-bold ${isActive ? 'text-slate-900' : 'text-slate-700'}`}>
                {s.todayKWh.toLocaleString()}
              </p>
              <p className="text-slate-500 text-xs mt-0.5">kWh today</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-slate-500 text-xs">Today</p>
          <p className="text-2xl font-bold mt-1" style={{ color: accentColor }}>{millSummary.todayKWh.toLocaleString()}</p>
          <p className="text-slate-400 text-xs">kWh</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-slate-500 text-xs">Current Demand</p>
          <p className={`text-2xl font-bold mt-1 ${millSummary.currentKW > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
            {millSummary.currentKW.toLocaleString()}
          </p>
          <p className="text-slate-400 text-xs">kW</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-slate-500 text-xs">Avg Power Factor</p>
          <p className={`text-2xl font-bold mt-1 ${millSummary.avgPowerFactor >= 0.90 ? 'text-emerald-400' : millSummary.avgPowerFactor > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
            {millSummary.avgPowerFactor > 0 ? millSummary.avgPowerFactor.toFixed(3) : 'N/A'}
          </p>
          <p className="text-slate-400 text-xs">target ≥ 0.90</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-slate-500 text-xs">Peak Demand</p>
          <p className="text-2xl font-bold text-orange-400 mt-1">{millSummary.peakDemandKW.toLocaleString()}</p>
          <p className="text-slate-400 text-xs">kW today</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-900 font-semibold text-sm">{selectedMill} — 24h Energy Consumption</h3>
            <div className="flex gap-2 text-xs">
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm" style={{ background: accentColor }} /><span className="text-slate-400">kWh</span></div>
            </div>
          </div>
          <LineChart
            data={chartData.map((d) => ({ label: d.label, value: d.value }))}
            height={200}
            color={accentColor}
            showArea
          />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-slate-900 font-semibold text-sm mb-3">Mill Info</h3>
          <div className="space-y-3">
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-slate-500 text-xs">Description</p>
              <p className="text-slate-800 text-sm mt-1">{info.description}</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-slate-500 text-xs mb-2">Pipe Sizes Produced</p>
              <div className="flex flex-wrap gap-1.5">
                {info.pipes.map((p) => (
                  <span key={p} className="bg-slate-200 text-slate-800 text-xs px-2 py-0.5 rounded">{p}</span>
                ))}
              </div>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-slate-500 text-xs">Max Capacity</p>
              <p className="text-slate-900 font-semibold mt-1">{info.capacity} tonnes/day</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-slate-500 text-xs">This Month</p>
              <p className="text-slate-900 font-semibold mt-1">{millSummary.monthKWh.toLocaleString()} kWh</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-slate-900 font-semibold text-sm mb-3">PLCs</h3>
          {millPlcs.length === 0 ? (
            <p className="text-slate-500 text-sm">No PLCs configured</p>
          ) : (
            <div className="space-y-2">
              {millPlcs.map((plc) => (
                <div key={plc.id} className="bg-slate-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${
                        plc.status === 'online' ? 'bg-emerald-400' :
                        plc.status === 'warning' ? 'bg-amber-400' : 'bg-red-400'
                      }`} />
                      <span className="text-slate-800 text-xs font-medium">{plc.name}</span>
                    </div>
                    <span className="text-slate-500 text-xs font-mono">{plc.id}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div><p className="text-slate-500">Power</p><p className="text-amber-400 font-semibold">{plc.currentPower} kW</p></div>
                    <div><p className="text-slate-500">PF</p><p className={plc.currentPF >= 0.90 ? 'text-emerald-400' : plc.currentPF > 0 ? 'text-amber-400' : 'text-slate-500'}>{plc.currentPF > 0 ? plc.currentPF.toFixed(3) : '—'}</p></div>
                    <div><p className="text-slate-500">Total</p><p className="text-slate-300">{plc.totalEnergy.toLocaleString()} kWh</p></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-slate-900 font-semibold text-sm mb-3">Process Orders</h3>
          {millOrders.length === 0 ? (
            <p className="text-slate-500 text-sm">No process orders</p>
          ) : (
            <div className="space-y-2">
              {millOrders.map((po) => (
                <div key={po.id} className="bg-slate-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-slate-900 text-xs font-semibold">{po.poNumber}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      po.status === 'active' ? 'bg-emerald-500/15 text-emerald-400' :
                      po.status === 'completed' ? 'bg-slate-600/40 text-slate-200' :
                      'bg-slate-700 text-slate-400'
                    }`}>{po.status}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div><p className="text-slate-500">Size</p><p className="text-slate-300 font-medium">{po.pipeSize}</p></div>
                    <div><p className="text-slate-500">Energy</p><p className="text-amber-400">{po.totalEnergy > 0 ? po.totalEnergy.toLocaleString() : '—'} kWh</p></div>
                    <div>
                      <p className="text-slate-500">Progress</p>
                      <p className="text-slate-300">{po.completedTonnes}/{po.totalTonnes} t</p>
                    </div>
                  </div>
                  {po.status === 'active' && (
                    <div className="mt-2 bg-slate-800 rounded-full h-1.5">
                      <div
                        className="bg-emerald-500 h-1.5 rounded-full"
                        style={{ width: `${(po.completedTonnes / po.totalTonnes) * 100}%` }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
