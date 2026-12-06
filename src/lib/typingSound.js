// Som de digitação sintetizado via Web Audio API — zero assets, zero
// dependências. Cada tecla é um clique mecânico em duas camadas: um
// estalo agudo muito curto (o contato da tecla) e um corpo grave que
// decai rápido (a caixa do teclado). Cada tecla varia um pouco de tom e
// de intensidade, para não soar como metralhadora. O áudio nasce
// desligado: o gesto "Iniciar" liga música + digitação juntos; "Sem som"
// mantém tudo mudo e o botão de som controla depois.
let ctx = null;
let master = null;
let enabled = false;
let unlockArmed = false;
let visibilityArmed = false;
const activeListeners = new Set();

// Tema instrumental do hero (loop de 48 s, ~-19 LUFS). Toca só com o som
// ligado, bem abaixo dos cliques e whooshes. Fica em loop contínuo; quem
// desliga o som faz fade-out, sem corte seco.
const THEME_URLS = ['/audio/hero-theme.webm', '/audio/hero-theme.mp3'];
const THEME_LEVEL = 0.4;
let theme = null;
let themeToken = 0;
let themeDataPromise = null;
let themeBuffer = null;

// Busca o arquivo uma única vez (o hero chama no mount e no hover do
// "Iniciar"). O buffer fica em cache; o decode é rápido no clique.
function loadThemeData() {
  if (!themeDataPromise) {
    themeDataPromise = (async () => {
      for (const url of THEME_URLS) {
        try {
          const response = await fetch(url);
          if (response.ok) return await response.arrayBuffer();
        } catch {
          // Tenta o próximo formato (WebM/Opus → MP3).
        }
      }
      return null;
    })();
  }
  return themeDataPromise;
}

export function preloadTheme() {
  loadThemeData();
}

async function getThemeBuffer(audio) {
  if (themeBuffer) return themeBuffer;
  const data = await loadThemeData();
  if (!data) return null;
  themeBuffer = await audio.decodeAudioData(data.slice(0));
  return themeBuffer;
}

async function startTheme() {
  if (!enabled) return;
  const audio = getContext();
  if (!audio || audio.state !== 'running') return;

  if (theme?.source) {
    const now = audio.currentTime;
    theme.gain.gain.cancelScheduledValues(now);
    theme.gain.gain.setValueAtTime(theme.gain.gain.value, now);
    theme.gain.gain.linearRampToValueAtTime(THEME_LEVEL, now + 0.8);
    return;
  }
  if (theme?.loading) return;

  const token = themeToken + 1;
  themeToken = token;
  theme = { loading: true, source: null, gain: null };
  let buffer = null;
  try {
    buffer = await getThemeBuffer(audio);
  } catch {
    if (token === themeToken) theme = null;
    return;
  }
  if (token !== themeToken || !buffer || !enabled || audio.state !== 'running') {
    if (token === themeToken) theme = null;
    return;
  }

  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const gain = audio.createGain();
  gain.gain.value = 0.0001;
  source.connect(gain);
  gain.connect(master);
  source.start();
  gain.gain.linearRampToValueAtTime(THEME_LEVEL, audio.currentTime + 1.2);
  theme = { loading: false, source, gain };
}

function stopTheme() {
  if (!theme) return;
  const { source, gain } = theme;
  const audio = getContext();
  const now = audio?.currentTime ?? 0;
  theme = null;
  themeToken += 1;
  if (!source || !gain) return;
  try {
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0.0001, now + 0.6);
    source.stop(now + 0.65);
  } catch {
    // Fonte já parada: nada a fazer.
  }
}

// O hero fica acima do resto da página: ao sair dele, o tema abaixa sem
// parar a fonte (voltar é só subir o ganho de novo).
export function pauseAmbience() {
  if (!theme?.gain || !ctx) return;
  const now = ctx.currentTime;
  theme.gain.gain.cancelScheduledValues(now);
  theme.gain.gain.setTargetAtTime(0.0001, now, 0.18);
}

export function resumeAmbience() {
  if (!enabled || ctx?.state !== 'running') return;
  startTheme();
}

function notifyActive() {
  const active = isActive();
  for (const listener of activeListeners) listener(active);
}

// Avisa quando o AudioContext realmente começa/para de tocar. O botão
// usa isso para não ficar verde enquanto o navegador ainda bloqueia o som.
export function subscribeActive(callback) {
  activeListeners.add(callback);
  callback(isActive());
  return () => {
    activeListeners.delete(callback);
  };
}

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
    if (audio) {
      const resumed = audio.resume?.();
      if (resumed?.then) {
        resumed.then(() => {
          if (enabled) startTheme();
          notifyActive();
        }, notifyActive);
      } else {
        if (enabled) startTheme();
        notifyActive();
      }
    }
  };
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
  window.addEventListener('wheel', unlock, { passive: true });
}

export function hydrate() {
  // O áudio nasce desligado em toda visita. Quem liga é o gesto
  // "Iniciar" (música + digitação juntos); "Sem som" não toca nada.
  enabled = false;

  if (!visibilityArmed && typeof document !== 'undefined') {
    visibilityArmed = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pauseAmbience();
      else resumeAmbience();
    });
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
  if (!next) {
    stopTheme();
    notifyActive();
    return false;
  }
  const audio = getContext();
  if (!audio) return false;
  if (audio.state === 'suspended') {
    try {
      await audio.resume();
    } catch {
      armUnlock();
      notifyActive();
      return false;
    }
  }
  if (audio.state === 'running') startTheme();
  notifyActive();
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

// Whoosh sintetizado: ruído com filtro varrendo a frequência e pan
// passando de um lado para o outro. É a base dos efeitos de cena.
function whoosh(audio, when, { duration = 0.35, from = 300, to = 1800, level = 0.07, panFrom = 0, panTo = 0 } = {}) {
  const length = Math.ceil(audio.sampleRate * duration);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;

  const source = audio.createBufferSource();
  source.buffer = buffer;

  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(from, when);
  filter.frequency.exponentialRampToValueAtTime(to, when + duration);

  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(level, when + duration * 0.45);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

  source.connect(filter);

  if (audio.createStereoPanner) {
    const panner = audio.createStereoPanner();
    panner.pan.setValueAtTime(panFrom, when);
    panner.pan.linearRampToValueAtTime(panTo, when + duration);
    filter.connect(panner);
    panner.connect(gain);
  } else {
    filter.connect(gain);
  }

  gain.connect(master);
  source.start(when);
}

function tone(audio, when, { from, to, duration = 0.3, level = 0.04, type = 'sine' }) {
  const osc = audio.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, when);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, when + duration);

  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(level, when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

  osc.connect(gain);
  gain.connect(master);
  osc.start(when);
  osc.stop(when + duration + 0.03);
}

// Entrada da experiência: um whoosh maior + um grave curto.
export function startCue() {
  if (!enabled) return;
  const audio = getContext();
  if (!audio || audio.state !== 'running') return;
  const when = audio.currentTime;
  whoosh(audio, when, { duration: 0.55, from: 260, to: 2200, level: 0.09, panFrom: -0.2, panTo: 0.2 });
  tone(audio, when, { from: 110, to: 70, duration: 0.3, level: 0.05 });
}

// Troca de cena: whoosh curto atravessando a tela.
export function sceneIn() {
  if (!enabled) return;
  const audio = getContext();
  if (!audio || audio.state !== 'running') return;
  whoosh(audio, audio.currentTime, {
    duration: 0.34,
    from: 260,
    to: 1700,
    level: 0.07,
    panFrom: -0.55,
    panTo: 0.55,
  });
}

// Assinatura pronta: whoosh mais grave + acorde baixo e curto.
export function land() {
  if (!enabled) return;
  const audio = getContext();
  if (!audio || audio.state !== 'running') return;
  const when = audio.currentTime;
  whoosh(audio, when, { duration: 0.5, from: 220, to: 1000, level: 0.07, panFrom: 0.3, panTo: -0.3 });
  tone(audio, when, { from: 196, duration: 0.55, level: 0.045 });
  tone(audio, when, { from: 294, duration: 0.5, level: 0.03 });
}

// Botões entrando: um whoosh curtinho.
export function pop() {
  if (!enabled) return;
  const audio = getContext();
  if (!audio || audio.state !== 'running') return;
  whoosh(audio, audio.currentTime, { duration: 0.18, from: 600, to: 1300, level: 0.05 });
}

// Entrada do case 01: whoosh mais baixo e curto.
export function featuredIn() {
  if (!enabled) return;
  const audio = getContext();
  if (!audio || audio.state !== 'running') return;
  const when = audio.currentTime;
  whoosh(audio, when, { duration: 0.6, from: 180, to: 900, level: 0.05, panFrom: -0.2, panTo: 0.25 });
  tone(audio, when + 0.08, { from: 98, duration: 0.35, level: 0.03 });
}

// Troca de beat da história do case: um tick bem baixo.
export function beat() {
  if (!enabled) return;
  const audio = getContext();
  if (!audio || audio.state !== 'running') return;
  const when = audio.currentTime;
  playNoise(audio, when, {
    filter: 'bandpass',
    frequency: 1500 + Math.random() * 300,
    q: 1.2,
    decay: 0.02,
    level: 0.06,
  });
  playNoise(audio, when, {
    filter: 'lowpass',
    frequency: 300,
    q: 0.7,
    decay: 0.05,
    level: 0.03,
  });
}

const typingSound = {
  hydrate,
  isEnabled,
  isActive,
  subscribeActive,
  setEnabled,
  tick,
  startCue,
  sceneIn,
  land,
  pop,
  featuredIn,
  beat,
  preloadTheme,
  pauseAmbience,
  resumeAmbience,
};

export default typingSound;
