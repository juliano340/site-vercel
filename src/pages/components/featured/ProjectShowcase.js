import Reveal from '@/pages/components/Reveal';
import SmartImage from '@/pages/components/SmartImage';
import useTilt from '@/lib/useTilt';

const SCREENS = [
  {
    label: 'Visão geral',
    alt: 'Dashboard do Finly com saldo, receitas e despesas do mês',
  },
  {
    label: 'Categorias',
    alt: 'Tela de transações do Finly com categorias e valores',
  },
  {
    label: 'Planejamento',
    alt: 'Tela de planejamento mensal do Finly',
  },
];

// Vitrine do Finly: iPhone com uma captura de demonstração do app; a cada
// beat da história a tela dá um zoom/pan sutil. Sem chrome de navegador/PDF.
const ProjectShowcase = ({ project, beat = 0 }) => {
  const tilt = useTilt({ max: 5 });
  const screen = SCREENS[beat] || SCREENS[0];

  if (!project) return null;

  return (
    <Reveal variant="blur" delay={0.12} className="fp-showcase-wrap">
      <div
        className="fp-showcase"
        data-beat={beat}
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={tilt.onPointerLeave}
      >
        <div className="fp-glow" aria-hidden="true" />

        <div className="fp-phone">
          <span className="fp-phone-island" aria-hidden="true" />
          <span className="fp-phone-btn fp-phone-btn-a" aria-hidden="true" />
          <span className="fp-phone-btn fp-phone-btn-b" aria-hidden="true" />

          <div className="fp-phone-screen">
            <div className="fp-phone-status" aria-hidden="true">
              <span>9:41</span>
              <span className="fp-phone-status-icons">
                <i /><i /><i />
              </span>
            </div>
            <div className="fp-phone-shot">
              <SmartImage
                src="/images/finly-demo.webp"
                alt={screen.alt}
                width={390}
                height={780}
                sizes="(max-width: 1023px) 70vw, 320px"
                className="h-full w-full object-contain object-top"
              />
            </div>
            <span className="fp-glare" aria-hidden="true" />
          </div>
        </div>

        <div className="fp-showcase-caption" aria-hidden="true">
          <span>Finly</span>
          {screen.label}
        </div>

        <a
          href={project.projectUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="fp-live-pill"
        >
          <i aria-hidden="true" />
          no ar
        </a>
      </div>
    </Reveal>
  );
};

export default ProjectShowcase;
