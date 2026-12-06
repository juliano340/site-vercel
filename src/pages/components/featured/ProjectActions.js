import Reveal from '@/pages/components/Reveal';
import { HOME_BUTTON } from '@/lib/homePresentation';

const ProjectActions = ({ project, tags = [] }) => {
  if (!project) return null;

  return (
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
        </div>
      </Reveal>

      <Reveal delay={0.42}>
        <p className="fp-stack">{tags.join(' · ')}</p>
      </Reveal>
    </div>
  );
};

export default ProjectActions;
