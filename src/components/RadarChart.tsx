import React from 'react';
import { AlternativaEvaluada, SUBCRITERIOS_BASE } from '../engine';

interface RadarChartProps {
  top3: AlternativaEvaluada[];
}

export const RadarChart: React.FC<RadarChartProps> = ({ top3 }) => {
  const size = 212;
  const cx = size / 2;
  const cy = size / 2 + 4;
  const radius = 64;
  const numAxes = 7;

  // 7 ejes en sentido horario desde arriba (-90°)
  const angleFor = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / numAxes;

  const pointAt = (i: number, frac: number) => {
    const a = angleFor(i);
    return {
      x: cx + Math.cos(a) * radius * frac,
      y: cy + Math.sin(a) * radius * frac,
    };
  };

  const rings = [0.25, 0.5, 0.75, 1];

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="h-[196px] w-[196px] shrink-0 overflow-visible"
      role="img"
      aria-label={`Gráfico radar comparando las 3 mejores alternativas: ${top3
        .map((a) => a.meta.nombreCorto)
        .join(', ')}`}
    >
      {/* Telaraña concéntrica */}
      {rings.map((r) => {
        const pts = Array.from({ length: numAxes }, (_, i) => {
          const p = pointAt(i, r);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        }).join(' ');
        return (
          <polygon
            key={r}
            points={pts}
            fill="none"
            stroke="#DCE2DC"
            strokeWidth={r === 1 ? 1 : 0.75}
          />
        );
      })}

      {/* Ejes radiales */}
      {Array.from({ length: numAxes }, (_, i) => {
        const p = pointAt(i, 1);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={p.x}
            y2={p.y}
            stroke="#DCE2DC"
            strokeWidth={0.8}
          />
        );
      })}

      {/* Polígonos de las 3 primeras alternativas (dibujar 3.ª -> 1.ª para que 1.ª destaque) */}
      {[...top3].reverse().map((alt) => {
        const pts = alt.cercaniaRadar
          .map((val, i) => {
            const p = pointAt(i, Math.max(0.03, val));
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(' ');
        return (
          <polygon
            key={alt.meta.id}
            points={pts}
            fill={alt.meta.color}
            fillOpacity={0.16}
            stroke={alt.meta.color}
            strokeWidth={1.9}
            strokeLinejoin="round"
          />
        );
      })}

      {/* Etiquetas de los 7 ejes */}
      {SUBCRITERIOS_BASE.map((sub, i) => {
        const labelRadius = i === 0 ? 1.18 : i === 3 || i === 4 ? 1.24 : 1.28;
        const p = pointAt(i, labelRadius);
        const anchor =
          Math.abs(p.x - cx) < 6 ? 'middle' : p.x > cx ? 'start' : 'end';
        const dy = i === 0 ? -2 : i === 3 || i === 4 ? 8 : 3;
        return (
          <text
            key={sub.id}
            x={p.x}
            y={p.y + dy}
            textAnchor={anchor}
            fontSize="9.5"
            fill="#5B645C"
            fontWeight="500"
          >
            {sub.nombreRadar}
          </text>
        );
      })}
    </svg>
  );
};