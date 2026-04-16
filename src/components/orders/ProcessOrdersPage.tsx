import { useState } from 'react';
import { processOrders } from '../../data/dummy';
import type { Mill, PipeSize } from '../../types';

type FilterStatus = 'all' | 'active' | 'completed' | 'pending';

export default function ProcessOrdersPage() {
  const [filterMill, setFilterMill] = useState<Mill | 'all'>('all');
  const [filterSize, setFilterSize] = useState<PipeSize | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [filterPO, setFilterPO] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('2026-04-14');
  const [filterDateTo, setFilterDateTo] = useState('2026-04-17');
  const [selectedPO, setSelectedPO] = useState<string | null>(null);

  const mills: (Mill | 'all')[] = ['all', 'Mill1', 'Mill2', 'Mill3', 'Mill4'];
  const sizes: (PipeSize | 'all')[] = ['all', '2"', '3"', '4"', '6"', '8"', '10"', '12"'];
  const statuses: FilterStatus[] = ['all', 'active', 'completed', 'pending'];

  const filtered = processOrders.filter((o) => {
    const poDate = o.startTime.split(' ')[0];
    if (filterDateFrom && poDate < filterDateFrom) return false;
    if (filterDateTo && poDate > filterDateTo) return false;
    if (filterMill !== 'all' && o.mill !== filterMill) return false;
    if (filterSize !== 'all' && o.pipeSize !== filterSize) return false;
    if (filterStatus !== 'all' && o.status !== filterStatus) return false;
    if (filterPO && !o.poNumber.toLowerCase().includes(filterPO.toLowerCase().trim())) return false;
    return true;
  });

  const totalEnergy = filtered.reduce((a, o) => a + o.totalEnergy, 0);
  const totalTonnes = filtered.reduce((a, o) => a + o.completedTonnes, 0);
  const avgKWhPerTonne = totalTonnes > 0 ? totalEnergy / totalTonnes : 0;
  const activeCount = filtered.filter((o) => o.status === 'active').length;

  const selected = processOrders.find((o) => o.id === selectedPO);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-slate-500 text-xs">Orders Shown</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{filtered.length}</p>
          <p className="text-slate-400 text-xs">of {processOrders.length} total</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-slate-500 text-xs">Total Energy</p>
          <p className="text-2xl font-bold text-amber-400 mt-1">{totalEnergy.toLocaleString()}</p>
          <p className="text-slate-400 text-xs">kWh</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-slate-500 text-xs">Avg Energy Intensity</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">{avgKWhPerTonne.toFixed(1)}</p>
          <p className="text-slate-400 text-xs">kWh / tonne</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-slate-500 text-xs">Active Orders</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">{activeCount}</p>
          <p className="text-slate-400 text-xs">in production</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h2 className="text-slate-900 font-semibold text-sm mb-3">Filters</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-slate-500 text-xs mb-2">From Date</p>
            <input
              type="date"
              value={filterDateFrom}
              onChange={(event) => setFilterDateFrom(event.target.value)}
              className="w-full bg-slate-100 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500/50"
            />
          </div>
          <div>
            <p className="text-slate-500 text-xs mb-2">To Date</p>
            <input
              type="date"
              value={filterDateTo}
              onChange={(event) => setFilterDateTo(event.target.value)}
              className="w-full bg-slate-100 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500/50"
            />
          </div>
          <div>
            <p className="text-slate-500 text-xs mb-2">PO Number</p>
            <input
              type="text"
              value={filterPO}
              onChange={(event) => setFilterPO(event.target.value)}
              placeholder="Search PO"
              className="w-full bg-slate-100 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50"
            />
          </div>
          <div>
            <p className="text-slate-500 text-xs mb-2">Mill</p>
            <div className="flex flex-wrap gap-1.5">
              {mills.map((m) => (
                <button
                  key={m}
                  onClick={() => setFilterMill(m)}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                    filterMill === m ? 'bg-emerald-500/20 text-emerald-700 ring-1 ring-emerald-500/30' : 'bg-slate-100 text-slate-700 border border-slate-300 hover:text-slate-900 hover:bg-slate-200'
                  }`}
                >
                  {m === 'all' ? 'All Mills' : m}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-slate-500 text-xs mb-2">Pipe Size</p>
            <div className="flex flex-wrap gap-1.5">
              {sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setFilterSize(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                    filterSize === s ? 'bg-amber-500/20 text-amber-700 ring-1 ring-amber-500/30' : 'bg-slate-100 text-slate-700 border border-slate-300 hover:text-slate-900 hover:bg-slate-200'
                  }`}
                >
                  {s === 'all' ? 'All Sizes' : s}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-slate-500 text-xs mb-2">Status</p>
            <div className="flex flex-wrap gap-1.5">
              {statuses.map((s) => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-colors capitalize ${
                    filterStatus === s ? 'bg-emerald-500/20 text-emerald-700 ring-1 ring-emerald-500/30' : 'bg-slate-100 text-slate-700 border border-slate-300 hover:text-slate-900 hover:bg-slate-200'
                  }`}
                >
                  {s === 'all' ? 'All' : s}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h2 className="text-slate-900 font-semibold text-sm mb-3">Process Orders ({filtered.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                {['PO Number', 'Pipe Size', 'Mill', 'Customer', 'Status', 'Tonnes', 'Progress', 'Total kWh', 'kWh/t', 'Start', 'End'].map((h) => (
                  <th key={h} className="text-left text-slate-500 text-xs font-medium pb-3 pr-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.map((po) => (
                <tr
                  key={po.id}
                  className={`hover:bg-slate-100 cursor-pointer transition-colors ${selectedPO === po.id ? 'bg-slate-100' : ''}`}
                  onClick={() => setSelectedPO(selectedPO === po.id ? null : po.id)}
                >
                  <td className="py-3 pr-3 font-mono text-xs text-slate-800">{po.poNumber}</td>
                  <td className="py-3 pr-3">
                    <span className="bg-slate-200 text-slate-800 text-xs px-2 py-0.5 rounded font-medium">{po.pipeSize}</span>
                  </td>
                  <td className="py-3 pr-3 text-slate-700 text-xs">{po.mill}</td>
                  <td className="py-3 pr-3 text-slate-700 text-xs max-w-[140px] truncate">{po.customer}</td>
                  <td className="py-3 pr-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      po.status === 'active' ? 'bg-emerald-500/15 text-emerald-400' :
                      po.status === 'completed' ? 'bg-slate-200 text-slate-700' :
                      'bg-slate-200 text-slate-700'
                    }`}>{po.status}</span>
                  </td>
                  <td className="py-3 pr-3 text-slate-800 text-xs">{po.completedTonnes}/{po.totalTonnes}</td>
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-slate-200 rounded-full h-1.5">
                        <div
                          className="h-1.5 rounded-full bg-emerald-500"
                          style={{ width: `${po.totalTonnes > 0 ? (po.completedTonnes / po.totalTonnes) * 100 : 0}%` }}
                        />
                      </div>
                      <span className="text-slate-500 text-xs">{po.totalTonnes > 0 ? ((po.completedTonnes / po.totalTonnes) * 100).toFixed(0) : 0}%</span>
                    </div>
                  </td>
                  <td className={`py-3 pr-3 text-xs font-medium ${po.totalEnergy > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                    {po.totalEnergy > 0 ? po.totalEnergy.toLocaleString() : '—'}
                  </td>
                  <td className="py-3 pr-3 text-slate-700 text-xs">{po.totalEnergy > 0 ? po.energyPerTonne.toFixed(1) : '—'}</td>
                  <td className="py-3 pr-3 text-slate-700 text-xs font-mono">{po.startTime}</td>
                  <td className="py-3 pr-3 text-slate-700 text-xs font-mono">{po.endTime ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="bg-white border border-emerald-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-900 font-semibold">PO Detail: {selected.poNumber}</h3>
            <button onClick={() => setSelectedPO(null)} className="text-slate-500 hover:text-slate-300 text-xs">Close ✕</button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-slate-500 text-xs">Customer</p>
              <p className="text-slate-900 text-sm font-medium mt-1">{selected.customer}</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-slate-500 text-xs">Pipe Size / Mill</p>
              <p className="text-slate-900 text-sm font-medium mt-1">{selected.pipeSize} — {selected.mill}</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-slate-500 text-xs">Energy Consumed</p>
              <p className="text-amber-400 text-lg font-bold mt-1">{selected.totalEnergy > 0 ? selected.totalEnergy.toLocaleString() : '—'} <span className="text-xs font-normal text-slate-400">kWh</span></p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-slate-500 text-xs">Energy Intensity</p>
              <p className="text-emerald-400 text-lg font-bold mt-1">{selected.totalEnergy > 0 ? selected.energyPerTonne.toFixed(1) : '—'} <span className="text-xs font-normal text-slate-400">kWh/t</span></p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-slate-400 text-xs">Production Progress</p>
              <p className="text-slate-700 text-xs">{selected.completedTonnes} / {selected.totalTonnes} tonnes</p>
            </div>
            <div className="bg-slate-200 rounded-full h-2.5">
              <div
                className="h-2.5 rounded-full transition-all bg-emerald-500"
                style={{ width: `${selected.totalTonnes > 0 ? (selected.completedTonnes / selected.totalTonnes) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
