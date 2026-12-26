import { useCallback, useEffect, useRef, useState } from 'react';
import { HOME_CONTAINER, HOME_BUTTON } from '@/lib/homePresentation';
import { scrollToY, stopScroll } from '@/lib/smoothScroll';
import HeroVideoAmbient from '@/pages/components/HeroVideoAmbient';
import PixelGlobe from '@/pages/components/PixelGlobe';
import typingSound from '@/lib/typingSound';

// Abertura cinética (estilo chamada de TV): quatro cenas curtas contam a
// trajetória — suporte, QA, desenvolvimento e análise — e encerram na
// assinatura fixa. As palavras são digitadas com ritmo humano (intervalos
// irregulares, pausas após espaços e pontuação), com cursor e clique de
// tecla sintetizado (opt-in, ver typingSound.js). Nada depende de scroll
// nem de configuração do sistema.
const SCENES = [
  { kicker: 'Suporte técnico', word: 'Eu ouvi.' },
  { kicker: 'Testes e QA', word: 'Eu questionei.' },
  { kicker: 'Desenvolvimento', word: 'Eu construí.' },
  { kicker: 'Análise de negócios e sistemas', word: 'Eu conecto.' },
];

const ROLE = 'Análise de sistemas, desenvolvimento e qualidade de software';

// Âncora real da home: o botão principal leva ao Projeto em destaque (01).
const PROJECTS_ID = 'featured-project';
const PROJECTS_HREF = `#${PROJECTS_ID}`;

// Rola até a seção com animação própria (independente de "reduzir
// movimento" do sistema). Como o GitHub e as imagens mudam de altura
// depois do primeiro render, a posição final é conferida mais algumas
// vezes e reajustada com a mesma animação.
const scrollToSection = (event, id) => {
  const target = document.getElementById(id);
  if (!target) return;
  event.preventDefault();

  // A seção ocupa a tela inteira e o menu some ao rolar para baixo.
  const desiredTop = () => target.getBoundingClientRect().top + window.scrollY;

  let wanted = desiredTop();
  scrollToY(wanted);
  if (window.history?.replaceState) window.history.replaceState(null, '', `#${id}`);

  // Se a pessoa assumir o controle (roda, toque ou teclado), as
  // correções param de reposicionar a tela.
  let cancelled = false;
  const cancel = () => {
    cancelled = true;
    stopScroll();
  };
  window.addEventListener('wheel', cancel, { passive: true });
  window.addEventListener('touchstart', cancel, { passive: true });
  window.addEventListener('keydown', cancel);
  window.setTimeout(() => {
    window.removeEventListener('wheel', cancel);
    window.removeEventListener('touchstart', cancel);
    window.removeEventListener('keydown', cancel);
  }, 7000);

  [1000, 2200, 4200, 6500].forEach((delay) => {
    window.setTimeout(() => {
      if (cancelled) return;
      const next = desiredTop();
      if (Math.abs(next - wanted) > 20) {
        wanted = next;
        scrollToY(next);
      }
    }, delay);
  });
};

const HOLD_MS = 800; // tempo com a palavra completa antes de sair
const LEAVE_MS = 360; // duração da saída da cena

// Intervalo entre duas teclas: irregular, com pausa após espaço e pontuação
// e um "pensar" ocasional. Levemente mais rápido, mantendo o ritmo humano.
const humanDelay = (prev) => {
  let ms = 75 + Math.random() * 80;
  if (prev === ' ') ms += 50 + Math.random() * 60;
  if ('.,;:!?'.includes(prev)) ms += 140 + Math.random() * 180;
  if (Math.random() < 0.05) ms += 200 + Math.random() * 240;
  return ms;
};

// Digita `text` caractere a caractere. Cada tecla é agendada com seu próprio
// intervalo; ao terminar, chama onDone uma vez.
const TypedText = ({ text, className, style, onDone }) => {
  const [count, setCount] = useState(0);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    if (count > 0 && count <= text.length) typingSound.tick();
  }, [count, text.length]);

  useEffect(() => {
    if (count >= text.length) {
      const frame = window.requestAnimationFrame(() => onDoneRef.current?.());
      return () => window.cancelAnimationFrame(frame);
    }
    // Antes da primeira tecla: a pessoa "olha" para a tela um instante.
    const wait = count === 0 ? 180 + Math.random() * 140 : humanDelay(text[count - 1]);
    const id = window.setTimeout(() => setCount((value) => value + 1), wait);
    return () => window.clearTimeout(id);
  }, [count, text]);

  return (
    <span className={className} style={style}>
      {text.slice(0, count)}
      {count < text.length && <span className="hk-caret" aria-hidden="true" />}
    </span>
  );
};

// Altura animada de 0 até o conteúdo. Com grid-template-rows 0fr → 1fr
// dá para animar altura automática: cada linha entra empurrando o bloco
// para cima devagar, em vez de o layout pular de uma vez.
const Grow = ({ as: Tag = 'div', open, delay = 0, className = '', children }) => {
  // Depois que a altura termina de animar, o overflow volta a ser
  // visível: senão o leve scale do hover fica cortado nas bordas.
  const innerRef = useRef(null);
  useEffect(() => {
    const inner = innerRef.current;
    if (!inner) return undefined;
    if (!open) {
      inner.style.overflow = 'hidden';
      return undefined;
    }
    const id = window.setTimeout(() => {
      inner.style.overflow = 'visible';
    }, 600 + delay);
    return () => window.clearTimeout(id);
  }, [open, delay]);

  return (
    <Tag
      className={`hk-grow${open ? ' hk-grow-open' : ''}${className ? ` ${className}` : ''}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      <Tag ref={innerRef} className="hk-grow-inner">{children}</Tag>
    </Tag>
  );
};

const HeroSectionView = () => {
  // step === SCENES.length é a assinatura final, que permanece na tela.
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const done = step >= SCENES.length;
  // finalPhase: 0 = digitando 1ª linha · 1 = digitando 2ª · 2 = completo
  const [finalPhase, setFinalPhase] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [soundPulse, setSoundPulse] = useState(false);
  const [started, setStarted] = useState(false);
  const [autoReplay, setAutoReplay] = useState(false);
  const [glitching, setGlitching] = useState(false);
  const [glitchReady, setGlitchReady] = useState(false);
  const [scrollHint, setScrollHint] = useState(false);
  const glitchTimer = useRef(0);
  const heroRef = useRef(null);

  // O botão só fica verde quando o AudioContext está de fato tocando.
  // A preferência nasce ligada: o primeiro clique/toque/tecla em qualquer
  // lugar do site destrava o som e acende o botão (política do navegador).
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      typingSound.hydrate();
      setSoundOn(typingSound.isActive());
      typingSound.preloadTheme?.();
    });
    const unsubscribe = typingSound.subscribeActive(setSoundOn);
    return () => {
      window.cancelAnimationFrame(frame);
      unsubscribe();
    };
  }, []);

  // Whoosh a cada troca de cena de verdade. A transição para a assinatura
  // final não é cena: ela entra limpa, sem esse whoosh "perdido".
  useEffect(() => {
    if (!started || step === 0 || step >= SCENES.length) return;
    typingSound.sceneIn();
  }, [started, step]);

  // Assinatura pronta: impacto baixo + whoosh dos botões entrando.
  useEffect(() => {
    if (finalPhase < 2) return undefined;
    typingSound.land();
    const id = window.setTimeout(() => typingSound.pop(), 540);
    return () => window.clearTimeout(id);
  }, [finalPhase]);

  // Fim da digitação de uma cena: pausa, saída suave e próxima cena.
  const finishScene = () => {
    window.setTimeout(() => {
      setLeaving(true);
      window.setTimeout(() => {
        setLeaving(false);
        setStep((value) => value + 1);
      }, LEAVE_MS);
    }, HOLD_MS);
  };

  const toggleSound = async () => {
    setSoundPulse(true);
    window.setTimeout(() => setSoundPulse(false), 420);
    const next = !soundOn;
    const running = await typingSound.setEnabled(next);
    setSoundOn(typingSound.isActive());
    if (next && running) typingSound.tick(); // feedback imediato do destrave
  };

  // O gesto de entrada também destrava o áudio. Assim a digitação começa
  // já com o som rodando, sem entrar no meio e desafinar.
  const startWithSound = async () => {
    setSoundPulse(true);
    window.setTimeout(() => setSoundPulse(false), 420);
    const running = await typingSound.setEnabled(true);
    setSoundOn(typingSound.isActive());
    if (running) {
      typingSound.startCue();
      typingSound.tick();
    }
    setStarted(true);
  };

  const startSilent = async () => {
    await typingSound.setEnabled(false);
    setSoundOn(false);
    setStarted(true);
  };

  // Sair do hero pelo CTA também desliga o áudio na hora. O usuário pode
  // religar pelo botão de som quando voltar.
  const handleProjectsClick = (event) => {
    typingSound.setEnabled(false);
    setSoundOn(false);
    scrollToSection(event, PROJECTS_ID);
  };

  // Reinicia a abertura do zero (sem passar pela tela de play de novo).
  const restartIntro = useCallback(() => {
    window.clearTimeout(glitchTimer.current);
    setStep(0);
    setLeaving(false);
    setFinalPhase(0);
    setGlitchReady(false);
    setGlitching(false);
    setScrollHint(false);
    typingSound.startCue();
  }, []);

  // Com o replay ligado, depois que a assinatura fica parada alguns
  // segundos, a abertura começa de novo.
  useEffect(() => {
    if (!autoReplay || !done || finalPhase < 2) return undefined;
    const id = window.setTimeout(restartIntro, 5000);
    return () => window.clearTimeout(id);
  }, [autoReplay, done, finalPhase, restartIntro]);

  const toggleReplay = () => {
    const next = !autoReplay;
    setAutoReplay(next);
    // Se já terminou, liga o replay já reiniciando na hora.
    if (next && done && finalPhase >= 2) restartIntro();
  };

  // Só libera o glitch quando toda a assinatura (incluindo o texto de
  // apoio e os botões) terminou de entrar e assentou.
  useEffect(() => {
    if (finalPhase < 2) return undefined;
    const id = window.setTimeout(() => setGlitchReady(true), 2000);
    return () => window.clearTimeout(id);
  }, [finalPhase]);

  // Glitch visual sincronizado com a emenda do vídeo, só depois que a
  // assinatura terminou de ser digitada. Durante a digitação, nada.
  const handleGlitch = useCallback(() => {
    if (!done || !glitchReady) return;
    setGlitching(true);
    window.clearTimeout(glitchTimer.current);
    glitchTimer.current = window.setTimeout(() => setGlitching(false), 440);
  }, [done, glitchReady]);

  // Alguns segundos depois da assinatura pronta, dá um puxão sutil para
  // cima no bloco do hero, convidando a rolar. Com o replay ligado, não
  // faz sentido: a abertura vai recomeçar sozinha.
  useEffect(() => {
    if (finalPhase < 2 || autoReplay) return undefined;
    const id = window.setTimeout(() => {
      if (document.hidden || window.scrollY > 80) return;
      setScrollHint(true);
    }, 3200);
    return () => window.clearTimeout(id);
  }, [finalPhase, autoReplay]);

  useEffect(() => () => window.clearTimeout(glitchTimer.current), []);

  // O tema ambiente pertence ao hero. Ao sair do vídeo/hero, o áudio é
  // desligado de vez (não apenas pausado): nada de música no case.
  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          typingSound.setEnabled(false);
          setSoundOn(false);
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      typingSound.setEnabled(false);
    };
  }, []);

  const scene = SCENES[step];

  return (
    <section
      ref={heroRef}
      aria-labelledby="home-title"
      className="relative flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden bg-background text-primary sm:min-h-[calc(100svh-5rem)] lg:min-h-[calc(100vh-5rem)]"
    >
      <noscript>
        <style>
          {'[data-hero-final] { position: static !important; width: auto !important; height: auto !important; overflow: visible !important; clip-path: none !important; } .hk-scene { display: none !important; }'}
        </style>
      </noscript>
      {/* ── Vídeo: loop ambiente em todas as telas (scrim embutido) ── */}
      <HeroVideoAmbient onGlitch={handleGlitch} />

      {/* ── Conteúdo: bloco à direita, texto à esquerda (desktop);
             parte inferior da tela no celular ──── */}
      <div
        className={`${HOME_CONTAINER} relative z-20 flex flex-1 items-end pb-14 sm:pb-20 lg:items-center lg:justify-end lg:pb-0${scrollHint ? ' hk-scroll-hint' : ''}`}
        onAnimationEnd={() => setScrollHint(false)}
      >
        {/* As duas camadas dividem a mesma célula: a assinatura reserva a
            altura desde o início, então a cena não "pula" ao terminar. */}
        <div className={`grid w-full items-end lg:max-w-xl${glitching && glitchReady ? ' hk-glitching' : ''}`}>

          {/* Entrada: quem é, o que faz e o caminho para os projetos já
              visíveis. A abertura é opcional; o clique nela destrava o
              áudio antes da digitação, para o som já começar junto. */}
          {!started ? (
            <div className="hk-gate-in col-start-1 row-start-1">
              {/* O nome já é lido no h1, que fica sempre no DOM. */}
              <p
                aria-hidden="true"
                className="ds-display [--hero-title-size:clamp(1.9rem,9vw,3rem)] lg:[--hero-title-size:clamp(2.6rem,5vw,4.4rem)]"
                style={{ fontSize: 'var(--hero-title-size)', lineHeight: 1.04, letterSpacing: '-0.025em' }}
              >
                Juliano Pereira
              </p>
              <p className="ds-body-lg mt-4 max-w-md text-primary/80 lg:text-lg">{ROLE}</p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:mt-8">
                <a href={PROJECTS_HREF} onClick={handleProjectsClick} className={`${HOME_BUTTON} group justify-center`}>
                  Ver projetos
                  <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
                </a>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={startWithSound}
                    onPointerEnter={() => typingSound.preloadTheme?.()}
                    onFocus={() => typingSound.preloadTheme?.()}
                    className="hk-start-btn mono-focus-ring mono-button-secondary inline-flex min-h-12 flex-1 items-center justify-center gap-2 px-6 sm:flex-none"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                    Ver abertura<span className="sr-only"> com som</span>
                  </button>
                  <button
                    type="button"
                    onClick={startSilent}
                    className="mono-focus-ring inline-flex min-h-12 items-center px-3 text-sm font-bold uppercase tracking-[0.08em] text-muted transition-colors duration-200 hover:text-primary"
                  >
                    <span className="sr-only">Ver abertura </span>Sem som
                  </button>
                </div>
              </div>
            </div>
          ) : !done && scene && (
            <div
              key={step}
              className={`hk-scene col-start-1 row-start-1${leaving ? ' hk-leaving' : ''}`}
              aria-hidden="true"
            >
              <span className="hk-kicker">
                <span className="hk-kicker-text" data-label={scene.kicker}>{scene.kicker}</span>
              </span>
              <span className="hk-mask">
                <TypedText text={scene.word} className="hk-word hk-type-line" onDone={finishScene} />
              </span>
              <span className="hk-bar" />
            </div>
          )}

          {/* Assinatura fixa: o h1 fica sempre no DOM (SEO e leitores de
              tela). Digitado linha a linha; os textos de apoio entram no
              fim da digitação. */}
          <div data-hero-final className={done ? 'hk-final' : 'hk-hidden'}>
            <h1
              id="home-title"
              tabIndex={-1}
              className="ds-display flex flex-col items-start [--hero-title-size:clamp(1.9rem,9vw,3rem)] lg:[--hero-title-size:clamp(2.6rem,6.4vw,4.4rem)]"
              style={{ fontSize: 'var(--hero-title-size)', lineHeight: 1.04, letterSpacing: '-0.025em' }}
            >
              <span className="sr-only">Juliano Pereira, desenvolvedor full stack.</span>
              {done ? (
                <>
                  <span className="hk-globe-line">
                    <TypedText
                      text="Do papel."
                      className="hk-type-line"
                      onDone={() => setFinalPhase(1)}
                    />
                    <PixelGlobe start={finalPhase >= 2} />
                  </span>
                  <Grow as="span" open={finalPhase >= 1}>
                    {finalPhase >= 1 && (
                      <TypedText
                        text="Para o mundo."
                        className="hk-type-line"
                        style={{ color: 'var(--color-accent)' }}
                        onDone={() => setFinalPhase(2)}
                      />
                    )}
                  </Grow>
                </>
              ) : (
                <>
                  <span className="hk-mask" aria-hidden="true">
                    <span className="hk-line">Do papel.</span>
                  </span>
                  <span className="hk-mask" aria-hidden="true">
                    <span className="hk-line" style={{ color: 'var(--color-accent)' }}>Para o mundo.</span>
                  </span>
                </>
              )}
            </h1>
            <Grow open={finalPhase >= 2}>
              {finalPhase >= 2 && (
                <p className="hk-sub ds-body-lg mt-4 max-w-md text-primary/80 lg:mt-6">
                  Juliano Pereira · {ROLE}
                </p>
              )}
            </Grow>
            <Grow open={finalPhase >= 2} delay={520} className="hk-grow-actions">
              {finalPhase >= 2 && (
                <div className="hk-actions mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-x-7 lg:mt-8">
                  <a
                    href={PROJECTS_HREF}
                    onClick={handleProjectsClick}
                    className={`${HOME_BUTTON} group w-full justify-center sm:w-auto`}
                  >
                    Ver projetos
                    <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
                  </a>
                </div>
              )}
            </Grow>
          </div>
        </div>
      </div>

      {/* ── Controle discreto do som da experiência (opt-in). ── */}
      {started && (
        <div className="hk-controls">
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundOn}
            aria-label={soundOn ? 'Desativar som da experiência' : 'Ativar som da experiência'}
            className={`hk-sound${soundPulse ? ' hk-sound-pulse' : ''}`}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]">
              <path
                fill="currentColor"
                d="M11.2 3.6 6.9 7.2H4.1c-.6 0-1.1.5-1.1 1.1v7.4c0 .6.5 1.1 1.1 1.1h2.8l4.3 3.6c.7.6 1.8.1 1.8-.9V4.5c0-1-1.1-1.5-1.8-.9Z"
              />
              {soundOn ? (
                <>
                  <path d="M15.3 8.9a4.3 4.3 0 0 1 0 6.2" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
                  <path d="M18.1 6.1a8.3 8.3 0 0 1 0 11.8" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
                </>
              ) : (
                <path d="m15.7 9.3 5 5.4m0-5.4-5 5.4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
              )}
            </svg>
          </button>
          <button
            type="button"
            onClick={toggleReplay}
            aria-pressed={autoReplay}
            aria-label={autoReplay ? 'Desativar repetição automática' : 'Ativar repetição automática'}
            title="Repetir a abertura automaticamente"
            className={`hk-sound${autoReplay ? ' hk-replay-spin' : ''}`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-[18px] w-[18px]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 11a8 8 0 1 0-2.3 5.7" />
              <path d="M20 4v7h-7" />
            </svg>
          </button>
        </div>
      )}
    </section>
  );
};

export default HeroSectionView;
