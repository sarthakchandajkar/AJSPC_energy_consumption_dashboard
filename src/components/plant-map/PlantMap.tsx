import { useState } from 'react';
import { plcs, areaSummaries } from '../../data/dummy';
import type { PLC, FunctionalArea } from '../../types';

interface TooltipState {
  plc: PLC;
}

const areaColors: Record<FunctionalArea, string> = {
  Mill1: '#1e3a5f',
  Mill2: '#1a3f5c',
  Mill3: '#1e3a5f',
  Mill4: '#2a2a2a',
  BlackCoating: '#1f2e1f',
  Hydrotesting: '#1a2e3f',
  GI: '#2e2a1a',
  Packing: '#1e1e2e',
  PowerRoom: '#2e1a1a',
  Substation: '#1a2e2e',
};

const areaLabels: Record<FunctionalArea, string> = {
  Mill1: 'MILL 1',
  Mill2: 'MILL 2',
  Mill3: 'MILL 3',
  Mill4: 'MILL 4',
  BlackCoating: 'BLACK COATING',
  Hydrotesting: 'HYDROTESTING',
  GI: 'GI LINE',
  Packing: 'PACKING',
  PowerRoom: 'POWER ROOM',
  Substation: 'SUBSTATION',
};

interface AreaInfo {
  id: FunctionalArea;
  x: number; y: number;
  w: number; h: number;
}

const areas: AreaInfo[] = [
  { id: 'Mill1', x: 30, y: 40, w: 230, h: 200 },
  { id: 'Mill2', x: 280, y: 40, w: 230, h: 200 },
  { id: 'Mill3', x: 530, y: 40, w: 230, h: 200 },
  { id: 'Mill4', x: 780, y: 40, w: 230, h: 200 },
  { id: 'BlackCoating', x: 30, y: 285, w: 200, h: 140 },
  { id: 'Hydrotesting', x: 250, y: 285, w: 200, h: 140 },
  { id: 'GI', x: 470, y: 285, w: 230, h: 140 },
  { id: 'Packing', x: 720, y: 285, w: 200, h: 140 },
  { id: 'PowerRoom', x: 30, y: 470, w: 320, h: 110 },
  { id: 'Substation', x: 370, y: 470, w: 280, h: 110 },
];

const plcPositions: Record<string, { x: number; y: number }> = {
  'PLC-M1-01': { x: 130, y: 110 },
  'PLC-M1-02': { x: 200, y: 175 },
  'PLC-M2-01': { x: 375, y: 110 },
  'PLC-M2-02': { x: 450, y: 175 },
  'PLC-M3-01': { x: 625, y: 110 },
  'PLC-M3-02': { x: 700, y: 175 },
  'PLC-M4-01': { x: 875, y: 110 },
  'PLC-M4-02': { x: 950, y: 175 },
  'PLC-BC-01': { x: 130, y: 360 },
  'PLC-HT-01': { x: 350, y: 360 },
  'PLC-GI-01': { x: 580, y: 335 },
  'PLC-GI-02': { x: 650, y: 385 },
  'PLC-PK-01': { x: 820, y: 360 },
  'PLC-PR-01': { x: 140, y: 530 },
  'PLC-SS-01': { x: 500, y: 530 },
};

const statusColors = {
  online: '#10b981',
  offline: '#ef4444',
  warning: '#f59e0b',
};

function energyColor(kWh: number) {
  if (kWh > 25000) return '#ef4444';
  if (kWh > 15000) return '#f97316';
  if (kWh > 8000) return '#f59e0b';
  if (kWh > 2000) return '#10b981';
  return '#64748b';
}

export default function PlantMap() {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [selectedArea, setSelectedArea] = useState<FunctionalArea | null>(null);
  const [selectedPlc, setSelectedPlc] = useState<PLC | null>(null);
  const [showEnergy, setShowEnergy] = useState(true);

  const getSummary = (area: FunctionalArea) =>
    areaSummaries.find((s) => s.area === area);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-6 text-xs">
            {(['online', 'warning', 'offline'] as const).map((s) => (
              <div key={s} className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full border-2" style={{ borderColor: statusColors[s], backgroundColor: statusColors[s] + '33' }} />
                <span className="text-slate-400 capitalize">{s}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <span className="text-slate-400 text-xs">Energy Overlay</span>
            <button
              onClick={() => setShowEnergy(!showEnergy)}
              className={`w-8 h-4 rounded-full transition-colors relative ${showEnergy ? 'bg-emerald-500' : 'bg-slate-700'}`}
            >
              <span className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-all ${showEnergy ? 'left-4' : 'left-0.5'}`} />
            </button>
          </label>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-amber-500/70" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
          </div>
          <span className="text-slate-400 text-xs font-mono">Steel Plant Floor Plan — PLC Network View — Scale 1:500</span>
          <div className="ml-auto flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-500 text-xs font-mono">LIVE</span>
          </div>
        </div>

        <div className="p-2 overflow-auto" style={{ minHeight: 680 }}>
          <svg
            viewBox="0 0 1050 620"
            width="100%"
            className="min-w-[900px]"
            style={{ background: '#f1f5f9' }}
          >
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#dbe4ef" strokeWidth="0.5" />
              </pattern>
              <pattern id="grid-major" width="100" height="100" patternUnits="userSpaceOnUse">
                <rect width="100" height="100" fill="url(#grid)" />
                <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#cbd5e1" strokeWidth="1" />
              </pattern>
              {(['online', 'warning', 'offline'] as const).map((s) => (
                <radialGradient key={s} id={`glow-${s}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={statusColors[s]} stopOpacity="0.4" />
                  <stop offset="100%" stopColor={statusColors[s]} stopOpacity="0" />
                </radialGradient>
              ))}
            </defs>

            <rect width="1050" height="620" fill="url(#grid-major)" />

            <text x="20" y="620" fill="#64748b" fontSize="9" fontFamily="monospace">CONFIDENTIAL — PLANT LAYOUT</text>
            <text x="850" y="620" fill="#64748b" fontSize="9" fontFamily="monospace">REV: 04.2026</text>

            <line x1="0" y1="10" x2="0" y2="610" stroke="#94a3b8" strokeWidth="1" />
            <line x1="1050" y1="10" x2="1050" y2="610" stroke="#94a3b8" strokeWidth="1" />
            {Array.from({ length: 11 }, (_, i) => (
              <g key={i}>
                <line x1={i * 105} y1="10" x2={i * 105} y2="14" stroke="#94a3b8" strokeWidth="1" />
                <text x={i * 105 + 2} y="12" fill="#64748b" fontSize={7} fontFamily="monospace">{(i * 105).toFixed(0)}</text>
              </g>
            ))}

            {areas.map((area) => {
              const summary = getSummary(area.id);
              const eColor = summary ? energyColor(summary.todayKWh) : '#334155';
              const isSelected = selectedArea === area.id;
              const baseColor = areaColors[area.id];
              return (
                <g
                  key={area.id}
                  onClick={() => setSelectedArea(isSelected ? null : area.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={area.x}
                    y={area.y}
                    width={area.w}
                    height={area.h}
                    fill={baseColor}
                    stroke={isSelected ? '#34d399' : '#1e293b'}
                    strokeWidth={isSelected ? 1.5 : 1}
                    rx={2}
                  />
                  {showEnergy && summary && (
                    <rect
                      x={area.x}
                      y={area.y + area.h - 6}
                      width={area.w}
                      height={6}
                      fill={eColor}
                      opacity={0.5}
                      rx={2}
                    />
                  )}
                  <text
                    x={area.x + area.w / 2}
                    y={area.y + 20}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize={9}
                    fontFamily="monospace"
                    fontWeight="600"
                    letterSpacing="1"
                  >
                    {areaLabels[area.id]}
                  </text>
                  {summary && (
                    <>
                      <text
                        x={area.x + area.w / 2}
                        y={area.y + area.h - 18}
                        textAnchor="middle"
                        fill={eColor}
                        fontSize={8}
                        fontFamily="monospace"
                      >
                        {summary.todayKWh.toLocaleString()} kWh
                      </text>
                      <text
                        x={area.x + area.w / 2}
                        y={area.y + area.h - 10}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize={7}
                        fontFamily="monospace"
                      >
                        {summary.currentKW > 0 ? `${summary.currentKW} kW active` : 'OFFLINE'}
                      </text>
                    </>
                  )}

                  <rect x={area.x} y={area.y} width={area.w} height={area.h} fill="transparent" />
                  <line x1={area.x + 10} y1={area.y} x2={area.x} y2={area.y} stroke="#334155" strokeWidth={1} />
                  <line x1={area.x} y1={area.y} x2={area.x} y2={area.y + 10} stroke="#334155" strokeWidth={1} />
                  <line x1={area.x + area.w - 10} y1={area.y} x2={area.x + area.w} y2={area.y} stroke="#334155" strokeWidth={1} />
                  <line x1={area.x + area.w} y1={area.y} x2={area.x + area.w} y2={area.y + 10} stroke="#334155" strokeWidth={1} />
                  <line x1={area.x + 10} y1={area.y + area.h} x2={area.x} y2={area.y + area.h} stroke="#334155" strokeWidth={1} />
                  <line x1={area.x} y1={area.y + area.h} x2={area.x} y2={area.y + area.h - 10} stroke="#334155" strokeWidth={1} />
                  <line x1={area.x + area.w - 10} y1={area.y + area.h} x2={area.x + area.w} y2={area.y + area.h} stroke="#334155" strokeWidth={1} />
                  <line x1={area.x + area.w} y1={area.y + area.h} x2={area.x + area.w} y2={area.y + area.h - 10} stroke="#334155" strokeWidth={1} />
                </g>
              );
            })}

            <line x1="30" y1="260" x2="1010" y2="260" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth={1} />
            <line x1="30" y1="455" x2="940" y2="455" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth={1} />
            <text x="936" y="258" fill="#64748b" fontSize="7" fontFamily="monospace">MILLING SECTION</text>
            <text x="924" y="453" fill="#64748b" fontSize="7" fontFamily="monospace">FINISHING SECTION</text>

            {plcs.map((plc) => {
              const pos = plcPositions[plc.id];
              if (!pos) return null;
              const sc = statusColors[plc.status];
              return (
                <g
                  key={plc.id}
                  onMouseEnter={() => {
                    setTooltip({ plc });
                  }}
                  onMouseLeave={() => setTooltip(null)}
                  onClick={() => setSelectedPlc(plc)}
                  style={{ cursor: 'crosshair' }}
                >
                  <circle cx={pos.x} cy={pos.y} r={14} fill={`url(#glow-${plc.status})`} />
                  <circle cx={pos.x} cy={pos.y} r={7} fill="#0f172a" stroke={sc} strokeWidth={1.5} />
                  <circle cx={pos.x} cy={pos.y} r={3} fill={sc} opacity={plc.status === 'offline' ? 0.4 : 1}>
                    {plc.status === 'online' && (
                      <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite" />
                    )}
                  </circle>
                  <text x={pos.x} y={pos.y + 18} textAnchor="middle" fill="#334155" fontSize={7} fontFamily="monospace">
                    {plc.id.replace('PLC-', '')}
                  </text>
                </g>
              );
            })}

            <line x1="30" y1="40" x2="30" y2="240" stroke="#94a3b8" strokeWidth={2} strokeDasharray="none" opacity={0.7} />
            <line x1="1010" y1="40" x2="1010" y2="240" stroke="#94a3b8" strokeWidth={2} opacity={0.7} />

            <g transform="translate(30, 590)">
              <rect x={0} y={-12} width={220} height={16} fill="#f1f5f9" />
              <text x={0} y={0} fill="#64748b" fontSize={8} fontFamily="monospace">ENERGY SCALE:</text>
              {[
                { color: '#64748b', label: '< 2k kWh' },
                { color: '#10b981', label: '2–8k' },
                { color: '#f59e0b', label: '8–15k' },
                { color: '#f97316', label: '15–25k' },
                { color: '#ef4444', label: '> 25k' },
              ].map((e, i) => (
                <g key={i} transform={`translate(${60 + i * 40}, 0)`}>
                  <rect x={0} y={-8} width={12} height={8} fill={e.color} opacity={0.7} />
                  <text x={6} y={6} textAnchor="middle" fill="#64748b" fontSize={6} fontFamily="monospace">{e.label}</text>
                </g>
              ))}
            </g>
          </svg>
        </div>
      </div>

      {tooltip && (
        <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3">
          <p className="text-slate-300 text-xs font-medium">{tooltip.plc.name}</p>
          <p className="text-slate-500 text-xs mt-1">
            {tooltip.plc.id} · {tooltip.plc.area} · {tooltip.plc.status}
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
            <p className="text-slate-400">Power: <span className="text-amber-400">{tooltip.plc.currentPower} kW</span></p>
            <p className="text-slate-400">PF: <span className="text-emerald-400">{tooltip.plc.currentPF > 0 ? tooltip.plc.currentPF.toFixed(3) : '—'}</span></p>
            <p className="text-slate-400">Energy: <span className="text-emerald-400">{tooltip.plc.totalEnergy.toLocaleString()} kWh</span></p>
          </div>
        </div>
      )}

      {selectedArea && (() => {
        const summary = getSummary(selectedArea);
        const areaPlcs = plcs.filter((p) => p.area === selectedArea);
        return (
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-900 font-semibold">{areaLabels[selectedArea]} — Detail View</h3>
              <button onClick={() => setSelectedArea(null)} className="text-slate-500 hover:text-slate-300 text-xs">
                Close ✕
              </button>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              {summary && (
                <>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <p className="text-slate-500 text-xs">Today</p>
                    <p className="text-emerald-400 font-bold text-lg">{summary.todayKWh.toLocaleString()} <span className="text-xs font-normal text-slate-400">kWh</span></p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <p className="text-slate-500 text-xs">Current Demand</p>
                    <p className={`font-bold text-lg ${summary.currentKW > 0 ? 'text-amber-400' : 'text-slate-500'}`}>{summary.currentKW} <span className="text-xs font-normal text-slate-400">kW</span></p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <p className="text-slate-500 text-xs">Power Factor</p>
                    <p className={`font-bold text-lg ${summary.avgPowerFactor >= 0.90 ? 'text-emerald-400' : 'text-amber-400'}`}>{summary.avgPowerFactor > 0 ? summary.avgPowerFactor.toFixed(3) : 'N/A'}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <p className="text-slate-500 text-xs">Peak Demand</p>
                    <p className="text-orange-400 font-bold text-lg">{summary.peakDemandKW} <span className="text-xs font-normal text-slate-400">kW</span></p>
                  </div>
                </>
              )}
            </div>
            <h4 className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">PLCs in this area</h4>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
              {areaPlcs.map((plc) => (
                <div key={plc.id} className="flex items-center gap-3 bg-slate-50 rounded-lg p-3">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: statusColors[plc.status] }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-800 text-xs font-medium truncate">{plc.name}</p>
                    <p className="text-slate-500 text-xs">{plc.ipAddress} · {plc.id}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-xs font-medium ${plc.status === 'offline' ? 'text-slate-500' : 'text-amber-400'}`}>{plc.currentPower} kW</p>
                    <p className="text-slate-500 text-xs">PF: {plc.currentPF > 0 ? plc.currentPF.toFixed(2) : '—'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {selectedPlc && (
        <div className="bg-white border border-emerald-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-900 font-semibold">PLC Detail: {selectedPlc.id}</h3>
            <button onClick={() => setSelectedPlc(null)} className="text-slate-500 hover:text-slate-300 text-xs">
              Close ✕
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-slate-500 text-xs">Name</p>
              <p className="text-slate-900 text-sm font-medium mt-1">{selectedPlc.name}</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-slate-500 text-xs">Status</p>
              <p className="text-sm font-medium mt-1 capitalize text-slate-300">{selectedPlc.status}</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-slate-500 text-xs">Current Power</p>
              <p className="text-amber-400 text-lg font-bold mt-1">{selectedPlc.currentPower} <span className="text-xs font-normal text-slate-400">kW</span></p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-slate-500 text-xs">Power Factor</p>
              <p className="text-emerald-400 text-lg font-bold mt-1">{selectedPlc.currentPF > 0 ? selectedPlc.currentPF.toFixed(3) : '—'}</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-slate-500 text-xs">Total Energy</p>
                    <p className="text-emerald-400 text-lg font-bold mt-1">{selectedPlc.totalEnergy.toLocaleString()} <span className="text-xs font-normal text-slate-400">kWh</span></p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {plcs.slice(0, 4).map((plc) => (
          <div key={plc.id} className="bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-300 transition-colors shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-400 text-xs font-mono">{plc.id}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                plc.status === 'online' ? 'bg-emerald-500/15 text-emerald-400' :
                plc.status === 'warning' ? 'bg-amber-500/15 text-amber-400' :
                'bg-red-500/15 text-red-400'
              }`}>{plc.status}</span>
            </div>
            <p className="text-slate-900 text-sm font-medium">{plc.name}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div>
                <p className="text-slate-500">Power</p>
                <p className="text-amber-400 font-semibold">{plc.currentPower} kW</p>
              </div>
              <div>
                <p className="text-slate-500">PF</p>
                <p className={plc.currentPF >= 0.90 ? 'text-emerald-400 font-semibold' : plc.currentPF > 0 ? 'text-amber-400 font-semibold' : 'text-slate-500'}>
                  {plc.currentPF > 0 ? plc.currentPF.toFixed(3) : '—'}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Voltage</p>
                <p className="text-slate-300">{plc.voltage} V</p>
              </div>
              <div>
                <p className="text-slate-500">Current</p>
                <p className="text-slate-300">{plc.current} A</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h3 className="text-slate-900 font-semibold text-sm mb-3">All PLC Status</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200">
                {['PLC ID', 'Name', 'Area', 'IP Address', 'Status', 'Power (kW)', 'PF', 'Voltage', 'Current', 'Total kWh', 'Last Seen'].map((h) => (
                  <th key={h} className="text-left text-slate-500 font-medium pb-2 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {plcs.map((plc) => (
                <tr key={plc.id} className="hover:bg-slate-100">
                  <td className="py-2 pr-4 font-mono text-slate-400">{plc.id}</td>
                  <td className="py-2 pr-4 text-slate-800">{plc.name}</td>
                  <td className="py-2 pr-4 text-slate-400">{plc.area}</td>
                  <td className="py-2 pr-4 font-mono text-slate-500">{plc.ipAddress}</td>
                  <td className="py-2 pr-4">
                    <span className={`px-1.5 py-0.5 rounded font-medium ${
                      plc.status === 'online' ? 'bg-emerald-500/15 text-emerald-400' :
                      plc.status === 'warning' ? 'bg-amber-500/15 text-amber-400' :
                      'bg-red-500/15 text-red-400'
                    }`}>{plc.status}</span>
                  </td>
                  <td className={`py-2 pr-4 font-medium ${plc.currentPower > 0 ? 'text-amber-400' : 'text-slate-600'}`}>{plc.currentPower || '—'}</td>
                  <td className={`py-2 pr-4 ${plc.currentPF >= 0.90 ? 'text-emerald-400' : plc.currentPF > 0 ? 'text-amber-400' : 'text-slate-600'}`}>{plc.currentPF > 0 ? plc.currentPF.toFixed(3) : '—'}</td>
                  <td className="py-2 pr-4 text-slate-400">{plc.voltage > 0 ? `${plc.voltage} V` : '—'}</td>
                  <td className="py-2 pr-4 text-slate-400">{plc.current > 0 ? `${plc.current} A` : '—'}</td>
                  <td className="py-2 pr-4 text-slate-300">{plc.totalEnergy.toLocaleString()}</td>
                  <td className="py-2 pr-4 text-slate-500 font-mono">{plc.lastSeen.split(' ')[1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
