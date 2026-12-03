import { useId } from "react";

export function EnergyChart({
  data,
  ariaLabel,
}: {
  data: readonly { label: string; value: number }[];
  ariaLabel: string;
}) {
  const id = useId().replaceAll(":", "");
  const width = 800;
  const height = 270;
  const paddingX = 30;
  const paddingTop = 24;
  const baseline = 224;
  const maxValue = Math.max(...data.map((point) => point.value)) * 1.15;
  const step = (width - paddingX * 2) / Math.max(data.length - 1, 1);
  const points = data.map((point, index) => ({
    ...point,
    x: paddingX + index * step,
    y: baseline - (point.value / maxValue) * (baseline - paddingTop),
  }));
  const linePath = points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`).join(" ");
  const areaPath = `${linePath} L${points.at(-1)?.x},${baseline} L${points[0].x},${baseline} Z`;

  return (
    <div className="energy-chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={ariaLabel}>
        <defs>
          <linearGradient id={`area-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#72edba" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#72edba" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`line-${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#4bbf94" />
            <stop offset="55%" stopColor="#a2f5cf" />
            <stop offset="100%" stopColor="#d7c49a" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = paddingTop + (baseline - paddingTop) * ratio;
          return <line className="energy-chart__grid" key={ratio} x1={paddingX} x2={width - paddingX} y1={y} y2={y} />;
        })}
        <path d={areaPath} fill={`url(#area-${id})`} />
        <path className="energy-chart__line" d={linePath} stroke={`url(#line-${id})`} />
        {points.map((point, index) => (
          <g key={point.label}>
            <circle className="energy-chart__point" cx={point.x} cy={point.y} r={index === points.length - 1 ? 4 : 2.5} />
            {(index % 2 === 0 || index === points.length - 1) && (
              <text className="energy-chart__label" x={point.x} y={252} textAnchor="middle">{point.label}:00</text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
