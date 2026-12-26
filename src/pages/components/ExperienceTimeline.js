import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import SmartImage from '@/pages/components/SmartImage';
import Reveal from '@/pages/components/Reveal';
import SectionHeader from '@/pages/components/SectionHeader';
import { HOME_CONTAINER } from '@/lib/homePresentation';

// Versão resumida da trajetória (detalhes completos em /sobre). Carreira e
// estudo dividem a mesma linha: `study` fica no trabalho da mesma época.
// `minor` = só aparece no "Ver mais".
const TIMELINE = [
  {
    period: 'Nov 2026 — Atual',
    role: 'Analista de Negócios e Sistemas',
    company: 'Webcontinental',
    highlight: 'Sustentação de sistemas e monitoramento de integrações: fluxos de pedidos de venda entre plataformas e integradores, tratamento de falhas e análise de incidentes para continuidade dos serviços de TI.',
    current: true,
    study: { period: '2026 — Atual', name: 'Eng. de Qualidade e Teste de Software', place: 'PUC Minas' },
  },
  {
    period: 'Jun 2026 — Nov 2026',
    role: 'Técnico de Suporte N1',
    company: 'InterOp · TJRS',
    highlight: 'Atendimento e diagnóstico em sistemas judiciais.',
  },
  {
    period: 'Ago 2025 — Dez 2025',
    role: 'Analista de Suporte',
    company: 'LWSA · Bling ERP',
    highlight: 'Integrações com marketplaces e APIs REST.',
    study: { period: '2025', name: 'Sistemas para Internet', place: 'Unisinos' },
  },
  {
    period: 'Dez 2022 — Jun 2025',
    role: 'Suporte → QA → Full Stack',
    company: 'Dataweb Tecnologia',
    highlight: 'Evolução interna até dev full stack no ERP (.NET / Angular).',
  },
  {
    period: 'Set 2022 — Dez 2022',
    role: 'Programador Web',
    company: 'Agexcom · Unisinos',
    highlight: 'Hotsites e blogs em WordPress.',
    minor: true,
  },
  {
    period: 'Jan 2021 — Mar 2022',
    role: 'Customer Experience',
    company: 'Appmax',
    highlight: 'Atendimento a clientes em temas financeiros, acompanhamento de pedidos e integração entre empresas parceiras e consumidores.',
    minor: true,
  },
  {
    period: 'Fev 2009 — Jan 2020',
    role: 'Operador → Analista de Suporte',
    company: 'Sicredi',
    highlight: 'Onze anos de evolução interna: automação de processos, dashboards e suporte a sistemas críticos do banco.',
    study: { period: '2019', name: 'MBA Gestão Empresarial e Marketing Digital', place: 'Uninter' },
  },
  {
    period: 'Jan 2006 — Fev 2009',
    role: 'Assistente de Suporte a Internet',
    company: 'Atento Brasil',
    highlight: 'Suporte técnico aos clientes Terra em conexão, e-mail, VoIP e serviços online.',
    minor: true,
  },
];

// Momento editorial: galeria deslizável com a foto de capa e as demais
// passando ao lado (swipe no mobile, chevrons no desktop).
// Scrim e legenda ficam fixos — a foto desliza por baixo.
const GALLERY = [
  {
    src: '/images/workspace-topdown.jpg',
    alt: 'Juliano visto de cima, sentado numa poltrona de couro com notebook, caderno e café num estúdio amplo e claro',
    position: '[object-position:55%_50%] sm:[object-position:66%_46%] lg:[object-position:66%_34%]',
  },
  {
    src: '/images/40b7ebcb-5ac8-47df-9f4f-228afe7d698c.png',
    alt: 'Retrato profissional de Juliano de camisa verde, sorrindo para a câmera num escritório claro',
    position: '[object-position:50%_40%] sm:[object-position:50%_42%] lg:[object-position:50%_34%]',
  },
  {
    src: '/images/ens-2.jpg',
    alt: 'Juliano trabalhando com o notebook no colo, num salão industrial com janelas grandes',
    position: '[object-position:54%_70%] sm:[object-position:56%_72%] lg:[object-position:56%_62%]',
  },
  {
    src: '/images/ens-1.png',
    alt: 'Juliano sorrindo enquanto trabalha no notebook, escritório claro',
    position: '[object-position:60%_42%] sm:[object-position:58%_42%] lg:[object-position:58%_26%]',
  },
];

// Mobile: linha à esquerda e tudo em uma coluna. Desktop: trabalho | linha | estudo.
const ROW_GRID = 'grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-4 lg:grid-cols-[minmax(0,1fr)_1.5rem_minmax(0,1fr)] lg:gap-x-8';

const Chevron = ({ direction }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
    {direction === 'prev' ? <path d="M15 18l-6-6 6-6" /> : <path d="M9 6l6 6-6 6" />}
  </svg>
);

const WorkspacePortrait = () => {
  const trackRef = useRef(null);
  const [index, setIndex] = useState(0);

  const goTo = useCallback((next) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(GALLERY.length - 1, next));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: clamped * track.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
  }, []);

  const handleScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const current = Math.round(track.scrollLeft / track.clientWidth);
    setIndex((prev) => (prev === current ? prev : current));
  }, []);

  // Dica de arrasto: no mobile, quando a galeria entra na tela, o trilho
  // dá um leve empurrão para o lado e volta. Mostra que há mais fotos
  // sem precisar de seta nem texto.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    if (!window.matchMedia('(max-width: 1023px)').matches) return undefined;

    let frame = 0;
    let timer = 0;
    let stopped = false;

    const stop = () => {
      if (frame) window.cancelAnimationFrame(frame);
      if (timer) window.clearTimeout(timer);
      frame = 0;
      timer = 0;
      track.style.scrollSnapType = '';
    };

    const run = () => {
      if (stopped || track.scrollLeft > 2) return;
      stopped = true;
      const previousSnap = track.style.scrollSnapType;
      track.style.scrollSnapType = 'none';

      const amount = 26;
      const duration = 900;
      const start = window.performance.now();
      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        // sobe e volta suavemente, sem esticar até a foto seguinte.
        const wave = Math.sin(Math.PI * progress);
        track.scrollLeft = amount * wave * wave;
        if (progress < 1) {
          frame = window.requestAnimationFrame(step);
        } else {
          track.scrollLeft = 0;
          track.style.scrollSnapType = previousSnap;
          frame = 0;
        }
      };
      frame = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          timer = window.setTimeout(run, 550);
        }
      },
      { threshold: 0.55 },
    );
    observer.observe(track);

    const cancel = () => {
      stopped = true;
      stop();
    };
    track.addEventListener('pointerdown', cancel, { passive: true });
    track.addEventListener('touchstart', cancel, { passive: true });
    track.addEventListener('wheel', cancel, { passive: true });

    return () => {
      observer.disconnect();
      stop();
      track.removeEventListener('pointerdown', cancel);
      track.removeEventListener('touchstart', cancel);
      track.removeEventListener('wheel', cancel);
    };
  }, []);

  return (
    <Reveal variant="blur" className="mt-16">
      <figure
        className="group relative overflow-hidden"
        style={{
          borderRadius: 'var(--radius-md)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: 'var(--shadow-lift)',
        }}
      >
        <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9]" style={{ background: 'var(--color-surface-1, #181818)' }}>
          {/* Trilho deslizável */}
          <div
            ref={trackRef}
            onScroll={handleScroll}
            tabIndex={0}
            role="group"
            aria-label="Galeria de fotos: deslize ou use as setas do teclado"
            className="no-scrollbar absolute inset-0 flex snap-x snap-mandatory overflow-x-auto"
          >
            {GALLERY.map((photo, i) => (
              <div key={photo.src} className="relative h-full w-full shrink-0 snap-center">
                <SmartImage
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 90vw, 1152px"
                  quality={85}
                  className={`${photo.fit || 'object-cover'} ${photo.position}`}
                />
              </div>
            ))}
          </div>

          {/* Vinheta nas bordas + gradiente de leitura (fixos sobre o trilho) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(105deg, rgba(18,18,18,0.72) 0%, rgba(18,18,18,0.25) 42%, rgba(18,18,18,0) 62%), radial-gradient(120% 90% at 50% 45%, transparent 62%, rgba(0,0,0,0.38) 100%)',
            }}
          />

          <figcaption className="pointer-events-none absolute left-5 top-5 max-w-[16rem] sm:left-8 sm:top-8 sm:max-w-md">
            <p className="ds-label mb-2" style={{ color: 'var(--color-accent)' }}>2006 → hoje</p>
            <p className="text-xl font-bold leading-snug text-primary sm:text-3xl" style={{ textShadow: '0 1px 24px rgba(0,0,0,0.55)' }}>
              Do primeiro chamado<br />ao deploy.
            </p>
          </figcaption>

          {/* Chevrons (desktop): aparecem no hover */}
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label="Foto anterior"
            disabled={index === 0}
            className="mono-focus-ring absolute left-4 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100 disabled:pointer-events-none disabled:opacity-0 lg:flex"
            style={{ background: 'rgba(18,18,18,0.55)', backdropFilter: 'blur(6px)' }}
          >
            <Chevron direction="prev" />
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label="Próxima foto"
            disabled={index === GALLERY.length - 1}
            className="mono-focus-ring absolute right-4 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100 disabled:pointer-events-none disabled:opacity-0 lg:flex"
            style={{ background: 'rgba(18,18,18,0.55)', backdropFilter: 'blur(6px)' }}
          >
            <Chevron direction="next" />
          </button>

          {/* Pills indicadoras */}
          <div className="absolute bottom-5 right-5 flex items-center gap-0 sm:bottom-8 sm:right-8" role="group" aria-label="Selecionar foto">
            {GALLERY.map((photo, i) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Foto ${i + 1} de ${GALLERY.length}`}
                aria-current={i === index}
                className="mono-focus-ring relative flex h-6 w-6 items-center justify-center"
              >
                <span
                  aria-hidden="true"
                  className="block h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: i === index ? 18 : 6,
                    background: i === index ? 'var(--color-accent)' : 'rgba(255,255,255,0.45)',
                  }}
                />
              </button>
            ))}
          </div>
        </div>
      </figure>
    </Reveal>
  );
};

const ExperienceTimeline = () => {
  const [showAll, setShowAll] = useState(false);
  const visibleJobs = showAll ? TIMELINE : TIMELINE.filter((job) => !job.minor);
  const hiddenJobs = TIMELINE.filter((job) => job.minor).length;

  return (
    <section id="percurso" aria-labelledby="percurso-title" className="scroll-mt-24 py-20 text-primary sm:py-24" style={{ background: 'var(--color-background-deep)' }}>
      <div className={HOME_CONTAINER}>
        <SectionHeader
          number="03"
          label="Percurso"
          title="Experiência & formação"
          description="Quase 20 anos entre suporte, QA e desenvolvimento — uma trajetória de evolução constante."
        />

        <div aria-hidden="true" className={`${ROW_GRID} mb-6 hidden lg:grid`}>
          <p className="ds-label">Trabalho</p>
          <p className="ds-label lg:col-start-3">Formação</p>
        </div>

        <ol id="percurso-title" aria-label="Experiência profissional e formação">
          {visibleJobs.map((job) => (
            <li key={`${job.company}-${job.period}`} className={`${ROW_GRID} group/row`}>
              {/* Trecho da linha: ocupa a altura do item, sem emenda. */}
              <span
                aria-hidden="true"
                className="col-start-1 row-span-2 row-start-1 mt-2 w-px justify-self-center bg-[var(--color-border)] group-last/row:mb-10 lg:col-start-2 lg:row-end-2"
              />
              <span
                aria-hidden="true"
                className="col-start-1 row-start-1 mt-1 h-3.5 w-3.5 justify-self-center rounded-full lg:col-start-2"
                style={{
                  background: job.current ? 'var(--color-accent)' : 'var(--color-surface-raised)',
                  boxShadow: job.current
                    ? '0 0 0 4px rgba(var(--accent-rgb), 0.15), 0 0 12px rgba(var(--accent-rgb), 0.5)'
                    : '0 0 0 3px var(--color-background-deep)',
                }}
              />

              <Reveal className="col-start-2 row-start-1 pb-10 lg:col-start-1">
                <p className="text-xs font-bold uppercase tracking-[0.07em] text-muted">{job.period}</p>
                <h3 className="mt-1 text-lg font-semibold text-primary">{job.role}</h3>
                <p className="text-sm" style={{ color: job.current ? 'var(--color-accent)' : 'var(--color-muted)' }}>
                  {job.company}
                </p>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{job.highlight}</p>
              </Reveal>

              {job.study && (
                <>
                  {/* Estudo: marcador vazado. No desktop, um traço liga o
                      curso ao trabalho da mesma época. */}
                  <span
                    aria-hidden="true"
                    className="col-start-1 row-start-2 mt-1 h-3.5 w-3.5 justify-self-center rounded-full border-2 border-[var(--color-accent)] bg-[var(--color-background-deep)] lg:hidden"
                  />
                  <Reveal className="relative col-start-2 row-start-2 pb-10 lg:col-start-3 lg:row-start-1">
                    <span
                      aria-hidden="true"
                      className="absolute -left-7 top-[0.65rem] hidden h-px w-5 bg-[var(--color-accent)] opacity-50 lg:block"
                    />
                    <p className="text-xs font-bold uppercase tracking-[0.07em] text-muted">
                      <span className="text-[var(--color-accent)] lg:sr-only">Formação · </span>
                      {job.study.period}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold text-primary">{job.study.name}</h3>
                    <p className="text-sm text-muted">{job.study.place}</p>
                  </Reveal>
                </>
              )}
            </li>
          ))}
        </ol>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-1 pl-10 lg:pl-0">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            aria-expanded={showAll}
            aria-controls="percurso-title"
            className="mono-focus-ring inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary hover:underline underline-offset-4"
          >
            {showAll ? 'Ver menos experiências' : `Ver mais ${hiddenJobs} experiências`}
            <span
              aria-hidden="true"
              className={`inline-block transition-transform duration-300 ${showAll ? 'rotate-180' : ''}`}
            >
              ↓
            </span>
          </button>
          <Link href="/sobre" className="mono-focus-ring inline-flex min-h-11 items-center gap-2 text-sm font-bold hover:underline underline-offset-4">
            Trajetória completa →
          </Link>
        </div>

        <WorkspacePortrait />
      </div>
    </section>
  );
};

export default ExperienceTimeline;
