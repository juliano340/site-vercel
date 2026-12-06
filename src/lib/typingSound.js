// Som de digitação sintetizado via Web Audio API — zero assets, zero
// dependências. Cada tecla é um clique mecânico em duas camadas: um
// estalo agudo muito curto (o contato da tecla) e um corpo grave que
// decai rápido (a caixa do teclado). Cada tecla varia um pouco de tom e
// de intensidade, para não soar como metralhadora. O navegador só libera
// AudioContext depois de um gesto do usuário: a escolha fica no
// localStorage e o contexto é destravado no primeiro clique/tecla/roda.
const STORAGE_KEY = 'hero-typing-sound';

let ctx = null;
let master = null;
let enabled = false;
let unlockArmed = false;

function getContext() {
  if (!ctx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    // Compressor no fim da cadeia: evita estouro quando várias teclas batem juntas.
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.ratio.value = 4;
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(compressor);
    compressor.connect(ctx.destination);
  }
  return ctx;
}

// Context suspenso: arma o destravamento no primeiro gesto do usuário.
function armUnlock() {
  if (unlockArmed) return;
  unlockArmed = true;
  const unlock = () => {
    unlockArmed = false;
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
    window.removeEventListener('wheel', unlock);
    const audio = getContext();
    audio?.resume?.();
  };
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
  window.addEventListener('wheel', unlock, { passive: true });
}

export function hydrate() {
  let stored = null;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {
    stored = null;
  }
  // Primeira visita: som ligado por padrão. Quem desligou fica desligado.
  enabled = stored === null ? true : stored === '1';
  if (enabled) {
    const audio = getContext();
    if (!audio) {
      enabled = false;
      return false;
    }
    if (audio.state !== 'running') {
      // Melhor esforço: alguns navegadores liberam sem gesto. Se não,
      // o primeiro clique/toque/tecla destrava (armUnlock).
      audio.resume().catch(() => {});
      if (audio.state !== 'running') armUnlock();
    }
  }
  return enabled;
}

// Só reporta ligado quando o contexto está de fato tocando. Depois de
// recarregar, o navegador mantém o áudio travado até um gesto: mostrar o
// botão verde nesse estado engana o usuário.
export function isActive() {
  return enabled && ctx?.state === 'running';
}

export function isEnabled() {
  return enabled;
}

// Tenta alternar. Devolve true só se o contexto ficou tocando de fato.
export async function setEnabled(next) {
  enabled = next;
  try {
    localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
  } catch {
    // Sem localStorage (modo privado restrito): a escolha vale só nesta visita.
  }
  if (!next) return false;
  const audio = getContext();
  if (!audio) return false;
  if (audio.state === 'suspended') {
    try {
      await audio.resume();
    } catch {
      armUnlock();
      return false;
    }
  }
  return audio.state === 'running';
}

// Ruído de uma tecla: envelope exponencial curto, passado por um filtro.
// Sem osciladores: nada de nota afinada, então não soa como tambor nem
// como sino.
function playNoise(audio, when, { filter, frequency, q, decay, level }) {
  const length = Math.ceil(audio.sampleRate * decay);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 4;
  }
  const source = audio.createBufferSource();
  source.buffer = buffer;

  const shaper = audio.createBiquadFilter();
  shaper.type = filter;
  shaper.frequency.value = frequency;
  shaper.Q.value = q;

  const gain = audio.createGain();
  gain.gain.value = level;

  source.connect(shaper);
  shaper.connect(gain);
  gain.connect(master);
  source.start(when);
}

// Uma tecla: estalo agudo do contato + um "thock" grave e abafado da caixa.
// Intensidade e brilho variam um pouco a cada tecla.
export function tick() {
  if (!enabled) return;
  const audio = getContext();
  if (!audio || audio.state !== 'running') return;

  const when = audio.currentTime;
  const strength = 0.85 + Math.random() * 0.3;
  playNoise(audio, when, {
    filter: 'bandpass',
    frequency: 2400 + Math.random() * 800,
    q: 1.2,
    decay: 0.008,
    level: 0.4 * strength,
  });
  playNoise(audio, when, {
    filter: 'lowpass',
    frequency: 380 + Math.random() * 120,
    q: 0.7,
    decay: 0.022,
    level: 0.22 * strength,
  });
}

// Estouro curto de estática para a emenda do vídeo do hero. Um único
// bloco de ruído com gate digital (quantizado) + uma varredura quadrada
// grave: soa como sinal corrompido, não como chilros/asa batendo.
export function glitch() {
  if (!enabled) return;
  const audio = getContext();
  if (!audio || audio.state !== 'running') return;

  const when = audio.currentTime;

  const length = Math.ceil(audio.sampleRate * 0.2);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    const progress = i / length;
    // gate em blocos: entra e sai como um buffer sendo corrompido
    const step = Math.floor(progress * 8) % 4;
    const gate = step === 0 || step === 3 ? 0.15 : 1;
    data[i] = (Math.random() * 2 - 1) * gate * (1 - progress * 0.5);
  }

  const source = audio.createBufferSource();
  source.buffer = buffer;

  const band = audio.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 900;
  band.Q.value = 0.7;

  // Quantização em degraus: tira o brilho "de água" e deixa digital.
  const crusher = audio.createWaveShaper();
  const curve = new Float32Array(256);
  for (let i = 0; i < curve.length; i += 1) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = Math.round(x * 5) / 5;
  }
  crusher.curve = curve;

  const gain = audio.createGain();
  gain.gain.value = 0.17;

  source.connect(band);
  band.connect(crusher);
  crusher.connect(gain);
  gain.connect(master);
  source.start(when);

  // "bzzzt" eletrônico: onda quadrada grave caindo de tom.
  const osc = audio.createOscillator();
  osc.type = 'square';
  osc.frequency.setValueAtTime(220, when);
  osc.frequency.exponentialRampToValueAtTime(65, when + 0.14);

  const oscGain = audio.createGain();
  oscGain.gain.setValueAtTime(0.0001, when);
  oscGain.gain.exponentialRampToValueAtTime(0.06, when + 0.01);
  oscGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.15);

  osc.connect(oscGain);
  oscGain.connect(master);
  osc.start(when);
  osc.stop(when + 0.16);

  // Um clique seco de "corte" no início (um só, não uma sequência).
  playNoise(audio, when, {
    filter: 'highpass',
    frequency: 1800,
    q: 0.8,
    decay: 0.012,
    level: 0.06,
  });
}

const typingSound = { hydrate, isEnabled, isActive, setEnabled, tick, glitch };

export default typingSound;
