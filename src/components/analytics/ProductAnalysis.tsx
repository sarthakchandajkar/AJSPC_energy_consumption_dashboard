import { useState } from 'react';
import { pipeSizeEnergy, processOrders } from '../../data/dummy';
import type { PipeSize } from '../../types';

const colors = ['#10b981', '#34d399', '#059669', '#f59e0b', '#f97316', '#ef4444', '#a3a3a3'];

export default function ProductAnalysis() {
  const [selectedSize, setSelectedSize] = useState<PipeSize | null>(null);

  const sorted = [...pipeSizeEnergy].sort((a, b) => b.totalKWh - a.totalKWh);
  const maxKWh = Math.max(...sorted.map((d) => d.totalKWh));
  const maxKWhPerTonne = Math.max(...sorted.map((d) => d.kWhPerTonne));

  const filteredOrders = selectedSize
    ? processOrders.filter((o) => o.pipeSize === selectedSize)
    : processOrders;

  const totalKWh = pipeSizeEnergy.reduce((a, b) => a + b.totalKWh, 0);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h2 className="text-slate-900 font-semibold text-sm mb-1">Energy Consumption by Pipe Size</h2>
        <p className="text-slate-500 text-xs mb-5">Total kWh consumed per pipe size (this month)</p>
        <div className="space-y-3">
          {sorted.map((d, i) => {
            const pct = (d.totalKWh / maxKWh) * 100;
            const share = ((d.totalKWh / totalKWh) * 100).toFixed(1);
            const isSelected = selectedSize === d.pipeSize;
            return (
              <div
                key={d.pipeSize}
                className={`cursor-pointer rounded-lg p-3 transition-all ${isSelected ? 'bg-slate-700/60 ring-1 ring-emerald-500/40' : 'hover:bg-slate-700/30'}`}
                onClick={() => setSelectedSize(isSelected ? null : d.pipeSize)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm" style={{ background: colors[i] }} />
                    <span className="text-slate-900 text-sm font-medium">{d.pipeSize} Pipe</span>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="text-slate-400">{d.orderCount} orders</span>
                    <span className="text-slate-400">{d.totalTonnes.toLocaleString()} t</span>
                    <span className="text-amber-400 font-medium">{d.kWhPerTonne.toFixed(1)} kWh/t</span>
                    <span className="text-slate-400">{share}%</span>
                    <span className="text-slate-900 font-semibold w-24 text-right">{d.totalKWh.toLocaleString()} kWh</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-slate-900/60 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, background: colors[i] }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-slate-900 font-semibold text-sm mb-1">Energy Intensity (kWh per Tonne)</h2>
          <p className="text-slate-500 text-xs mb-4">Higher pipe sizes require more energy per tonne</p>
          <div className="space-y-3">
            {sorted.map((d, i) => {
              const pct = (d.kWhPerTonne / maxKWhPerTonne) * 100;
              return (
                <div key={d.pipeSize}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-400 text-xs">{d.pipeSize}</span>
                    <span className="text-slate-200 text-xs font-semibold">{d.kWhPerTonne.toFixed(1)} kWh/t</span>
                  </div>
                  <div className="bg-slate-900/60 rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full"
                      style={{ width: `${pct}%`, background: colors[i] }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-slate-900 font-semibold text-sm mb-1">Distribution</h2>
          <p className="text-slate-500 text-xs mb-4">Share of total energy consumption</p>
          <svg viewBox="0 0 220 220" className="w-48 mx-auto block">
            {(() => {
              let cumAngle = -90;
              const total = pipeSizeEnergy.reduce((a, b) => a + b.totalKWh, 0);
              return sorted.map((d, i) => {
                const angle = (d.totalKWh / total) * 360;
                const startRad = (cumAngle * Math.PI) / 180;
                const endRad = ((cumAngle + angle) * Math.PI) / 180;
                const x1 = 110 + 80 * Math.cos(startRad);
                const y1 = 110 + 80 * Math.sin(startRad);
                const x2 = 110 + 80 * Math.cos(endRad);
                const y2 = 110 + 80 * Math.sin(endRad);
                const largeArc = angle > 180 ? 1 : 0;
                const pathD = `M 110 110 L ${x1.toFixed(1)} ${y1.toFixed(1)} A 80 80 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
                cumAngle += angle;
                return (
                  <path
                    key={d.pipeSize}
                    d={pathD}
                    fill={colors[i]}
                    opacity={selectedSize ? (selectedSize === d.pipeSize ? 1 : 0.25) : 0.85}
                    stroke="#0f172a"
                    strokeWidth={2}
                  />
                );
              });
            })()}
            <circle cx="110" cy="110" r="45" fill="#0f172a" />
            <text x="110" y="106" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">
              {selectedSize ?? 'ALL'}
            </text>
            <text x="110" y="122" textAnchor="middle" fill="#64748b" fontSize="9">
              {selectedSize
                ? pipeSizeEnergy.find((d) => d.pipeSize === selectedSize)
                    ? `${((pipeSizeEnergy.find((d) => d.pipeSize === selectedSize)!.totalKWh / totalKWh) * 100).toFixed(1)}%`
                    : ''
                : `${(totalKWh / 1000).toFixed(0)}k kWh`}
            </text>
          </svg>
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {sorted.map((d, i) => (
              <div key={d.pipeSize} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: colors[i] }} />
                <span className="text-slate-400 text-xs">{d.pipeSize}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-slate-900 font-semibold text-sm">Process Orders</h2>
          {selectedSize && (
            <span className="text-xs bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-full">
              Filtered: {selectedSize}
            </span>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                {['PO Number', 'Pipe Size', 'Mill', 'Customer', 'Status', 'Tonnes', 'Total kWh', 'kWh/Tonne', 'Started'].map((h) => (
                  <th key={h} className="text-left text-slate-500 text-xs font-medium pb-3 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredOrders.map((po) => (
                <tr key={po.id} className="hover:bg-slate-100">
                  <td className="py-2.5 pr-4 text-slate-900 font-mono text-xs">{po.poNumber}</td>
                  <td className="py-2.5 pr-4">
                    <span className="bg-slate-200 text-slate-800 text-xs px-2 py-0.5 rounded font-medium">{po.pipeSize}</span>
                  </td>
                  <td className="py-2.5 pr-4 text-slate-400 text-xs">{po.mill}</td>
                  <td className="py-2.5 pr-4 text-slate-400 text-xs">{po.customer}</td>
                  <td className="py-2.5 pr-4">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      po.status === 'active' ? 'bg-emerald-500/15 text-emerald-400' :
                      po.status === 'completed' ? 'bg-slate-600/40 text-slate-200' :
                      'bg-slate-700 text-slate-400'
                    }`}>{po.status}</span>
                  </td>
                  <td className="py-2.5 pr-4 text-slate-300 text-xs">{po.completedTonnes}/{po.totalTonnes}</td>
                  <td className="py-2.5 pr-4 text-amber-400 text-xs font-medium">{po.totalEnergy > 0 ? po.totalEnergy.toLocaleString() : '—'}</td>
                  <td className="py-2.5 pr-4 text-slate-400 text-xs">{po.totalEnergy > 0 ? po.energyPerTonne.toFixed(1) : '—'}</td>
                  <td className="py-2.5 pr-4 text-slate-500 text-xs">{po.startTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
