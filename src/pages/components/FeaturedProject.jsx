import { useEffect, useRef, useState } from 'react';
import SmartImage from '@/pages/components/SmartImage';
import projects, { FEATURED_PROJECT_TITLE } from '@/lib/projects';
import { HOME_BUTTON, HOME_CONTAINER } from '@/lib/homePresentation';

const CHAPTERS = [
  {
    label: 'Dashboard',
    title: 'Quanto sobra depois das contas',
    text: 'Saldo, faturas e gastos fixos na mesma tela. O app desconta o que falta pagar e mostra o que está livre no mês.',
    src: '/images/finly-dashboard-v2.webp',
    alt: 'Dashboard do Finly com saldo em contas, valor a pagar e valor disponível no mês',
  },
  {
    label: 'Transações',
    title: 'Cada gasto fácil de achar',
    text: 'Receitas e despesas de cada mês, com filtros e categorias.',
    src: '/images/finly-transactions-v2.webp',
    alt: 'Tela de transações do Finly com receitas, despesas, filtros e categorias',
  },
  {
    label: 'Visão conjunta',
    title: 'Empresa e vida pessoal, lado a lado',
    text: 'São dois espaços separados e uma visão que soma os dois, sem contar em dobro o que passa de um para o outro.',
    src: '/images/finly-consolidado-v2.webp',
    alt: 'Visão conjunta do Finly com o resultado da empresa e o resultado pessoal',
  },
];

// Case 01. O texto rola no fluxo normal da página; no desktop o celular
// acompanha ao lado (sticky) e só troca de tela. No mobile cada capítulo
// traz a própria imagem. Nenhum conteúdo depende da animação para aparecer.
const FeaturedProject = () => {
  const project = projects.find(({ title }) => title === FEATURED_PROJECT_TITLE) || projects[0];
  const chapterRefs = useRef([]);
  const [active, setActive] = useState(0);

  // Capítulo ativo = o último que já passou do meio da viewport. É calculado
  // só pela posição atual: rolagem rápida, salto ou volta ao topo sempre
  // mostram a tela certa.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const middle = window.innerHeight / 2;
      const index = chapterRefs.current.findLastIndex(
        (el) => el && el.getBoundingClientRect().top <= middle,
      );
      setActive(Math.max(0, index));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <section id="featured-project" aria-labelledby="featured-title" className="bg-surface">
      <div className={`${HOME_CONTAINER} py-20 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16 lg:py-0`}>
        <div>
          <header className="lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:py-24">
            <p className="ds-label mb-4 flex items-center gap-3">
              <span
                className="inline-flex h-6 items-center rounded-full px-2 font-mono text-[0.65rem]"
                style={{
                  background: 'rgba(var(--accent-rgb), 0.08)',
                  color: 'var(--color-accent)',
                  border: '1px solid rgba(var(--accent-rgb), 0.2)',
                }}
              >
                01
              </span>
              Projeto em destaque
            </p>
            <h2
              id="featured-title"
              className="ds-h1 max-w-2xl text-balance text-primary lg:text-5xl lg:leading-[1.1]"
            >
              {project.title}: finanças pessoais e da empresa, sem misturar.
            </h2>
            <p className="ds-body-lg mt-5 max-w-xl text-muted">
              Criei este app para controlar receitas, despesas e o planejamento do mês. Está no ar.
            </p>
            <a
              href={project.projectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${HOME_BUTTON} mt-8 w-full sm:w-auto lg:self-start`}
            >
              Abrir o {project.title}<span className="sr-only"> (nova aba)</span>
            </a>
            <p className="mt-8 max-w-xl text-sm leading-relaxed text-muted">{project.tags.join(' · ')}</p>
          </header>

          <ol className="mt-16 grid gap-16 lg:mt-0 lg:block lg:pb-[12svh]">
            {CHAPTERS.map((chapter, index) => (
              <li
                key={chapter.label}
                ref={(el) => { chapterRefs.current[index] = el; }}
                className="lg:flex lg:min-h-[64svh] lg:flex-col lg:justify-center"
              >
                <div
                  className={`lg:border-l-2 lg:pl-8 lg:transition-colors lg:duration-300 ${
                    active === index ? 'lg:border-[var(--color-accent)]' : 'lg:border-[var(--color-surface-raised)]'
                  }`}
                >
                  <p className="ds-label mb-3">{chapter.label}</p>
                  <h3 className="ds-h3 max-w-lg text-balance text-primary lg:text-4xl lg:leading-tight">{chapter.title}</h3>
                  <p className="ds-body mt-4 max-w-lg text-muted lg:text-lg">{chapter.text}</p>
                </div>

                <div className="relative mt-6 aspect-[4/5] overflow-hidden rounded-2xl sm:max-w-sm lg:hidden">
                  <SmartImage
                    src={chapter.src}
                    alt={chapter.alt}
                    fill
                    sizes="(max-width: 639px) 100vw, 384px"
                    className="object-cover object-top"
                  />
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="hidden lg:block">
          <div className="sticky top-0 flex h-[100svh] items-center justify-center">
            <div className="w-[min(20rem,calc((100svh-11rem)/2))] rounded-[2.75rem] bg-black p-2.5 shadow-overlay ring-1 ring-white/15">
              <div className="overflow-hidden rounded-[2.15rem] bg-white">
                <div className="flex h-8 items-end justify-center" aria-hidden="true">
                  <span className="h-5 w-20 rounded-full bg-black" />
                </div>
                {/* As telas ficam empilhadas: a de cima aparece ou some sobre
                    a anterior, sem piscar o fundo no meio da troca. */}
                <div className="relative aspect-[1/2]">
                  {CHAPTERS.map((chapter, index) => (
                    <div
                      key={chapter.src}
                      aria-hidden={index === active ? undefined : true}
                      className={`absolute inset-0 transition-opacity duration-300 ease-out ${
                        index <= active ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <SmartImage src={chapter.src} alt={chapter.alt} fill sizes="320px" className="object-cover object-top" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProject;
