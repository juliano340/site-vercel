import Reveal from '@/pages/components/Reveal';
import SmartImage from '@/pages/components/SmartImage';
import useInView from '@/lib/useInView';
import useTilt from '@/lib/useTilt';

const ProjectShowcase = ({ project, floatingTags = [] }) => {
  const [frameRef, inView] = useInView({ threshold: 0.35 });
  const tilt = useTilt({ max: 6 });

  let host = project.projectUrl;
  try {
    host = new URL(project.projectUrl).host;
  } catch {
    // Mantém a URL crua se não for um endereço válido.
  }

  return (
    <Reveal variant="blur" delay={0.12} className="fp-showcase-wrap">
      <div
        ref={frameRef}
        className="fp-showcase"
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={tilt.onPointerLeave}
      >
        <div className="fp-glow" aria-hidden="true" />

        <div className="fp-window">
          <div className="fp-window-bar">
            <span className="fp-dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="fp-url">{host}</span>
            <span className="fp-live"><i aria-hidden="true" /> no ar</span>
          </div>

          <a
            href={project.projectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="fp-shot mono-focus-ring"
            aria-label={`Visitar ${project.title} (nova aba)`}
          >
            <div className={`featured-camera ${inView ? 'is-in' : ''}`}>
              <div className="featured-camera-zoom">
                <SmartImage
                  src={project.imageUrl}
                  alt={`Página inicial do ${project.title}`}
                  width={1600}
                  height={1000}
                  sizes="(max-width: 1023px) 100vw, 760px"
                  className="h-auto w-full"
                />
              </div>
            </div>
            <span className="fp-glare" aria-hidden="true" />
          </a>
        </div>

        {floatingTags.map((tag, index) => (
          <span key={tag} className={`fp-float fp-float-${index + 1}`}>{tag}</span>
        ))}
      </div>
    </Reveal>
  );
};

export default ProjectShowcase;
