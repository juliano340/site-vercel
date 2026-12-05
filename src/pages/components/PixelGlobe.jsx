import { useEffect, useState } from 'react';

// PixelGlobe — uma folha de papel em pixels que se transforma no globo.
// Mesma grade (N×N) e mesma paleta do globo da referência. Com `build`, a
// folha se constrói pixel a pixel; com `morph`, cada pixel desliza para a
// posição do globo e muda de cor; depois o globo gira em passos.

const N = 22; // células por lado
const FRAMES = 24; // passos de giro (15° por passo)
const STEP_MS = 900; // tempo por passo
const BUILD_MS = 1600; // tempo de construção da folha
const MORPH_MS = 1500; // tempo da transformação
const START_LON = -30; // o globo começa mostrando as Américas, a África e a Europa
const OUTLINE_R2 = 0.8; // células a partir daqui formam o contorno preto

const LAND_COLOR = '#92d050';
const OCEAN_COLOR = '#0070c0';
const OUTLINE_COLOR = '#000000';
const PAPER_COLOR = '#f3f4f6';
const INK_COLOR = '#9ca3af';

// Massas de terra aproximadas: [latitude, longitude, raio lat, raio lon] em graus.
const LAND = [
  [52, -100, 20, 30], // América do Norte
  [72, -40, 8, 14], // Groenlândia
  [-15, -60, 26, 13], // América do Sul
  [5, 20, 27, 17], // África
  [55, 20, 12, 30], // Europa
  [55, 90, 16, 45], // Rússia e Sibéria
  [30, 80, 14, 20], // Ásia central e Índia
  [35, 115, 14, 18], // Ásia oriental
  [-25, 135, 9, 12], // Austrália
];

const wrap = (deg) => ((deg % 360) + 360) % 360;

const isLand = (lat, lon) =>
  LAND.some(([clat, clon, rlat, rlon]) => {
    const dlon = wrap(lon - clon + 180) - 180;
    const a = (lat - clat) / rlat;
    const b = dlon / rlon;
    return a * a + b * b <= 1;
  });

const toDeg = (rad) => (rad * 180) / Math.PI;

// Células do globo: dentro do disco, com posição 3D e distância ao centro.
const GLOBE = [];
for (let j = 0; j < N; j += 1) {
  for (let i = 0; i < N; i += 1) {
    const x = ((i + 0.5) / N) * 2 - 1;
    const y = ((j + 0.5) / N) * 2 - 1;
    const r2 = x * x + y * y;
    if (r2 <= 1) {
      const jitter = (((i * 73 + j * 151) % 97) / 97) * 0.3;
      GLOBE.push({ i, j, x, y, z: Math.sqrt(1 - r2), r2, rank: r2 + jitter });
    }
  }
}
const BUILD = [...GLOBE].sort((a, b) => a.rank - b.rank);

const colorFor = (cell, centerLon) => {
  if (cell.r2 >= OUTLINE_R2) return OUTLINE_COLOR;
  const lat = toDeg(Math.asin(-cell.y));
  const lon = toDeg(Math.atan2(cell.x, cell.z)) + centerLon;
  return isLand(lat, wrap(lon)) ? LAND_COLOR : OCEAN_COLOR;
};

// Cores de cada passo do giro, precalculadas uma vez no import.
const FRAME_FILLS = Array.from({ length: FRAMES }, (_, frame) =>
  BUILD.map((cell) => colorFor(cell, START_LON + (frame * 360) / FRAMES)),
);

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

// Cada índice k liga um pixel da folha (origem) a um pixel do globo (destino).
// Sobras: pixels da folha somem; pixels extras do globo saem do centro da folha.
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

  const fills = FRAME_FILLS[frame];

  return (
    <svg className="hk-globe" viewBox={`0 0 ${N} ${N}`} aria-hidden="true" focusable="false">
      {SLOTS.map((slot, k) => {
        const built = slot.inPaper && k < count;
        let opacity = built ? 1 : 0;
        let fill = slot.paperColor;
        if (morph) {
          opacity = slot.inGlobe ? 1 : 0;
          fill = slot.inGlobe ? fills[k] : slot.paperColor;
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
