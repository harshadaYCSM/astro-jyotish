import { Box, Typography } from '../ui';
import type { PlanetPosition, RashiNumber } from '../types/astro';
import { PLANET_ABBR } from '../types/astro';

interface NorthIndianChartProps {
  ascendantSign: number;
  planets: PlanetPosition[];
  title: string;
}

const SIZE = 400;
const CX = 200;
const CY = 200;

const HOUSE_POLYGONS: Record<number, string> = {
  1: `${CX},0 300,100 ${CX},${CY} 100,100`,
  2: `0,0 ${CX},0 100,100`,
  3: `0,0 0,${CY} 100,100`,
  4: `0,${CY} 100,100 ${CX},${CY} 100,300`,
  5: `0,400 0,${CY} 100,300`,
  6: `0,400 ${CX},400 100,300`,
  7: `${CX},400 100,300 ${CX},${CY} 300,300`,
  8: `400,400 ${CX},400 300,300`,
  9: `400,400 400,${CY} 300,300`,
  10: `400,${CY} 300,300 ${CX},${CY} 300,100`,
  11: `400,0 400,${CY} 300,100`,
  12: `400,0 ${CX},0 300,100`,
};

const HOUSE_LABEL: Record<number, { x: number; y: number }> = {
  1: { x: 200, y: 88 },
  2: { x: 95, y: 38 },
  3: { x: 38, y: 95 },
  4: { x: 88, y: 200 },
  5: { x: 38, y: 305 },
  6: { x: 95, y: 362 },
  7: { x: 200, y: 318 },
  8: { x: 305, y: 362 },
  9: { x: 362, y: 305 },
  10: { x: 312, y: 200 },
  11: { x: 362, y: 95 },
  12: { x: 305, y: 38 },
};

function signInHouse(ascendantSign: number, house: number): RashiNumber {
  return ((((ascendantSign - 1 + house - 1) % 12) + 12) % 12) + 1 as RashiNumber;
}

function planetLabel(p: PlanetPosition): string {
  const abbr = PLANET_ABBR[p.planet] ?? p.planet.slice(0, 2);
  return p.isRetrograde && p.planet !== 'Ascendant' ? `${abbr}(R)` : abbr;
}

export default function NorthIndianChart({ ascendantSign, planets, title }: NorthIndianChartProps) {
  const byHouse = new Map<number, PlanetPosition[]>();
  for (let h = 1; h <= 12; h += 1) byHouse.set(h, []);
  for (const p of planets) {
    if (p.planet === 'Ascendant') continue;
    const list = byHouse.get(p.house);
    if (list) list.push(p);
  }

  return (
    <Box sx={{ width: '100%', maxWidth: 440, mx: 'auto' }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1, textAlign: 'center' }}>
        {title}
      </Typography>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} width="100%" role="img" aria-label={title}>
        <rect x="0" y="0" width={SIZE} height={SIZE} fill="#fbf6ea" stroke="#3d2914" strokeWidth="2" />
        {Object.entries(HOUSE_POLYGONS).map(([house, points]) => (
          <polygon key={house} points={points} fill="none" stroke="#3d2914" strokeWidth="1.2" />
        ))}
        <line x1="0" y1="0" x2={SIZE} y2={SIZE} stroke="#3d2914" strokeWidth="1.2" />
        <line x1={SIZE} y1="0" x2="0" y2={SIZE} stroke="#3d2914" strokeWidth="1.2" />
        <polygon
          points={`${CX},0 ${SIZE},${CY} ${CX},${SIZE} 0,${CY}`}
          fill="none"
          stroke="#3d2914"
          strokeWidth="1.2"
        />
        {Array.from({ length: 12 }, (_, i) => i + 1).map((house) => {
          const pos = HOUSE_LABEL[house];
          if (!pos) return null;
          const sign = signInHouse(ascendantSign, house);
          const occupants = byHouse.get(house) ?? [];
          const labels = occupants.map(planetLabel);
          return (
            <g key={house}>
              <text
                x={pos.x}
                y={pos.y - 10}
                textAnchor="middle"
                fontSize="11"
                fill="#8a6a3a"
                fontFamily="Georgia, serif"
              >
                {sign}
              </text>
              {labels.map((label, idx) => (
                <text
                  key={`${house}-${label}-${idx}`}
                  x={pos.x}
                  y={pos.y + 6 + idx * 13}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill="#2c1810"
                  fontFamily="Segoe UI, sans-serif"
                >
                  {label}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
    </Box>
  );
}
