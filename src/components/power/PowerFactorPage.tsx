import { powerFactorReadings, areaHourlyData, plcs } from '../../data/dummy';
import GaugeChart from '../charts/GaugeChart';
import LineChart from '../charts/LineChart';

const pfThresholds = [
  { value: 0, color: '#ef4444' },
  { value: 0.80, color: '#f59e0b' },
  { value: 0.90, color: '#10b981' },
];

export default function PowerFactorPage() {
  const mill1Hourly = areaHourlyData['Mill1'] ?? [];
  const mill2Hourly = areaHourlyData['Mill2'] ?? [];

  const pfTrendData = mill1Hourly.map((r, i) => ({
    label: new Date(r.hour).getHours() + 'h',
    value: r.powerFactor,
    value2: mill2Hourly[i]?.powerFactor ?? 0,
  }));

  const activePFReadings = powerFactorReadings.filter((r) => r.pf > 0);
  const plantAvgPF = activePFReadings.reduce((a, b) => a + b.pf, 0) / activePFReadings.length;

  const lowPFAreas = powerFactorReadings.filter((r) => r.pf > 0 && r.pf < r.target);

  const totalKVAr = powerFactorReadings.reduce((a, b) => a + b.kVAr, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-slate-500 text-xs">Plant Average PF</p>
          <p className={`text-2xl font-bold mt-1 ${plantAvgPF >= 0.90 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {plantAvgPF.toFixed(3)}
          </p>
          <p className="text-slate-400 text-xs">Target: ≥ 0.90</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-slate-500 text-xs">Areas Below Target</p>
          <p className="text-2xl font-bold text-amber-400 mt-1">{lowPFAreas.length}</p>
          <p className="text-slate-400 text-xs">require correction</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-slate-500 text-xs">Total Reactive Power</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">{totalKVAr.toLocaleString()}</p>
          <p className="text-slate-400 text-xs">kVAr</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-slate-500 text-xs">Est. PF Penalty</p>
          <p className="text-2xl font-bold text-red-400 mt-1">OMR 12,480</p>
          <p className="text-slate-400 text-xs">this month</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h2 className="text-slate-900 font-semibold text-sm mb-1">Power Factor — All Areas</h2>
        <p className="text-slate-500 text-xs mb-5">Target PF ≥ 0.90 (green zone)</p>
        <div className="grid grid-cols-4 gap-6">
          {powerFactorReadings.map((r) => (
            <div key={r.area} className="flex flex-col items-center">
              {r.pf > 0 ? (
                <GaugeChart
                  value={r.pf}
                  min={0.6}
                  max={1.0}
                  label={r.label}
                  size={130}
                  thresholds={pfThresholds}
                />
              ) : (
                <div className="w-[130px] h-[111px] flex flex-col items-center justify-center">
                  <div className="text-slate-600 text-2xl font-bold">N/A</div>
                  <p className="text-slate-500 text-xs mt-2">{r.label}</p>
                </div>
              )}
              <div className="mt-1 text-center">
                <span className="text-xs font-semibold text-slate-900">
                  {r.pf > 0 ? r.pf.toFixed(3) : 'Offline'}
                </span>
                {r.pf > 0 && r.pf < r.target && (
                  <span className="block text-red-400 text-xs">Below target</span>
                )}
                <div className="text-slate-500 text-xs">{r.kVAr} kVAr</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-slate-900 font-semibold text-sm">Power Factor Trend — 24h</h2>
            <p className="text-slate-500 text-xs">Mill 1 vs Mill 2</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5"><div className="w-3 h-1 bg-emerald-400 rounded" /><span className="text-slate-400">Mill 1</span></div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-1 bg-amber-400 rounded" style={{ borderTop: '1px dashed' }} /><span className="text-slate-400">Mill 2 (dashed)</span></div>
          </div>
        </div>
        <LineChart
          data={pfTrendData}
          height={200}
          color="#10b981"
          color2="#f59e0b"
          label2="Mill2"
          showArea
        />
        <div className="mt-2 border-t border-dashed border-slate-700/50 pt-2 flex items-center gap-2">
          <div className="w-full h-px border-t border-dashed border-slate-600/60 relative">
            <div className="absolute right-0 -top-2.5 text-slate-600 text-xs">0.90 target</div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h2 className="text-slate-900 font-semibold text-sm mb-3">PLC-Level Power Factor</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                {['PLC', 'Name', 'Area', 'Power Factor', 'vs Target', 'kVAr', 'Voltage (V)', 'Current (A)', 'Active Power (kW)', 'Status'].map((h) => (
                  <th key={h} className="text-left text-slate-500 text-xs font-medium pb-3 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {plcs.map((plc) => {
                const target = 0.90;
                const diff = plc.currentPF > 0 ? plc.currentPF - target : null;
                return (
                  <tr key={plc.id} className="hover:bg-slate-100">
                    <td className="py-2.5 pr-4 font-mono text-xs text-slate-500">{plc.id}</td>
                    <td className="py-2.5 pr-4 text-slate-800 text-xs">{plc.name}</td>
                    <td className="py-2.5 pr-4 text-slate-400 text-xs">{plc.area}</td>
                    <td className="py-2.5 pr-4">
                      <span className={`text-xs font-semibold ${plc.currentPF >= 0.90 ? 'text-emerald-400' : plc.currentPF > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                        {plc.currentPF > 0 ? plc.currentPF.toFixed(3) : '—'}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-xs">
                      {diff !== null ? (
                        <span className={diff >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                          {diff >= 0 ? '+' : ''}{diff.toFixed(3)}
                        </span>
                      ) : <span className="text-slate-600">—</span>}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-400 text-xs">
                      {plc.currentPower > 0 ? Math.round(plc.currentPower * Math.tan(Math.acos(plc.currentPF))) : '—'}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-400 text-xs">{plc.voltage > 0 ? plc.voltage : '—'}</td>
                    <td className="py-2.5 pr-4 text-slate-400 text-xs">{plc.current > 0 ? plc.current : '—'}</td>
                    <td className={`py-2.5 pr-4 text-xs font-medium ${plc.currentPower > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                      {plc.currentPower > 0 ? plc.currentPower : '—'}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span className={`text-xs px-1.5 py-0.5 rounded ${
                        plc.status === 'online' ? 'bg-emerald-500/15 text-emerald-400' :
                        plc.status === 'warning' ? 'bg-amber-500/15 text-amber-400' :
                        'bg-red-500/15 text-red-400'
                      }`}>{plc.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h2 className="text-slate-900 font-semibold text-sm mb-3">Power Factor Correction Recommendations</h2>
        <div className="space-y-3">
          {powerFactorReadings.filter((r) => r.pf > 0 && r.pf < r.target).map((r) => {
            const kVArNeeded = Math.round(r.kVAr * ((1 / r.pf) - (1 / r.target)));
            return (
              <div key={r.area} className="flex items-start gap-4 bg-amber-500/8 border border-amber-500/20 rounded-lg p-4">
                <div className="w-2 h-2 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-amber-300 text-sm font-medium">{r.label}</p>
                    <span className="text-amber-400 text-xs">PF: {r.pf.toFixed(3)} (target: {r.target.toFixed(2)})</span>
                  </div>
                  <p className="text-slate-400 text-xs mt-1">
                    Install approx. <span className="text-white font-medium">{kVArNeeded} kVAr</span> of capacitor bank to improve power factor to target level.
                    Current reactive power: <span className="text-white font-medium">{r.kVAr} kVAr</span>.
                  </p>
                </div>
              </div>
            );
          })}
          {powerFactorReadings.filter((r) => r.pf >= r.target).map((r) => (
            <div key={r.area} className="flex items-center gap-3 bg-emerald-500/8 border border-emerald-500/20 rounded-lg px-4 py-3">
              <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <p className="text-emerald-300 text-sm">{r.label}</p>
              <span className="text-emerald-400 text-xs ml-auto">PF: {r.pf.toFixed(3)} — Within target</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
