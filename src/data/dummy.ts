import type {
  PLC,
  HourlyReading,
  ProcessOrder,
  AreaEnergySummary,
  PipeSizeEnergy,
  Alert,
  FunctionalArea,
} from '../types';

export const plcs: PLC[] = [
  { id: 'PLC-M1-01', name: 'Mill1 Main Drive', area: 'Mill1', status: 'online', ipAddress: '192.168.1.11', lastSeen: '2026-04-16 14:52:03', currentPower: 1284, currentPF: 0.91, totalEnergy: 48320, voltage: 415, current: 1782, x: 130, y: 120 },
  { id: 'PLC-M1-02', name: 'Mill1 Aux Drive', area: 'Mill1', status: 'online', ipAddress: '192.168.1.12', lastSeen: '2026-04-16 14:52:01', currentPower: 342, currentPF: 0.88, totalEnergy: 12840, voltage: 415, current: 475, x: 210, y: 170 },
  { id: 'PLC-M2-01', name: 'Mill2 Main Drive', area: 'Mill2', status: 'online', ipAddress: '192.168.1.21', lastSeen: '2026-04-16 14:51:58', currentPower: 1540, currentPF: 0.93, totalEnergy: 57210, voltage: 415, current: 2138, x: 390, y: 120 },
  { id: 'PLC-M2-02', name: 'Mill2 Aux Drive', area: 'Mill2', status: 'warning', ipAddress: '192.168.1.22', lastSeen: '2026-04-16 14:48:22', currentPower: 280, currentPF: 0.79, totalEnergy: 10560, voltage: 410, current: 394, x: 470, y: 170 },
  { id: 'PLC-M3-01', name: 'Mill3 Main Drive', area: 'Mill3', status: 'online', ipAddress: '192.168.1.31', lastSeen: '2026-04-16 14:52:00', currentPower: 980, currentPF: 0.90, totalEnergy: 38740, voltage: 415, current: 1361, x: 650, y: 120 },
  { id: 'PLC-M3-02', name: 'Mill3 Aux Drive', area: 'Mill3', status: 'online', ipAddress: '192.168.1.32', lastSeen: '2026-04-16 14:51:55', currentPower: 210, currentPF: 0.87, totalEnergy: 8290, voltage: 415, current: 292, x: 730, y: 170 },
  { id: 'PLC-M4-01', name: 'Mill4 Main Drive', area: 'Mill4', status: 'offline', ipAddress: '192.168.1.41', lastSeen: '2026-04-16 11:22:14', currentPower: 0, currentPF: 0, totalEnergy: 22180, voltage: 0, current: 0, x: 910, y: 120 },
  { id: 'PLC-M4-02', name: 'Mill4 Aux Drive', area: 'Mill4', status: 'offline', ipAddress: '192.168.1.42', lastSeen: '2026-04-16 11:22:18', currentPower: 0, currentPF: 0, totalEnergy: 7840, voltage: 0, current: 0, x: 990, y: 170 },
  { id: 'PLC-BC-01', name: 'Black Coating Line', area: 'BlackCoating', status: 'online', ipAddress: '192.168.2.11', lastSeen: '2026-04-16 14:52:04', currentPower: 384, currentPF: 0.92, totalEnergy: 14320, voltage: 415, current: 533, x: 130, y: 380 },
  { id: 'PLC-HT-01', name: 'Hydrotesting Pump', area: 'Hydrotesting', status: 'online', ipAddress: '192.168.2.21', lastSeen: '2026-04-16 14:51:50', currentPower: 128, currentPF: 0.95, totalEnergy: 4810, voltage: 415, current: 178, x: 380, y: 380 },
  { id: 'PLC-GI-01', name: 'GI Line Furnace', area: 'GI', status: 'warning', ipAddress: '192.168.2.31', lastSeen: '2026-04-16 14:44:12', currentPower: 620, currentPF: 0.83, totalEnergy: 23140, voltage: 412, current: 867, x: 620, y: 380 },
  { id: 'PLC-GI-02', name: 'GI Cooling Tower', area: 'GI', status: 'online', ipAddress: '192.168.2.32', lastSeen: '2026-04-16 14:52:02', currentPower: 145, currentPF: 0.89, totalEnergy: 5420, voltage: 415, current: 201, x: 700, y: 380 },
  { id: 'PLC-PK-01', name: 'Packing Line', area: 'Packing', status: 'online', ipAddress: '192.168.2.41', lastSeen: '2026-04-16 14:51:48', currentPower: 62, currentPF: 0.94, totalEnergy: 2310, voltage: 415, current: 86, x: 910, y: 380 },
  { id: 'PLC-PR-01', name: 'Power Room MCC', area: 'PowerRoom', status: 'online', ipAddress: '192.168.3.11', lastSeen: '2026-04-16 14:52:05', currentPower: 4875, currentPF: 0.89, totalEnergy: 182400, voltage: 11000, current: 256, x: 200, y: 560 },
  { id: 'PLC-SS-01', name: 'Substation Incomer', area: 'Substation', status: 'online', ipAddress: '192.168.3.21', lastSeen: '2026-04-16 14:52:06', currentPower: 4920, currentPF: 0.88, totalEnergy: 185200, voltage: 33000, current: 86, x: 600, y: 560 },
];

const generateHourlyReadings = (baseKW: number, pfBase: number, count = 24): HourlyReading[] => {
  const now = new Date('2026-04-16T14:00:00');
  return Array.from({ length: count }, (_, i) => {
    const ts = new Date(now.getTime() - (count - 1 - i) * 3600000);
    const hour = ts.getHours();
    const peakFactor = hour >= 8 && hour <= 18 ? 1.2 : hour >= 0 && hour <= 5 ? 0.5 : 0.85;
    const noise = 0.85 + Math.random() * 0.3;
    const kW = parseFloat((baseKW * peakFactor * noise).toFixed(1));
    const pf = parseFloat(Math.min(0.99, pfBase + (Math.random() - 0.5) * 0.08).toFixed(3));
    return {
      hour: ts.toISOString().slice(0, 13) + ':00',
      kWh: parseFloat((kW * 1).toFixed(1)),
      kW,
      powerFactor: pf,
    };
  });
};

export const areaHourlyData: Record<string, HourlyReading[]> = {
  Mill1: generateHourlyReadings(1400, 0.90, 24),
  Mill2: generateHourlyReadings(1700, 0.92, 24),
  Mill3: generateHourlyReadings(1100, 0.89, 24),
  Mill4: generateHourlyReadings(400, 0.87, 24),
  BlackCoating: generateHourlyReadings(380, 0.91, 24),
  Hydrotesting: generateHourlyReadings(130, 0.94, 24),
  GI: generateHourlyReadings(700, 0.84, 24),
  Packing: generateHourlyReadings(65, 0.93, 24),
  PowerRoom: generateHourlyReadings(5200, 0.89, 24),
};

export const weeklyData: { day: string; kWh: number; mill1: number; mill2: number; mill3: number; mill4: number }[] = [
  { day: 'Mon', kWh: 98420, mill1: 28400, mill2: 33200, mill3: 24800, mill4: 12020 },
  { day: 'Tue', kWh: 102840, mill1: 29800, mill2: 35100, mill3: 25900, mill4: 12040 },
  { day: 'Wed', kWh: 95120, mill1: 27400, mill2: 32800, mill3: 23200, mill4: 11720 },
  { day: 'Thu', kWh: 104380, mill1: 30200, mill2: 35900, mill3: 26100, mill4: 12180 },
  { day: 'Fri', kWh: 99750, mill1: 28900, mill2: 34400, mill3: 24600, mill4: 11850 },
  { day: 'Sat', kWh: 72340, mill1: 21000, mill2: 24800, mill3: 18200, mill4: 8340 },
  { day: 'Sun', kWh: 48120, mill1: 14200, mill2: 16500, mill3: 12100, mill4: 5320 },
];

export const areaSummaries: AreaEnergySummary[] = [
  { area: 'Mill1', label: 'Mill 1', todayKWh: 28640, weekKWh: 198400, monthKWh: 812400, avgPowerFactor: 0.90, peakDemandKW: 1840, currentKW: 1626 },
  { area: 'Mill2', label: 'Mill 2', todayKWh: 33180, weekKWh: 231200, monthKWh: 948600, avgPowerFactor: 0.92, peakDemandKW: 2120, currentKW: 1820 },
  { area: 'Mill3', label: 'Mill 3', todayKWh: 22460, weekKWh: 157400, monthKWh: 645200, avgPowerFactor: 0.89, peakDemandKW: 1480, currentKW: 1190 },
  { area: 'Mill4', label: 'Mill 4', todayKWh: 4820, weekKWh: 72400, monthKWh: 296800, avgPowerFactor: 0.87, peakDemandKW: 1280, currentKW: 0 },
  { area: 'BlackCoating', label: 'Black Coating', todayKWh: 8240, weekKWh: 57680, monthKWh: 236400, avgPowerFactor: 0.91, peakDemandKW: 520, currentKW: 384 },
  { area: 'Hydrotesting', label: 'Hydrotesting', todayKWh: 2840, weekKWh: 19880, monthKWh: 81400, avgPowerFactor: 0.94, peakDemandKW: 180, currentKW: 128 },
  { area: 'GI', label: 'GI Line', todayKWh: 14820, weekKWh: 103740, monthKWh: 425200, avgPowerFactor: 0.85, peakDemandKW: 840, currentKW: 765 },
  { area: 'Packing', label: 'Packing', todayKWh: 1420, weekKWh: 9940, monthKWh: 40700, avgPowerFactor: 0.93, peakDemandKW: 90, currentKW: 62 },
];

export const pipeSizeEnergy: PipeSizeEnergy[] = [
  { pipeSize: '2"', totalKWh: 128400, totalTonnes: 840, kWhPerTonne: 152.9, orderCount: 24 },
  { pipeSize: '3"', totalKWh: 184200, totalTonnes: 1120, kWhPerTonne: 164.5, orderCount: 18 },
  { pipeSize: '4"', totalKWh: 246800, totalTonnes: 1380, kWhPerTonne: 178.8, orderCount: 22 },
  { pipeSize: '6"', totalKWh: 312400, totalTonnes: 1560, kWhPerTonne: 200.3, orderCount: 15 },
  { pipeSize: '8"', totalKWh: 284600, totalTonnes: 1240, kWhPerTonne: 229.5, orderCount: 12 },
  { pipeSize: '10"', totalKWh: 198400, totalTonnes: 780, kWhPerTonne: 254.4, orderCount: 8 },
  { pipeSize: '12"', totalKWh: 142800, totalTonnes: 520, kWhPerTonne: 274.6, orderCount: 6 },
];

export const processOrders: ProcessOrder[] = [
  { id: 'po-001', poNumber: 'PO-2026-0142', pipeSize: '6"', mill: 'Mill1', startTime: '2026-04-16 06:00', status: 'active', totalTonnes: 120, completedTonnes: 84, totalEnergy: 16824, energyPerTonne: 200.3, customer: 'Arabian Pipes Co.' },
  { id: 'po-002', poNumber: 'PO-2026-0143', pipeSize: '4"', mill: 'Mill2', startTime: '2026-04-16 07:30', status: 'active', totalTonnes: 200, completedTonnes: 148, totalEnergy: 26461, energyPerTonne: 178.8, customer: 'Gulf Steel Industries' },
  { id: 'po-003', poNumber: 'PO-2026-0141', pipeSize: '8"', mill: 'Mill3', startTime: '2026-04-16 05:00', endTime: '2026-04-16 13:45', status: 'completed', totalTonnes: 80, completedTonnes: 80, totalEnergy: 18360, energyPerTonne: 229.5, customer: 'National Petrochemical' },
  { id: 'po-004', poNumber: 'PO-2026-0144', pipeSize: '2"', mill: 'Mill1', startTime: '2026-04-16 09:00', status: 'active', totalTonnes: 180, completedTonnes: 92, totalEnergy: 14064, energyPerTonne: 152.9, customer: 'Delta Construction' },
  { id: 'po-005', poNumber: 'PO-2026-0145', pipeSize: '10"', mill: 'Mill2', startTime: '2026-04-17 06:00', status: 'pending', totalTonnes: 60, completedTonnes: 0, totalEnergy: 0, energyPerTonne: 254.4, customer: 'EPC Global Ltd.' },
  { id: 'po-006', poNumber: 'PO-2026-0140', pipeSize: '3"', mill: 'Mill1', startTime: '2026-04-15 08:00', endTime: '2026-04-15 22:00', status: 'completed', totalTonnes: 160, completedTonnes: 160, totalEnergy: 26320, energyPerTonne: 164.5, customer: 'Techno Build Corp.' },
  { id: 'po-007', poNumber: 'PO-2026-0146', pipeSize: '12"', mill: 'Mill3', startTime: '2026-04-17 08:00', status: 'pending', totalTonnes: 40, completedTonnes: 0, totalEnergy: 0, energyPerTonne: 274.6, customer: 'Saudi Aramco Contractors' },
  { id: 'po-008', poNumber: 'PO-2026-0139', pipeSize: '4"', mill: 'Mill2', startTime: '2026-04-15 06:00', endTime: '2026-04-15 20:30', status: 'completed', totalTonnes: 220, completedTonnes: 220, totalEnergy: 39336, energyPerTonne: 178.8, customer: 'Gulf Steel Industries' },
  { id: 'po-009', poNumber: 'PO-2026-0147', pipeSize: '6"', mill: 'Mill4', startTime: '2026-04-16 10:00', status: 'pending', totalTonnes: 100, completedTonnes: 0, totalEnergy: 0, energyPerTonne: 200.3, customer: 'Arabian Pipes Co.' },
  { id: 'po-010', poNumber: 'PO-2026-0138', pipeSize: '8"', mill: 'Mill1', startTime: '2026-04-14 07:00', endTime: '2026-04-14 18:00', status: 'completed', totalTonnes: 70, completedTonnes: 70, totalEnergy: 16065, energyPerTonne: 229.5, customer: 'National Petrochemical' },
];

export const alerts: Alert[] = [
  { id: 'a1', severity: 'critical', area: 'Mill4', message: 'Mill4 Main Drive PLC offline - No communication for 3h 30m', timestamp: '2026-04-16 11:22:14', acknowledged: false },
  { id: 'a2', severity: 'warning', area: 'Mill2', message: 'Mill2 Aux Drive PLC power factor below threshold (0.79 < 0.85)', timestamp: '2026-04-16 13:48:22', acknowledged: false },
  { id: 'a3', severity: 'warning', area: 'GI', message: 'GI Line Furnace PLC communication intermittent - packet loss 12%', timestamp: '2026-04-16 14:44:12', acknowledged: false },
  { id: 'a4', severity: 'info', area: 'Mill1', message: 'Mill1 peak demand exceeded 1800 kW at 09:42', timestamp: '2026-04-16 09:42:00', acknowledged: true },
  { id: 'a5', severity: 'info', area: 'Substation', message: 'Scheduled maintenance window: April 18, 02:00 - 04:00', timestamp: '2026-04-16 08:00:00', acknowledged: true },
];

export const powerFactorReadings: { area: FunctionalArea; label: string; pf: number; target: number; kVAr: number }[] = [
  { area: 'Mill1', label: 'Mill 1', pf: 0.91, target: 0.90, kVAr: 720 },
  { area: 'Mill2', label: 'Mill 2', pf: 0.93, target: 0.90, kVAr: 540 },
  { area: 'Mill3', label: 'Mill 3', pf: 0.90, target: 0.90, kVAr: 680 },
  { area: 'Mill4', label: 'Mill 4', pf: 0.00, target: 0.90, kVAr: 0 },
  { area: 'BlackCoating', label: 'Black Coating', pf: 0.92, target: 0.90, kVAr: 220 },
  { area: 'Hydrotesting', label: 'Hydrotesting', pf: 0.95, target: 0.90, kVAr: 42 },
  { area: 'GI', label: 'GI Line', pf: 0.83, target: 0.90, kVAr: 480 },
  { area: 'Packing', label: 'Packing', pf: 0.94, target: 0.90, kVAr: 24 },
];

export const monthlyTrend: { month: string; kWh: number }[] = [
  { month: 'Nov', kWh: 2420000 },
  { month: 'Dec', kWh: 2180000 },
  { month: 'Jan', kWh: 2640000 },
  { month: 'Feb', kWh: 2380000 },
  { month: 'Mar', kWh: 2820000 },
  { month: 'Apr', kWh: 1240000 },
];

export const kpiData = {
  todayTotalKWh: 116420,
  weekTotalKWh: 720970,
  monthTotalKWh: 3487200,
  currentDemandKW: 4875,
  peakDemandKW: 5640,
  avgPowerFactor: 0.899,
  activePLCs: 13,
  totalPLCs: 15,
  onlinePLCs: 11,
  warningPLCs: 2,
  offlinePLCs: 2,
  activeOrders: 3,
  co2Equivalent: 58.2,
};
