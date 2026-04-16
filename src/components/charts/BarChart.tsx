interface BarChartProps {
  data: { label: string; value: number; color?: string }[];
  height?: number;
  unit?: string;
  showValues?: boolean;
}

export default function BarChart({ data, height = 180, unit = '', showValues = true }: BarChartProps) {
  const max = Math.max(...data.map((d) => d.value));
  const padded = max * 1.1;

  return (
    <div className="w-full">
      <svg width="100%" height={height} viewBox={`0 0 ${data.length * 60} ${height}`} preserveAspectRatio="none">
        {data.map((d, i) => {
          const barH = (d.value / padded) * (height - 40);
          const x = i * 60 + 8;
          const y = height - 28 - barH;
          const color = d.color ?? '#10b981';
          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={44}
                height={barH}
                rx={3}
                fill={color}
                opacity={0.85}
                className="transition-all duration-300"
              />
              <rect x={x} y={y} width={44} height={3} rx={2} fill={color} opacity={1} />
              {showValues && (
                <text
                  x={x + 22}
                  y={y - 4}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize={9}
                >
                  {d.value >= 1000 ? `${(d.value / 1000).toFixed(1)}k` : d.value}
                  {unit}
                </text>
              )}
              <text
                x={x + 22}
                y={height - 8}
                textAnchor="middle"
                fill="#64748b"
                fontSize={9}
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
