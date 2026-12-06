import Reveal from '@/pages/components/Reveal';

// Cabeçalho do case: número + label, título grande e atalho para a grade.
const FeaturedHeader = ({ project }) => {
  if (!project) return null;

  return (
    <header className="fp-header">
      <Reveal>
        <div className="fp-kicker">
          <span className="fp-num">01</span>
          <span>Projeto em destaque</span>
          <span className="fp-kicker-line" aria-hidden="true" />
        </div>
      </Reveal>
      <div className="fp-header-row">
        <Reveal delay={0.08}>
          <h2 id="featured-title" className="fp-title">
            {project.title}
            <span className="fp-title-dot" aria-hidden="true">.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <a href="#portfolio" className="fp-all-link">
            Todos os projetos
            <span aria-hidden="true">→</span>
          </a>
        </Reveal>
      </div>
    </header>
  );
};

export default FeaturedHeader;
