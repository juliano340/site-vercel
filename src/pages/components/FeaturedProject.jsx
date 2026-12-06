import { useEffect } from 'react';
import Reveal from '@/pages/components/Reveal';
import useInView from '@/lib/useInView';
import projects, { FEATURED_PROJECT_TITLE } from '@/lib/projects';
import typingSound from '@/lib/typingSound';
import { HOME_CONTAINER } from '@/lib/homePresentation';
import FeaturedHeader from '@/pages/components/featured/FeaturedHeader';
import ProjectActions from '@/pages/components/featured/ProjectActions';
import ProjectHighlights from '@/pages/components/featured/ProjectHighlights';
import ProjectShowcase from '@/pages/components/featured/ProjectShowcase';

const HIGHLIGHTS = [
  {
    icon: 'chart',
    title: 'Dashboard em tempo real',
    text: 'Receitas, despesas e planejamento em uma visão só.',
  },
  {
    icon: 'card',
    title: 'Assinaturas com Stripe',
    text: 'Planos free e premium com checkout integrado.',
  },
  {
    icon: 'shield',
    title: 'Base segura',
    text: 'Auth.js, Prisma e PostgreSQL.',
  },
];

// Case 01: mantém o Finly como destaque, mas apresenta como um caso de
// produto — título grande, showcase com tilt e destaques escaneáveis.
const FeaturedProject = () => {
  const project = projects.find(({ title }) => title === FEATURED_PROJECT_TITLE) || projects[0];
  const [soundRef, soundInView] = useInView({ threshold: 0.4 });

  // Um whoosh baixo quando o case entra na tela, se o som estiver ligado.
  useEffect(() => {
    if (soundInView) typingSound.featuredIn();
  }, [soundInView]);

  if (!project) return null;

  const floatingTags = [project.tags[0], project.tags[3], project.tags[6]].filter(Boolean);

  return (
    <section
      id="featured-project"
      aria-labelledby="featured-title"
      className="fp-section scroll-mt-24 bg-surface text-primary"
    >
      <div ref={soundRef} className={`${HOME_CONTAINER} fp-container`}>
        <FeaturedHeader project={project} />

        <div className="fp-grid">
          <div className="fp-copy">
            <Reveal>
              <p className="fp-headline">
                Suas finanças,<br />com clareza.
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="fp-description">{project.description}</p>
            </Reveal>

            <ProjectActions project={project} tags={project.tags} />
            <ProjectHighlights items={HIGHLIGHTS} />
          </div>

          <ProjectShowcase project={project} floatingTags={floatingTags} />
        </div>
      </div>
    </section>
  );
};

export default FeaturedProject;
