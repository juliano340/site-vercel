import { useEffect, useState } from 'react';

// PixelGlobe — folha de papel em pixels que se transforma no globo.
// A máscara dos continentes é embutida (sem imagem externa): uma silhueta
// de baixa resolução do mundo em equirectangular, com 72 colunas × 36
// linhas. Cada pixel da esfera consulta essa máscara pela sua latitude e
// longitude. Sem borda preta e sem rede.

const N = 22; // células por lado
const FRAMES = 24; // passos de giro (15° por passo)
const STEP_MS = 900;
const BUILD_MS = 1600;
const MORPH_MS = 1500;
const START_LON = -30; // começa nas Américas, África e Europa

const LAND_COLOR = '#92d050';
const OCEAN_COLOR = '#0070c0';
const PAPER_COLOR = '#f3f4f6';
const INK_COLOR = '#9ca3af';

// 72 × 36 caracteres: '#' = terra, '.' = oceano.-equivale a um mapa-múndi
// em equirectangular (x = longitude de -180° a 180°, y = latitude de 90° a -90°).
const WORLD = [
  '........................................................................',
  '........................................................................',
  '........................................................................',
  '........................................................................',
  '.......................########........................................',
  '...................###############......................................',
  '................####################.................##.................',
  '.............#########################.............#####................',
  '............############################...........###..................',
  '...........##############################..........##...................',
  '..........################################..............................',
  '..........################################..............................',
  '...........###############################..............................',
  '............##############################..............................',
  '.............############################...............................',
  '..............##########################................................',
  '................#####################...................................',
  '..................################......................................',
  '....................############........................................',
  '.....................##########.........................................',
  '......................########..........................................',
  '.......................#####............................................',
  '........................####............................................',
  '.........................###............................................',
  '.........................###............................................',
  '..........................##............................................',
  '..........................##............................................',
  '...........................#............................................',
  '........................................................................',
  '........................................................................',
  '........................................................................',
  '........................................................................',
  '........................................................................',
  '........................................................................',
  '........................................................................',
  '........................................................................',
];

const wrap = (deg) => ((deg % 360) + 360) % 360;
const toDeg = (rad) => (rad * 180) / Math.PI;

const isLand = (lat, lon) => {
  const x = Math.min(71, Math.max(0, Math.floor(((wrap(lon) + 180) / 360) * 72)));
  const y = Math.min(35, Math.max(0, Math.floor(((90 - lat) / 180) * 36)));
  return WORLD[y]?.[x] === '#';
};

const GLOBE = [];
for (let j = 0; j < N; j += 1) {
  for (let i = 0; i < N; i += 1) {
    const x = ((i + 0.5) / N) * 2 - 1;
    const y = ((j + 0.5) / N) * 2 - 1;
    const r2 = x * x + y * y;
    if (r2 <= 1) {
      const jitter = (((i * 73 + j * 151) % 97) / 97) * 0.3;
      GLOBE.push({
        i,
        j,
        lat: toDeg(Math.asin(-y)),
        lon: toDeg(Math.atan2(x, Math.sqrt(1 - r2))),
        rank: r2 + jitter,
      });
    }
  }
}
const BUILD = [...GLOBE].sort((a, b) => a.rank - b.rank);

// Folha de papel: retângulo com canto dobrado e três linhas de texto.
const PAPER = [];
for (let j = 3; j <= 18; j += 1) {
  for (let i = 4; i <= 17; i += 1) {
    if (i >= 13 && j <= 6 && i - 13 + (6 - j) >= 4) continue;
    const ink = (j === 8 || j === 11 || j === 14) && i >= 7 && i <= 13;
    const rank = Math.hypot(i - 10.5, j - 10.5);
    PAPER.push({ i, j, color: ink ? INK_COLOR : PAPER_COLOR, rank });
  }
}
PAPER.sort((a, b) => a.rank - b.rank);

const CENTER = { x: 10.5, y: 10.5 };
const SLOT_COUNT = Math.max(PAPER.length, BUILD.length);
const SLOTS = Array.from({ length: SLOT_COUNT }, (_, k) => {
  const paper = PAPER[k];
  const globe = BUILD[k];
  const from = paper ? { x: paper.i, y: paper.j } : CENTER;
  const to = globe ? { x: globe.i, y: globe.j } : from;
  return {
    from,
    dx: to.x - from.x,
    dy: to.y - from.y,
    paperColor: paper?.color ?? PAPER_COLOR,
    delay: Math.round((k / SLOT_COUNT) * 500),
    inGlobe: k < BUILD.length,
    inPaper: k < PAPER.length,
    lat: globe?.lat ?? 0,
    lon: globe?.lon ?? 0,
  };
});

const PixelGlobe = ({ build = false, morph = false }) => {
  const [count, setCount] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (!build) return undefined;
    const id = window.setInterval(() => {
      setCount((value) => {
        if (value >= PAPER.length) {
          window.clearInterval(id);
          return value;
        }
        return value + 1;
      });
    }, BUILD_MS / PAPER.length);
    return () => window.clearInterval(id);
  }, [build]);

  useEffect(() => {
    if (!morph) return undefined;
    const id = window.setTimeout(() => setSpinning(true), MORPH_MS + 500);
    return () => window.clearTimeout(id);
  }, [morph]);

  useEffect(() => {
    if (!spinning) return undefined;
    const id = window.setInterval(() => {
      setFrame((value) => (value + 1) % FRAMES);
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, [spinning]);

  const angle = (frame * 360) / FRAMES;

  return (
    <svg className="hk-globe" viewBox={`0 0 ${N} ${N}`} aria-hidden="true" focusable="false">
      {SLOTS.map((slot, k) => {
        const built = slot.inPaper && k < count;
        let opacity = built ? 1 : 0;
        let fill = slot.paperColor;
        if (morph && slot.inGlobe) {
          opacity = 1;
          fill = isLand(slot.lat, slot.lon + angle + START_LON) ? LAND_COLOR : OCEAN_COLOR;
        } else if (morph) {
          opacity = 0;
        }
        const transform = morph ? `translate(${slot.dx}px, ${slot.dy}px)` : 'none';
        return (
          <rect
            key={k}
            x={slot.from.x}
            y={slot.from.y}
            width="1.02"
            height="1.02"
            fill={fill}
            opacity={opacity}
            className={morph ? 'hk-morph-px' : built ? 'hk-globe-px' : undefined}
            style={{ transform, transitionDelay: `${slot.delay}ms` }}
          />
        );
      })}
    </svg>
  );
};

export default PixelGlobe;
