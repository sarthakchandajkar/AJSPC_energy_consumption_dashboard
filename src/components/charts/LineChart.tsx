interface DataPoint {
  label: string;
  value: number;
  value2?: number;
}

interface LineChartProps {
  data: DataPoint[];
  height?: number;
  color?: string;
  color2?: string;
  unit?: string;
  label2?: string;
  showArea?: boolean;
  showDots?: boolean;
}

function buildPath(points: { x: number; y: number }[]): string {
  if (points.length < 2) return '';
  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');
}

function buildArea(points: { x: number; y: number }[], height: number): string {
  if (points.length < 2) return '';
  const pathD = buildPath(points);
  return `${pathD} L${points[points.length - 1].x.toFixed(1)},${height} L${points[0].x.toFixed(1)},${height} Z`;
}

export default function LineChart({
  data,
  height = 180,
  color = '#10b981',
  color2 = '#f59e0b',
  unit = '',
  label2,
  showArea = true,
  showDots = false,
}: LineChartProps) {
  const W = 600;
  const H = height;
  const padX = 40;
  const padY = 24;
  const chartW = W - padX * 2;
  const chartH = H - padY * 2 - 20;

  const values = data.map((d) => d.value);
  const values2 = label2 ? data.map((d) => d.value2 ?? 0) : [];
  const allVals = [...values, ...values2].filter(Boolean);
  const min = Math.min(...allVals) * 0.9;
  const max = Math.max(...allVals) * 1.1;
  const range = max - min || 1;

  const toY = (v: number) => padY + chartH - ((v - min) / range) * chartH;
  const toX = (i: number) => padX + (i / (data.length - 1)) * chartW;

  const points1 = data.map((d, i) => ({ x: toX(i), y: toY(d.value) }));
  const points2 = label2 ? data.map((d, i) => ({ x: toX(i), y: toY(d.value2 ?? 0) })) : [];

  const ticks = 4;
  const tickStep = range / ticks;

  const labelStep = Math.max(1, Math.floor(data.length / 8));

  return (
    <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} className="w-full">
      <defs>
        <linearGradient id={`area-grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id={`area-grad2-${color2.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color2} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color2} stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {Array.from({ length: ticks + 1 }, (_, i) => {
        const v = min + tickStep * i;
        const y = toY(v);
        return (
          <g key={i}>
            <line x1={padX} y1={y} x2={W - padX} y2={y} stroke="#1e293b" strokeWidth={1} />
            <text x={padX - 4} y={y + 4} textAnchor="end" fill="#475569" fontSize={9}>
              {v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v.toFixed(0)}
              {unit}
            </text>
          </g>
        );
      })}

      {data.map((d, i) => {
        if (i % labelStep !== 0 && i !== data.length - 1) return null;
        return (
          <text key={i} x={toX(i)} y={H - 4} textAnchor="middle" fill="#475569" fontSize={9}>
            {d.label}
          </text>
        );
      })}

      {showArea && points1.length > 1 && (
        <path
          d={buildArea(points1, H - 20)}
          fill={`url(#area-grad-${color.replace('#', '')})`}
        />
      )}
      {showArea && points2.length > 1 && (
        <path
          d={buildArea(points2, H - 20)}
          fill={`url(#area-grad2-${color2.replace('#', '')})`}
        />
      )}

      {points1.length > 1 && (
        <path d={buildPath(points1)} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      )}
      {points2.length > 1 && (
        <path d={buildPath(points2)} fill="none" stroke={color2} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 2" />
      )}

      {showDots &&
        points1.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={3} fill={color} />
        ))}
    </svg>
  );
}
