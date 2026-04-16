import { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { areaSummaries, processOrders } from '../../data/dummy';
import type { FunctionalArea, Mill, PipeSize } from '../../types';

type StatusFilter = 'all' | 'active' | 'completed' | 'pending';

interface ReportRow {
  id: string;
  date: string;
  poNumber: string;
  mill: Mill;
  area: FunctionalArea;
  pipeSize: PipeSize;
  status: 'active' | 'completed' | 'pending';
  customer: string;
  tonnes: number;
  totalEnergyKWh: number;
  energyPerTonneKWh: number;
  powerFactor: number;
}

const millToArea: Record<Mill, FunctionalArea> = {
  Mill1: 'Mill1',
  Mill2: 'Mill2',
  Mill3: 'Mill3',
  Mill4: 'Mill4',
};

const pad2 = (value: number) => String(value).padStart(2, '0');

function toDateValue(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function extractDateTime(startTime: string) {
  const [date = '', time = '00:00'] = startTime.split(' ');
  return { date, time };
}

const reportRows: ReportRow[] = processOrders.map((order) => {
  const area = millToArea[order.mill];
  const summary = areaSummaries.find((item) => item.area === area);
  return {
    id: order.id,
    date: extractDateTime(order.startTime).date,
    poNumber: order.poNumber,
    mill: order.mill,
    area,
    pipeSize: order.pipeSize,
    status: order.status,
    customer: order.customer,
    tonnes: order.completedTonnes,
    totalEnergyKWh: order.totalEnergy,
    energyPerTonneKWh: order.energyPerTonne,
    powerFactor: summary?.avgPowerFactor ?? 0,
  };
});

export default function ReportsPage() {
  const today = toDateValue(new Date());
  const [dateFrom, setDateFrom] = useState('2026-04-14');
  const [dateTo, setDateTo] = useState(today);
  const [poSearch, setPoSearch] = useState('');
  const [selectedMill, setSelectedMill] = useState<Mill | 'all'>('all');
  const [selectedArea, setSelectedArea] = useState<FunctionalArea | 'all'>('all');
  const [selectedSize, setSelectedSize] = useState<PipeSize | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>('all');

  const mills: (Mill | 'all')[] = ['all', 'Mill1', 'Mill2', 'Mill3', 'Mill4'];
  const areas: (FunctionalArea | 'all')[] = [
    'all',
    'Mill1',
    'Mill2',
    'Mill3',
    'Mill4',
    'BlackCoating',
    'Hydrotesting',
    'GI',
    'Packing',
    'PowerRoom',
    'Substation',
  ];
  const sizes: (PipeSize | 'all')[] = ['all', '2"', '3"', '4"', '6"', '8"', '10"', '12"'];
  const statuses: StatusFilter[] = ['all', 'active', 'completed', 'pending'];

  const filteredRows = useMemo(
    () =>
      reportRows.filter((row) => {
        if (dateFrom && row.date < dateFrom) return false;
        if (dateTo && row.date > dateTo) return false;
        if (selectedMill !== 'all' && row.mill !== selectedMill) return false;
        if (selectedArea !== 'all' && row.area !== selectedArea) return false;
        if (selectedSize !== 'all' && row.pipeSize !== selectedSize) return false;
        if (selectedStatus !== 'all' && row.status !== selectedStatus) return false;
        if (poSearch && !row.poNumber.toLowerCase().includes(poSearch.toLowerCase().trim())) return false;
        return true;
      }),
    [dateFrom, dateTo, selectedMill, selectedArea, selectedSize, selectedStatus, poSearch],
  );

  const summary = useMemo(() => {
    const totalEnergyKWh = filteredRows.reduce((acc, row) => acc + row.totalEnergyKWh, 0);
    const totalTonnes = filteredRows.reduce((acc, row) => acc + row.tonnes, 0);
    const avgPF =
      filteredRows.length > 0
        ? filteredRows.reduce((acc, row) => acc + row.powerFactor, 0) / filteredRows.length
        : 0;
    const avgIntensity = totalTonnes > 0 ? totalEnergyKWh / totalTonnes : 0;
    return { totalEnergyKWh, totalTonnes, avgPF, avgIntensity };
  }, [filteredRows]);

  const exportToExcel = () => {
    const reportData = filteredRows.map((row) => ({
      Date: row.date,
      'Process Order': row.poNumber,
      Mill: row.mill,
      Area: row.area,
      'Pipe Size': row.pipeSize,
      Status: row.status,
      Customer: row.customer,
      Tonnes: row.tonnes,
      'Total Energy (kWh)': row.totalEnergyKWh,
      'Energy Intensity (kWh/tonne)': Number(row.energyPerTonneKWh.toFixed(1)),
      'Power Factor': Number(row.powerFactor.toFixed(3)),
    }));

    const appliedFilters = [
      { Filter: 'Generated At', Value: new Date().toISOString() },
      { Filter: 'From Date', Value: dateFrom || 'All' },
      { Filter: 'To Date', Value: dateTo || 'All' },
      { Filter: 'PO Search', Value: poSearch || 'All' },
      { Filter: 'Mill', Value: selectedMill },
      { Filter: 'Area', Value: selectedArea },
      { Filter: 'Pipe Size', Value: selectedSize },
      { Filter: 'Status', Value: selectedStatus },
      { Filter: 'Rows', Value: String(filteredRows.length) },
      { Filter: 'Total Energy (kWh)', Value: summary.totalEnergyKWh.toFixed(1) },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(reportData), 'Energy Report');
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(appliedFilters), 'Report Metadata');
    XLSX.writeFile(workbook, `steel-energy-report-${toDateValue(new Date())}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-slate-500 text-xs">Rows in Report</p>
          <p className="text-2xl font-bold text-slate-200 mt-1">{filteredRows.length}</p>
          <p className="text-slate-400 text-xs">filtered records</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-slate-500 text-xs">Total Energy</p>
          <p className="text-2xl font-bold text-amber-400 mt-1">{summary.totalEnergyKWh.toLocaleString()}</p>
          <p className="text-slate-400 text-xs">kWh</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-slate-500 text-xs">Avg Intensity</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">{summary.avgIntensity.toFixed(1)}</p>
          <p className="text-slate-400 text-xs">kWh/tonne</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-slate-500 text-xs">Avg Power Factor</p>
          <p className={`text-2xl font-bold mt-1 ${summary.avgPF >= 0.9 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {summary.avgPF > 0 ? summary.avgPF.toFixed(3) : 'N/A'}
          </p>
          <p className="text-slate-400 text-xs">target &gt;= 0.90</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-slate-900 font-semibold text-sm">Report Filters</h2>
          <button
            onClick={exportToExcel}
            className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-medium px-3 py-2 rounded-lg transition-colors"
          >
            Export Excel (.xlsx)
          </button>
        </div>
        <div className="grid grid-cols-4 gap-3">
          <div>
            <p className="text-slate-500 text-xs mb-1.5">From Date</p>
            <input
              type="date"
              value={dateFrom}
              onChange={(event) => setDateFrom(event.target.value)}
              className="w-full bg-slate-100 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500/50"
            />
          </div>
          <div>
            <p className="text-slate-500 text-xs mb-1.5">To Date</p>
            <input
              type="date"
              value={dateTo}
              onChange={(event) => setDateTo(event.target.value)}
              className="w-full bg-slate-100 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500/50"
            />
          </div>
          <div>
            <p className="text-slate-500 text-xs mb-1.5">PO Number</p>
            <input
              type="text"
              value={poSearch}
              placeholder="PO-2026-0142"
              onChange={(event) => setPoSearch(event.target.value)}
              className="w-full bg-slate-100 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50"
            />
          </div>
          <div>
            <p className="text-slate-500 text-xs mb-1.5">Status</p>
            <select
              value={selectedStatus}
              onChange={(event) => setSelectedStatus(event.target.value as StatusFilter)}
              className="w-full bg-slate-100 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500/50"
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status === 'all' ? 'All' : status}
                </option>
              ))}
            </select>
          </div>
          <div>
            <p className="text-slate-500 text-xs mb-1.5">Mill</p>
            <select
              value={selectedMill}
              onChange={(event) => setSelectedMill(event.target.value as Mill | 'all')}
              className="w-full bg-slate-100 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500/50"
            >
              {mills.map((mill) => (
                <option key={mill} value={mill}>
                  {mill === 'all' ? 'All Mills' : mill}
                </option>
              ))}
            </select>
          </div>
          <div>
            <p className="text-slate-500 text-xs mb-1.5">Area</p>
            <select
              value={selectedArea}
              onChange={(event) => setSelectedArea(event.target.value as FunctionalArea | 'all')}
              className="w-full bg-slate-100 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500/50"
            >
              {areas.map((area) => (
                <option key={area} value={area}>
                  {area === 'all' ? 'All Areas' : area}
                </option>
              ))}
            </select>
          </div>
          <div>
            <p className="text-slate-500 text-xs mb-1.5">Pipe Size</p>
            <select
              value={selectedSize}
              onChange={(event) => setSelectedSize(event.target.value as PipeSize | 'all')}
              className="w-full bg-slate-100 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500/50"
            >
              {sizes.map((size) => (
                <option key={size} value={size}>
                  {size === 'all' ? 'All Pipe Sizes' : size}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h2 className="text-slate-900 font-semibold text-sm mb-3">Filtered Report Preview</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                {[
                  'Date',
                  'PO',
                  'Mill',
                  'Area',
                  'Pipe Size',
                  'Status',
                  'Tonnes',
                  'Total kWh',
                  'kWh/tonne',
                  'Power Factor',
                ].map((header) => (
                  <th key={header} className="text-left text-slate-500 text-xs font-medium pb-3 pr-4">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-100">
                  <td className="py-2.5 pr-4 text-slate-400 text-xs">{row.date}</td>
                  <td className="py-2.5 pr-4 text-slate-800 font-mono text-xs">{row.poNumber}</td>
                  <td className="py-2.5 pr-4 text-slate-400 text-xs">{row.mill}</td>
                  <td className="py-2.5 pr-4 text-slate-400 text-xs">{row.area}</td>
                  <td className="py-2.5 pr-4 text-slate-800 text-xs">{row.pipeSize}</td>
                  <td className="py-2.5 pr-4 text-xs">
                    <span
                      className={`px-2 py-0.5 rounded-full ${
                        row.status === 'active'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : row.status === 'completed'
                            ? 'bg-slate-600/40 text-slate-200'
                            : 'bg-slate-700 text-slate-400'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-slate-800 text-xs">{row.tonnes}</td>
                  <td className="py-2.5 pr-4 text-amber-400 text-xs font-medium">{row.totalEnergyKWh.toLocaleString()}</td>
                  <td className="py-2.5 pr-4 text-slate-800 text-xs">{row.energyPerTonneKWh.toFixed(1)}</td>
                  <td className="py-2.5 pr-4 text-xs">
                    <span className={row.powerFactor >= 0.9 ? 'text-emerald-400' : 'text-amber-400'}>
                      {row.powerFactor.toFixed(3)}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-500 text-sm">
                    No report rows found for the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
