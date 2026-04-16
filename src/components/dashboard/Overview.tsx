import { Zap, Activity, Server, Cpu, AlertTriangle, CheckCircle, XCircle, Clock } from 'lucide-react';
import KPICard from './KPICard';
import BarChart from '../charts/BarChart';
import LineChart from '../charts/LineChart';
import { kpiData, areaSummaries, areaHourlyData, alerts } from '../../data/dummy';

const totalHourlyData = areaHourlyData['PowerRoom'];

export default function Overview() {
  const hourlyChartData = totalHourlyData.map((r) => ({
    label: new Date(r.hour).getHours() + 'h',
    value: r.kWh,
  }));

  const millBarData = [
    { label: 'Mill 1', value: areaSummaries[0].todayKWh, color: '#10b981' },
    { label: 'Mill 2', value: areaSummaries[1].todayKWh, color: '#06b6d4' },
    { label: 'Mill 3', value: areaSummaries[2].todayKWh, color: '#8b5cf6' },
    { label: 'Mill 4', value: areaSummaries[3].todayKWh, color: '#64748b' },
    { label: 'BC', value: areaSummaries[4].todayKWh, color: '#f59e0b' },
    { label: 'HT', value: areaSummaries[5].todayKWh, color: '#10b981' },
    { label: 'GI', value: areaSummaries[6].todayKWh, color: '#f97316' },
    { label: 'Pack', value: areaSummaries[7].todayKWh, color: '#6366f1' },
  ];

  const pfTrendData = totalHourlyData.map((r) => ({
    label: new Date(r.hour).getHours() + 'h',
    value: r.powerFactor,
  }));

  const unack = alerts.filter((a) => !a.acknowledged);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Today's Consumption"
          value={kpiData.todayTotalKWh.toLocaleString()}
          unit="kWh"
          change={4.2}
          icon={<Zap size={20} />}
          iconBg="bg-emerald-500/15"
          accent="text-emerald-400"
          subtitle="As of 14:52"
        />
        <KPICard
          title="Current Demand"
          value={kpiData.currentDemandKW.toLocaleString()}
          unit="kW"
          change={-2.1}
          icon={<Activity size={20} />}
          iconBg="bg-amber-500/15"
          accent="text-amber-400"
          subtitle={`Peak today: ${kpiData.peakDemandKW.toLocaleString()} kW`}
        />
        <KPICard
          title="Avg Power Factor"
          value={kpiData.avgPowerFactor.toFixed(3)}
          change={-0.4}
          icon={<Cpu size={20} />}
          iconBg="bg-emerald-500/15"
          accent="text-emerald-400"
          subtitle="Target: ≥ 0.90"
        />
        <KPICard
          title="PLC Status"
          value={`${kpiData.onlinePLCs}/${kpiData.totalPLCs}`}
          icon={<Server size={20} />}
          iconBg="bg-slate-500/15"
          accent="text-slate-300"
          subtitle={`${kpiData.warningPLCs} warning · ${kpiData.offlinePLCs} offline`}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="This Week"
          value={kpiData.weekTotalKWh.toLocaleString()}
          unit="kWh"
          change={1.8}
          icon={<Zap size={20} />}
          iconBg="bg-cyan-500/15"
          accent="text-cyan-400"
        />
        <KPICard
          title="This Month"
          value={kpiData.monthTotalKWh.toLocaleString()}
          unit="kWh"
          change={6.2}
          icon={<Zap size={20} />}
          iconBg="bg-orange-500/15"
          accent="text-orange-400"
        />
        <KPICard
          title="Active Orders"
          value={String(kpiData.activeOrders)}
          icon={<Clock size={20} />}
          iconBg="bg-violet-500/15"
          accent="text-violet-400"
          subtitle="3 pending"
        />
        <KPICard
          title="CO₂ Equivalent"
          value={kpiData.co2Equivalent.toFixed(1)}
          unit="tonnes"
          icon={<Activity size={20} />}
          iconBg="bg-green-500/15"
          accent="text-green-400"
          subtitle="Today's estimate"
        />
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-slate-900 font-semibold text-sm">24-Hour Energy Consumption</h2>
              <p className="text-slate-500 text-xs mt-0.5">Plant-wide total (kWh/hour)</p>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-slate-400 text-xs">kWh</span>
            </div>
          </div>
          <LineChart
            data={hourlyChartData.map((d) => ({ label: d.label, value: d.value }))}
            height={180}
            color="#10b981"
            unit=""
            showArea
          />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-slate-900 font-semibold text-sm mb-1">Power Factor Trend</h2>
          <p className="text-slate-500 text-xs mb-4">24h plant average</p>
          <LineChart
            data={pfTrendData}
            height={180}
            color="#10b981"
            unit=""
            showArea
          />
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-slate-500">Current</span>
            <span className="text-emerald-400 font-semibold">{kpiData.avgPowerFactor.toFixed(3)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-slate-900 font-semibold text-sm">Today's Consumption by Area</h2>
              <p className="text-slate-500 text-xs">kWh as of 14:52</p>
            </div>
          </div>
          <BarChart data={millBarData} height={180} />
          <div className="mt-3 grid grid-cols-4 gap-2">
            {millBarData.map((b) => (
              <div key={b.label} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ background: b.color }} />
                <span className="text-slate-500 text-xs">{b.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-slate-900 font-semibold text-sm mb-1">Active Alerts</h2>
          <p className="text-slate-500 text-xs mb-4">{unack.length} unacknowledged</p>
          <div className="space-y-3">
            {alerts.slice(0, 5).map((a) => (
              <div key={a.id} className={`flex gap-3 p-3 rounded-lg border ${
                a.severity === 'critical' ? 'bg-red-500/8 border-red-500/20' :
                a.severity === 'warning' ? 'bg-amber-500/8 border-amber-500/20' :
                'bg-slate-600/30 border-slate-500/30'
              }`}>
                {a.severity === 'critical' ? (
                  <XCircle size={14} className="text-red-400 mt-0.5 shrink-0" />
                ) : a.severity === 'warning' ? (
                  <AlertTriangle size={14} className="text-amber-400 mt-0.5 shrink-0" />
                ) : (
                  <CheckCircle size={14} className="text-slate-300 mt-0.5 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="text-slate-800 text-xs leading-snug">{a.message}</p>
                  <p className="text-slate-500 text-xs mt-1">{a.area} · {a.timestamp.split(' ')[1]}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h2 className="text-slate-900 font-semibold text-sm mb-4">Area Consumption Summary</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left text-slate-500 text-xs font-medium pb-3">Area</th>
                <th className="text-right text-slate-500 text-xs font-medium pb-3">Today (kWh)</th>
                <th className="text-right text-slate-500 text-xs font-medium pb-3">This Week (kWh)</th>
                <th className="text-right text-slate-500 text-xs font-medium pb-3">Current (kW)</th>
                <th className="text-right text-slate-500 text-xs font-medium pb-3">Power Factor</th>
                <th className="text-right text-slate-500 text-xs font-medium pb-3">Peak (kW)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {areaSummaries.map((s) => (
                <tr key={s.area} className="hover:bg-slate-100 transition-colors">
                  <td className="py-3 text-slate-800 font-medium">{s.label}</td>
                  <td className="py-3 text-right text-slate-800">{s.todayKWh.toLocaleString()}</td>
                  <td className="py-3 text-right text-slate-400">{s.weekKWh.toLocaleString()}</td>
                  <td className={`py-3 text-right font-medium ${s.currentKW > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                    {s.currentKW.toLocaleString()}
                  </td>
                  <td className="py-3 text-right">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      s.avgPowerFactor >= 0.90 ? 'bg-emerald-500/15 text-emerald-400' :
                      s.avgPowerFactor > 0 ? 'bg-amber-500/15 text-amber-400' :
                      'bg-slate-700 text-slate-500'
                    }`}>
                      {s.avgPowerFactor > 0 ? s.avgPowerFactor.toFixed(3) : 'N/A'}
                    </span>
                  </td>
                  <td className="py-3 text-right text-slate-400">{s.peakDemandKW.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-300">
                <td className="py-3 text-slate-900 font-semibold text-xs uppercase tracking-wide">Total</td>
                <td className="py-3 text-right text-emerald-400 font-semibold">
                  {areaSummaries.reduce((a, s) => a + s.todayKWh, 0).toLocaleString()}
                </td>
                <td className="py-3 text-right text-slate-300 font-semibold">
                  {areaSummaries.reduce((a, s) => a + s.weekKWh, 0).toLocaleString()}
                </td>
                <td className="py-3 text-right text-amber-400 font-semibold">
                  {areaSummaries.reduce((a, s) => a + s.currentKW, 0).toLocaleString()}
                </td>
                <td className="py-3 text-right text-slate-400">—</td>
                <td className="py-3 text-right text-slate-400">—</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
