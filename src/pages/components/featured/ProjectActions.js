import Reveal from '@/pages/components/Reveal';
import { HOME_BUTTON } from '@/lib/homePresentation';

const ProjectActions = ({ project, tags = [], visible = true, ctaVisible = true }) => {
  if (!project) return null;

  return (
    <div
      className={`fp-actions${visible ? ' is-on' : ''}`}
      aria-hidden={visible ? undefined : true}
      inert={visible ? undefined : true}
    >
      <Reveal delay={0.34}>
        <p className="fp-stack">{tags.join(' · ')}</p>
      </Reveal>

      <div
        className={`fp-cta${ctaVisible ? ' is-visible' : ''}`}
        aria-hidden={ctaVisible ? undefined : true}
        inert={ctaVisible ? undefined : true}
      >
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
      </div>
    </div>
  );
};

export default ProjectActions;
