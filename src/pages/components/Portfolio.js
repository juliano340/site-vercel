import Reveal from '@/pages/components/Reveal';
import SectionHeader from '@/pages/components/SectionHeader';
import SmartImage from '@/pages/components/SmartImage';
import { HOME_CONTAINER } from '@/lib/homePresentation';
import projects, { FEATURED_PROJECT_TITLE } from '@/lib/projects';

const TONE_BACKGROUND = {
  indigo: 'var(--project-indigo)',
  blue: 'var(--project-blue)',
  green: 'var(--project-green)',
};

// Print dentro de uma moldura que sangra pela borda da faixa.
const BrowserShot = ({ showcase }) => (
  <div className="relative ml-6 mt-10 sm:ml-10 lg:absolute lg:inset-y-0 lg:left-0 lg:right-0 lg:m-0 lg:pt-14">
    <div className="overflow-hidden rounded-tl-xl bg-black shadow-overlay ring-1 ring-white/15 lg:w-[58rem]">
      <div aria-hidden="true" className="flex h-7 items-center gap-1.5 bg-[var(--color-surface-raised)] px-3">
        <span className="h-2 w-2 rounded-full bg-white/25" />
        <span className="h-2 w-2 rounded-full bg-white/25" />
        <span className="h-2 w-2 rounded-full bg-white/25" />
      </div>
      <div className="relative aspect-[4/3] sm:aspect-[8/5]">
        <SmartImage
          src={showcase.image}
          alt={showcase.alt}
          fill
          quality={85}
          sizes="(max-width: 1023px) 100vw, 928px"
          className="object-cover object-left-top"
        />
      </div>
    </div>
  </div>
);

const PhoneShot = ({ showcase }) => (
  <div className="mt-10 flex justify-center px-6 lg:absolute lg:inset-0 lg:mt-0 lg:items-start lg:pt-14">
    <div className="w-full max-w-[17rem] rounded-t-[2.5rem] bg-black px-2.5 pt-2.5 shadow-overlay ring-1 ring-white/15 lg:max-w-[22rem]">
      <div className="relative aspect-[1080/1650] overflow-hidden rounded-t-[2rem]">
        <SmartImage
          src={showcase.image}
          alt={showcase.alt}
          fill
          quality={85}
          sizes="352px"
          className="object-cover object-top"
        />
      </div>
    </div>
  </div>
);

// Uma faixa por projeto. No desktop elas grudam no topo e a próxima desliza
// por cima (só CSS, sem prender a rolagem). Em telas baixas, onde a faixa não
// caberia inteira, e no mobile, a lista rola normalmente.
const Portfolio = () => {
  // O projeto em destaque não se repete aqui — um projeto, um lugar.
  const showcased = projects.filter((project) => project.title !== FEATURED_PROJECT_TITLE);

  return (
    <section id="portfolio" aria-label="Projetos selecionados" className="bg-background py-20 sm:py-24">
      <div className={HOME_CONTAINER}>
        <SectionHeader
          number="02"
          label="Portfólio"
          title="Projetos selecionados"
          description="Produtos que levei da ideia ao deploy. Estão no ar, com o código aberto."
        />

        <ul className="space-y-6 lg:space-y-10">
          {showcased.map((project, index) => {
            const { showcase } = project;
            const Shot = showcase.frame === 'phone' ? PhoneShot : BrowserShot;

            return (
              <li
                key={project.title}
                className="lg:[@media(min-height:44rem)]:sticky"
                style={{ top: `calc(5.5rem + ${index} * 1rem)` }}
              >
                <article
                  className="relative overflow-hidden rounded-2xl shadow-lift ring-1 ring-white/10 lg:grid lg:min-h-[34rem] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
                  style={{ background: TONE_BACKGROUND[showcase.tone] }}
                >
                  <Reveal variant="fade" className="px-6 pt-8 sm:px-10 sm:pt-10 lg:flex lg:flex-col lg:justify-center lg:p-14">
                    <p className="text-sm font-bold text-primary">{project.title}</p>
                    <h3 className="mt-4 text-balance text-2xl font-bold leading-tight text-primary sm:text-3xl lg:text-4xl lg:leading-[1.15]">
                      {showcase.headline}
                    </h3>
                    <p className="mt-4 max-w-md text-base leading-relaxed text-white/75">{showcase.description}</p>
                    <p className="mt-5 max-w-md text-sm leading-relaxed text-white/60">{project.tags.join(' · ')}</p>
                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                      <a
                        href={project.projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mono-focus-ring mono-button-primary min-h-12 px-6 py-3"
                      >
                        Ver projeto<span className="sr-only"> {project.title} (nova aba)</span>
                      </a>
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mono-focus-ring inline-flex min-h-11 items-center text-sm font-bold text-primary underline-offset-4 hover:underline"
                      >
                        Código<span className="sr-only"> de {project.title} (nova aba)</span>
                      </a>
                    </div>
                  </Reveal>
                  <div className="relative">
                    <Shot showcase={showcase} />
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default Portfolio;
