export type Mill = 'Mill1' | 'Mill2' | 'Mill3' | 'Mill4';
export type PipeSize = '2"' | '3"' | '4"' | '6"' | '8"' | '10"' | '12"';
export type FunctionalArea =
  | 'Mill1'
  | 'Mill2'
  | 'Mill3'
  | 'Mill4'
  | 'BlackCoating'
  | 'Hydrotesting'
  | 'GI'
  | 'Packing'
  | 'PowerRoom'
  | 'Substation';

export type PLCStatus = 'online' | 'offline' | 'warning';

export interface PLC {
  id: string;
  name: string;
  area: FunctionalArea;
  status: PLCStatus;
  ipAddress: string;
  lastSeen: string;
  currentPower: number;
  currentPF: number;
  totalEnergy: number;
  voltage: number;
  current: number;
  x: number;
  y: number;
}

export interface EnergyReading {
  timestamp: string;
  area: FunctionalArea;
  kWh: number;
  kW: number;
  powerFactor: number;
  voltage: number;
  current: number;
}

export interface HourlyReading {
  hour: string;
  kWh: number;
  kW: number;
  powerFactor: number;
}

export interface ProcessOrder {
  id: string;
  poNumber: string;
  pipeSize: PipeSize;
  mill: Mill;
  startTime: string;
  endTime?: string;
  status: 'active' | 'completed' | 'pending';
  totalTonnes: number;
  completedTonnes: number;
  totalEnergy: number;
  energyPerTonne: number;
  customer: string;
}

export interface AreaEnergySummary {
  area: FunctionalArea;
  label: string;
  todayKWh: number;
  weekKWh: number;
  monthKWh: number;
  avgPowerFactor: number;
  peakDemandKW: number;
  currentKW: number;
}

export interface PipeSizeEnergy {
  pipeSize: PipeSize;
  totalKWh: number;
  totalTonnes: number;
  kWhPerTonne: number;
  orderCount: number;
}

export interface Alert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  area: FunctionalArea;
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

export type Page =
  | 'overview'
  | 'plant-map'
  | 'mills'
  | 'product-analysis'
  | 'area-analysis'
  | 'process-orders'
  | 'power-factor'
  | 'reports';
