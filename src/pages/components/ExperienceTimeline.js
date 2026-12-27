import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import SmartImage from '@/pages/components/SmartImage';
import Reveal from '@/pages/components/Reveal';
import SectionHeader from '@/pages/components/SectionHeader';
import { HOME_CONTAINER } from '@/lib/homePresentation';

// Versão resumida da trajetória (detalhes completos em /sobre). Carreira e
// estudo dividem a mesma linha: `studies` fica no trabalho da mesma época.
// No mobile os estudos saem da linha e viram um bloco próprio.
// `minor` = só aparece no "Ver mais".
const TIMELINE = [
  {
    period: 'Nov 2026 — Atual',
    role: 'Analista de Negócios e Sistemas',
    company: 'Webcontinental',
    highlight: 'Sustentação de sistemas e monitoramento de integrações: fluxos de pedidos de venda entre plataformas e integradores, tratamento de falhas e análise de incidentes para continuidade dos serviços de TI.',
    current: true,
    studies: [{ year: '2026', ongoing: true, name: 'Eng. de Qualidade e Teste de Software', place: 'PUC Minas' }],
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
    studies: [{ year: '2025', name: 'Sistemas para Internet', place: 'Unisinos' }],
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
    studies: [
      { year: '2019', name: 'MBA Gestão Comercial e Marketing Digital', place: 'Uninter' },
      { year: '2018', name: 'Tecnólogo em Marketing', place: 'Uninter' },
    ],
  },
  {
    period: 'Jan 2006 — Fev 2009',
    role: 'Assistente de Suporte a Internet',
    company: 'Atento Brasil',
    highlight: 'Suporte técnico aos clientes Terra em conexão, e-mail, VoIP e serviços online.',
    minor: true,
  },
];

const STUDIES = TIMELINE.flatMap((job) => job.studies || []);
const jobKey = (job) => `${job.company}-${job.period}`;

// Desktop: trabalho | linha | estudo.
const ROW_GRID = 'grid grid-cols-[minmax(0,1fr)_1.5rem_minmax(0,1fr)] gap-x-8';
// Altura da tela em que a ponta verde da linha acompanha a rolagem.
const LINE_ANCHOR = 0.6;

// Abertura da seção. No desktop a foto aparece inteira, com o título sobre o
// piso vazio, acima do notebook, do caderno e do café; no celular ele fica
// acima da foto, sem cobrir o rosto.
const PercursoOpening = () => (
  <div className="relative mb-12 lg:mb-10 lg:aspect-[1376/768] lg:px-12 lg:pt-14 xl:pt-20">
    <SectionHeader
      number="03"
      label="Percurso"
      title={<span className="lg:text-4xl lg:leading-[1.1] xl:text-5xl">Do primeiro chamado<br />ao deploy.</span>}
      description={<span className="lg:max-xl:block lg:max-xl:max-w-xs">Quase 20 anos entre suporte, QA e desenvolvimento.</span>}
      className="relative z-10 max-lg:mb-8 lg:mb-0"
    />
    <Reveal
      variant="blur"
      className="relative aspect-[3/2] overflow-hidden rounded-md sm:aspect-[16/9] lg:absolute lg:inset-0 lg:aspect-auto lg:rounded-none lg:rounded-tr-md"
    >
      <SmartImage
        src="/images/workspace-topdown.jpg"
        alt="Juliano visto de cima, sentado numa poltrona de couro com notebook, caderno e café num estúdio amplo e claro"
        fill
        sizes="(max-width: 1280px) 100vw, 1216px"
        quality={85}
        className="object-cover [object-position:62%_50%] lg:[mask-image:linear-gradient(to_right,transparent_1%,black_6%)]"
      />
      <div
        aria-hidden="true"
        className="absolute -inset-px hidden lg:block"
        style={{
          background:
            'linear-gradient(to top, var(--color-background-deep) 0%, rgba(10,10,10,0.5) 9%, rgba(10,10,10,0.15) 18%, transparent 28%), linear-gradient(to right, var(--color-background-deep) 0%, transparent 22%), radial-gradient(ellipse 72% 78% at 12% 12%, rgba(10,10,10,0.94) 0%, rgba(10,10,10,0.86) 45%, transparent 100%), linear-gradient(rgba(10,10,10,0.18), rgba(10,10,10,0.18))',
        }}
      />
    </Reveal>
  </div>
);

// Desktop: a linha central se desenha em verde conforme a rolagem.
const DesktopTimeline = ({ jobs }) => {
  const listRef = useRef(null);
  const fillRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    const fill = fillRef.current;
    if (!list || !fill) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const rect = list.getBoundingClientRect();
      if (!rect.height) return;
      const progress = (window.innerHeight * LINE_ANCHOR - rect.top) / rect.height;
      fill.style.transform = `scaleY(${Math.min(1, Math.max(0, progress))})`;
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    // Cobre também o "Ver mais", que muda a altura da lista.
    const observer = new ResizeObserver(schedule);
    observer.observe(list);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="hidden lg:block">
      <div aria-hidden="true" className={`${ROW_GRID} mb-6`}>
        <p className="ds-label">Trabalho</p>
        <p className="ds-label col-start-3">Formação</p>
      </div>

      <ol ref={listRef} aria-label="Experiência profissional e formação" className="relative">
        <li aria-hidden="true" role="presentation" className="absolute bottom-10 left-1/2 top-2 w-px -translate-x-1/2 bg-[var(--color-border)]">
          <span ref={fillRef} className="block h-full w-full origin-top bg-[var(--color-accent)]" style={{ transform: 'scaleY(0)' }} />
        </li>
        {/* Trecho que desce da foto até o trabalho atual. */}
        <li aria-hidden="true" role="presentation" className="absolute -top-24 left-1/2 h-[6.5rem] w-px -translate-x-1/2 bg-gradient-to-b from-transparent to-[var(--color-accent)]" />
        {jobs.map((job) => (
          <li key={jobKey(job)} className={`${ROW_GRID} relative`}>
            <span
              aria-hidden="true"
              className="col-start-2 row-start-1 mt-1 h-3.5 w-3.5 justify-self-center rounded-full"
              style={{
                background: job.current ? 'var(--color-accent)' : 'var(--color-surface-raised)',
                boxShadow: job.current
                  ? '0 0 0 4px rgba(var(--accent-rgb), 0.15), 0 0 12px rgba(var(--accent-rgb), 0.5)'
                  : '0 0 0 3px var(--color-background-deep)',
              }}
            />

            <Reveal className="col-start-1 row-start-1 pb-10">
              <p className="text-xs font-bold uppercase tracking-[0.07em] text-muted">{job.period}</p>
              <h3 className="mt-1 text-lg font-semibold text-primary">{job.role}</h3>
              <p className="text-sm" style={{ color: job.current ? 'var(--color-accent)' : 'var(--color-muted)' }}>
                {job.company}
              </p>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{job.highlight}</p>
            </Reveal>

            {job.studies && (
              <Reveal className="relative col-start-3 row-start-1 pb-10">
                {/* Um traço liga o curso ao trabalho da mesma época. */}
                <span
                  aria-hidden="true"
                  className="absolute -left-7 top-[0.65rem] h-px w-5 bg-[var(--color-accent)] opacity-50"
                />
                {job.studies.map((study) => (
                  <div key={study.name} className="mb-6 last:mb-0">
                    <p className="text-xs font-bold uppercase tracking-[0.07em] text-muted">
                      <span className="sr-only">Formação · </span>
                      {study.ongoing ? `${study.year} — Atual` : study.year}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold text-primary">{study.name}</h3>
                    <p className="text-sm text-muted">{study.place}</p>
                  </div>
                ))}
              </Reveal>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
};

// Mobile: cargo, empresa e período; o toque abre os detalhes.
const MobileJobs = ({ jobs }) => {
  const [openKey, setOpenKey] = useState(jobKey(TIMELINE[0]));

  return (
    <div className="lg:hidden">
      <h3 id="experiencia-title" className="ds-h3 mb-5 text-primary">Experiência</h3>
      <ol aria-labelledby="experiencia-title" className="border-t border-[var(--color-border)]">
        {jobs.map((job, index) => {
          const key = jobKey(job);
          const isOpen = openKey === key;
          const panelId = `percurso-detalhe-${index}`;

          return (
            <li key={key} className="border-b border-[var(--color-border)]">
              <h4>
                <button
                  type="button"
                  onClick={() => setOpenKey(isOpen ? null : key)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="mono-focus-ring flex w-full items-center justify-between gap-4 py-4 text-left"
                >
                  <span className="min-w-0">
                    <span className="block text-base font-semibold leading-snug text-primary">{job.role}</span>
                    <span className="mt-1 block text-sm font-normal" style={{ color: job.current ? 'var(--color-accent)' : 'var(--color-text)' }}>
                      {job.company}
                    </span>
                    <span className="mt-0.5 block text-xs font-normal text-muted">{job.period}</span>
                  </span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                    className={`h-5 w-5 shrink-0 text-muted transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </button>
              </h4>
              <div
                id={panelId}
                className={`grid transition-all duration-300 ease-out ${isOpen ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'}`}
              >
                <div className="overflow-hidden">
                  <p className="pb-5 pr-9 text-sm leading-relaxed text-muted">{job.highlight}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

const MobileStudies = () => (
  <div className="mt-14 lg:hidden">
    <h3 id="formacao-title" className="ds-h3 mb-5 text-primary">Formação</h3>
    <ol
      aria-labelledby="formacao-title"
      className="divide-y divide-[var(--color-border)] bg-surface px-5"
      style={{ borderRadius: 'var(--radius-md)' }}
    >
      {STUDIES.map((study) => (
        <li key={study.name} className="grid grid-cols-[4rem_minmax(0,1fr)] items-baseline gap-x-4 py-5">
          <p className="text-2xl font-bold tabular-nums tracking-tight" style={{ color: study.ongoing ? 'var(--color-accent)' : 'var(--color-text)' }}>
            {study.year}
          </p>
          <div>
            <h4 className="text-base font-semibold leading-snug text-primary">{study.name}</h4>
            <p className="mt-1 text-sm text-muted">
              {study.place}
              {study.ongoing && <span className="text-[var(--color-accent)]"> · Em curso</span>}
            </p>
          </div>
        </li>
      ))}
    </ol>
  </div>
);

const ExperienceTimeline = () => {
  const [showAll, setShowAll] = useState(false);
  const visibleJobs = showAll ? TIMELINE : TIMELINE.filter((job) => !job.minor);
  const hiddenJobs = TIMELINE.filter((job) => job.minor).length;

  return (
    <section id="percurso" aria-label="Experiência e formação" className="scroll-mt-24 py-20 text-primary sm:py-24" style={{ background: 'var(--color-background-deep)' }}>
      <div className={HOME_CONTAINER}>
        <PercursoOpening />

        <div id="percurso-lista">
          <DesktopTimeline jobs={visibleJobs} />
          <MobileJobs jobs={visibleJobs} />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-1 lg:mt-0">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            aria-expanded={showAll}
            aria-controls="percurso-lista"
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

        <MobileStudies />
      </div>
    </section>
  );
};

export default ExperienceTimeline;
