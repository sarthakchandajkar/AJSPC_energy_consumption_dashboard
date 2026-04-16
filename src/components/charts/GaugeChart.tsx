interface GaugeChartProps {
  value: number;
  min?: number;
  max?: number;
  label?: string;
  unit?: string;
  size?: number;
  thresholds?: { value: number; color: string }[];
}

export default function GaugeChart({
  value,
  min = 0,
  max = 1,
  label,
  unit = '',
  size = 120,
  thresholds,
}: GaugeChartProps) {
  const cx = size / 2;
  const cy = size / 2;
  const r = (size / 2) * 0.72;
  const startAngle = -210;
  const endAngle = 30;
  const totalAngle = endAngle - startAngle;

  const pct = Math.min(1, Math.max(0, (value - min) / (max - min)));
  const fillAngle = startAngle + totalAngle * pct;

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const arcPath = (start: number, end: number, outerR: number, innerR: number) => {
    const s = { x: cx + outerR * Math.cos(toRad(start)), y: cy + outerR * Math.sin(toRad(start)) };
    const e = { x: cx + outerR * Math.cos(toRad(end)), y: cy + outerR * Math.sin(toRad(end)) };
    const si = { x: cx + innerR * Math.cos(toRad(end)), y: cy + innerR * Math.sin(toRad(end)) };
    const ei = { x: cx + innerR * Math.cos(toRad(start)), y: cy + innerR * Math.sin(toRad(start)) };
    const largeArc = end - start > 180 ? 1 : 0;
    return `M${s.x.toFixed(2)},${s.y.toFixed(2)} A${outerR},${outerR} 0 ${largeArc} 1 ${e.x.toFixed(2)},${e.y.toFixed(2)} L${si.x.toFixed(2)},${si.y.toFixed(2)} A${innerR},${innerR} 0 ${largeArc} 0 ${ei.x.toFixed(2)},${ei.y.toFixed(2)} Z`;
  };

  const getColor = () => {
    if (!thresholds) return '#10b981';
    const sorted = [...thresholds].sort((a, b) => a.value - b.value);
    let color = sorted[0]?.color ?? '#10b981';
    for (const t of sorted) {
      if (value >= t.value) color = t.color;
    }
    return color;
  };

  const activeColor = getColor();
  const trackColor = '#1e293b';
  const innerR = r * 0.72;

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size * 0.85}>
        <path d={arcPath(startAngle, endAngle, r, innerR)} fill={trackColor} />
        {pct > 0.01 && (
          <path d={arcPath(startAngle, fillAngle, r, innerR)} fill={activeColor} opacity={0.9} />
        )}
        <text x={cx} y={cy + 4} textAnchor="middle" fill="#0f172a" fontSize={size * 0.16} fontWeight="600">
          {unit === '%' ? `${(value * 100).toFixed(0)}%` : value.toFixed(2)}
        </text>
        {unit !== '%' && (
          <text x={cx} y={cy + size * 0.17} textAnchor="middle" fill="#64748b" fontSize={size * 0.09}>
            {unit}
          </text>
        )}
      </svg>
      {label && <p className="text-slate-700 text-xs mt-1 text-center">{label}</p>}
    </div>
  );
}
