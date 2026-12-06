import Reveal from '@/pages/components/Reveal';

// Cabeçalho do case: uma barra compacta. A manchete que muda fica na
// história, então o topo não precisa de um título gigante.
const FeaturedHeader = ({ project }) => {
  if (!project) return null;

  return (
    <header className="fp-header">
      <Reveal>
        <div className="fp-casebar">
          <span className="fp-num">01</span>
          <span className="fp-case-label">Projeto em destaque</span>
          <h2 id="featured-title" className="fp-wordmark">
            {project.title}
            <span className="fp-title-dot" aria-hidden="true">.</span>
          </h2>
          <span className="fp-casebar-line" aria-hidden="true" />
          <a href="#portfolio" className="fp-all-link">
            Todos os projetos
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </Reveal>
    </header>
  );
};

export default FeaturedHeader;
