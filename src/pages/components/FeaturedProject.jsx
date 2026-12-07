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

// Case 01: o Finly vira uma cena de produto, não um card. No desktop a
// seção pina por três telas e a história avança com o scroll (câmera no
// iPhone, fundo claro → escuro → claro). No toque ela volta a ser um
// fluxo normal com troca automática. Reduced motion vê tudo estático.
const FeaturedProject = () => {
  const project = projects.find(({ title }) => title === FEATURED_PROJECT_TITLE) || projects[0];
  const [stageRef, stageInView] = useInView({ threshold: 0.2, once: false });
  const [beat, setBeat] = useState(0);
  const [progress, setProgress] = useState(0);
  const [pinned, setPinned] = useState(false);
  const [reduced, setReduced] = useState(false);
  const beatRef = useRef(0);

  const goToBeat = useCallback((next) => {
    if (next === beatRef.current) return;
    beatRef.current = next;
    setBeat(next);
    typingSound.beat?.();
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
        const distance = Math.max(1, el.offsetHeight - window.innerHeight);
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
          className="fp-stage"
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
