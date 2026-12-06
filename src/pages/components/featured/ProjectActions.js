import Reveal from '@/pages/components/Reveal';
import { HOME_BUTTON, HOME_LINK } from '@/lib/homePresentation';

const ProjectActions = ({ project, tags }) => (
  <div className="fp-actions">
    <Reveal delay={0.34}>
      <div className="fp-cta-row">
        <a
          href={project.projectUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={HOME_BUTTON}
        >
          Abrir o {project.title}
          <span aria-hidden="true">↗</span>
          <span className="sr-only"> (nova aba)</span>
        </a>
        <a
          href={project.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={HOME_LINK}
        >
          Ver código
          <span className="sr-only"> (nova aba)</span>
        </a>
      </div>
    </Reveal>

    <Reveal delay={0.42}>
      <ul className="fp-tags" aria-label="Tecnologias do projeto">
        {tags.map((tag) => (
          <li key={tag} className="fp-tag">{tag}</li>
        ))}
      </ul>
    </Reveal>
  </div>
);

export default ProjectActions;
