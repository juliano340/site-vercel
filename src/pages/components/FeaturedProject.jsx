import { useCallback, useEffect, useRef, useState } from 'react';
import useInView from '@/lib/useInView';
import useStickyProgress from '@/lib/useStickyProgress';
import projects, { FEATURED_PROJECT_TITLE } from '@/lib/projects';
import typingSound from '@/lib/typingSound';
import { HOME_CONTAINER } from '@/lib/homePresentation';
import FeaturedHeader from '@/pages/components/featured/FeaturedHeader';
import ProjectActions from '@/pages/components/featured/ProjectActions';
import ProjectHighlights from '@/pages/components/featured/ProjectHighlights';
import ProjectShowcase from '@/pages/components/featured/ProjectShowcase';
import ProjectStory from '@/pages/components/featured/ProjectStory';
import { BEATS, BEAT_STOPS, beatIndexForProgress } from '@/lib/featuredStory';

const HIGHLIGHTS = [
  {
    icon: 'chart',
    short: 'Dashboard',
    title: 'Dashboard em tempo real',
    text: 'Saldo, receitas, despesas e evolução do mês.',
  },
  {
    icon: 'list',
    short: 'Transações',
    title: 'Transações no lugar',
    text: 'Cada entrada e saída por categoria, filtro e período.',
  },
  {
    icon: 'building',
    short: 'PF + PJ',
    title: 'PF e PJ sem mistura',
    text: 'Empresa e vida pessoal em espaços separados.',
  },
];

const GHOSTS = ['problema.', 'virada.', 'controle.', 'resultado.'];

// A saída da cena é uma desconstrução: as palavras saem antes de a próxima
// manchete entrar. O atraso dá tempo para a informação acumulada se desfazer.
const SCENE_EXIT_MS = 520;

// Case 01: o Finly vira uma cena de produto, não um card. No desktop a
// seção pina por três telas e a história avança com o scroll (câmera no
// iPhone, fundo claro → escuro → claro). No toque ela volta a ser um
// fluxo normal com troca automática. Reduced motion vê tudo estático.
const FeaturedProject = () => {
  const project = projects.find(({ title }) => title === FEATURED_PROJECT_TITLE) || projects[0];
  const [stageRef, stageInView] = useInView({ threshold: 0.2, once: false });
  const [beat, setBeat] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pinned, setPinned] = useState(false);
  const [reduced, setReduced] = useState(false);
  const beatRef = useRef(0);
  const targetBeatRef = useRef(0);
  const exitTimerRef = useRef(0);

  const commitBeat = useCallback((next) => {
    beatRef.current = next;
    setBeat(next);
    setExiting(false);
    typingSound.beat?.();
  }, []);

  const goToBeat = useCallback((next) => {
    targetBeatRef.current = next;

    // Voltou para a cena atual antes de a saída terminar: cancela.
    if (next === beatRef.current) {
      if (exitTimerRef.current) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = 0;
        setExiting(false);
      }
      return;
    }

    // Já está saindo: o alvo mais recente vale quando a saída terminar.
    if (exitTimerRef.current) return;

    setExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = 0;
      const target = targetBeatRef.current;
      if (target === beatRef.current) {
        setExiting(false);
        return;
      }
      commitBeat(target);
    }, SCENE_EXIT_MS);
  }, [commitBeat]);

  useEffect(() => () => {
    if (exitTimerRef.current) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = 0;
    }
  }, []);

  const handleProgress = useCallback((value) => {
    setProgress(value);
    goToBeat(beatIndexForProgress(value));
  }, [goToBeat]);

  // Só mede o trilho quando a cena realmente pina (desktop + motion).
  const trackRef = useStickyProgress(handleProgress, { enabled: pinned });

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const sync = () => {
      setPinned(desktop.matches);
      setReduced(motion.matches);
    };

    sync();
    desktop.addEventListener?.('change', sync);
    motion.addEventListener?.('change', sync);
    return () => {
      desktop.removeEventListener?.('change', sync);
      motion.removeEventListener?.('change', sync);
    };
  }, []);

  // No toque, a história continua sozinha enquanto a cena está visível.
  // O timeout depende do beat, então clicar num indicador reinicia a espera.
  useEffect(() => {
    if (pinned || reduced || !stageInView) return undefined;
    const id = window.setTimeout(() => {
      goToBeat((beat + 1) % BEATS.length);
    }, 4800);
    return () => window.clearTimeout(id);
  }, [pinned, reduced, stageInView, beat, goToBeat]);

  // Um whoosh baixo quando o case entra na tela, se o som estiver ligado.
  useEffect(() => {
    if (stageInView) typingSound.featuredIn?.();
  }, [stageInView]);

  const handleSelect = useCallback((index) => {
    if (pinned) {
      const el = trackRef.current;
      if (el) {
        // Mesma distância usada pelo progresso: o runway de saída não conta.
        const ignored = el.querySelector('[data-progress-ignore]');
        const offset = ignored ? ignored.offsetHeight : 0;
        const distance = Math.max(1, el.offsetHeight - offset - window.innerHeight);
        const top = el.getBoundingClientRect().top + window.scrollY;
        const start = index === 0 ? 0 : BEAT_STOPS[index - 1];
        const end = index === BEATS.length - 1 ? 1 : BEAT_STOPS[index];
        const ratio = index === 0 ? 0.02 : (start + end) / 2;
        window.scrollTo({ top: top + distance * ratio, behavior: 'smooth' });
        return;
      }
    }
    goToBeat(index);
  }, [pinned, trackRef, goToBeat]);

  if (!project) return null;

  const factsOn = beat > 0;
  const activeFacts = !pinned ? HIGHLIGHTS.length : Math.min(HIGHLIGHTS.length, beat);
  const ctaVisible = !pinned ? beat > 0 : beat === BEATS.length - 1;
  const actionsVisible = beat > 0;
  const phoneEntered = stageInView && beat > 0;

  return (
    <section id="featured-project" aria-labelledby="featured-title" className="fp-section">
      <div ref={trackRef} className="fp-track">
        <div
          ref={stageRef}
          className={`fp-stage${exiting ? ' is-deconstructing' : ''}`}
          data-beat={beat}
        >
          <div className="fp-stage-halo" aria-hidden="true" />
          <p className="fp-ghost" aria-hidden="true">
            <span
              className="fp-ghost-word"
              key={`${beat}-${stageInView ? 'in' : 'out'}`}
            >
              {GHOSTS[beat]}
            </span>
          </p>

          <div className={`${HOME_CONTAINER} fp-stage-inner`}>
            <FeaturedHeader project={project} />

            <div className="fp-grid">
              <div className="fp-copy">
                <ProjectStory
                  beat={beat}
                  progress={pinned ? progress : null}
                  entered={stageInView}
                  onSelect={handleSelect}
                />

                <ProjectActions
                  project={project}
                  tags={project.tags}
                  visible={actionsVisible}
                  ctaVisible={ctaVisible}
                />

                <div
                  className={`fp-facts${factsOn ? ' is-on' : ''}`}
                  aria-hidden={factsOn ? undefined : true}
                >
                  <p className="fp-facts-label">Dentro do produto</p>
                  <ProjectHighlights
                    items={HIGHLIGHTS}
                    activeCount={activeFacts}
                    entered={stageInView}
                  />
                </div>
              </div>

              <ProjectShowcase project={project} beat={beat} entered={phoneEntered} />
            </div>
          </div>
        </div>

        <div className="fp-exit-runway" data-progress-ignore aria-hidden="true" />
      </div>
    </section>
  );
};

export default FeaturedProject;
