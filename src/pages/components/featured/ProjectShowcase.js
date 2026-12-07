import { useEffect, useRef, useState } from 'react';
import SmartImage from '@/pages/components/SmartImage';
import useTilt from '@/lib/useTilt';

const SCREENS = [
  {
    src: '/images/finly-dashboard.webp',
    label: 'Visão geral',
    alt: 'Dashboard do Finly com saldo, receitas e despesas do mês',
  },
  {
    src: '/images/finly-transactions.webp',
    label: 'Transações',
    alt: 'Tela de transações do Finly com receitas, despesas e categorias',
  },
  {
    src: '/images/finly-consolidado.webp',
    label: 'Visão conjunta',
    alt: 'Visão conjunta do Finly com resultado da empresa e da vida pessoal',
  },
];

// Vitrine do Finly: o iPhone entra de fora da cena (direita no desktop,
// baixo no celular). Cada beat troca a captura dentro da tela com um
// crossfade curto; a câmera do aparelho muda de leve.
const ProjectShowcase = ({ project, beat = 0, entered = false }) => {
  const tilt = useTilt({ max: 5 });
  const screenIndex = Math.max(0, Math.min(SCREENS.length - 1, beat - 1));
  const screen = SCREENS[screenIndex];
  const [prevIndex, setPrevIndex] = useState(screenIndex);
  const lastScreen = useRef(screenIndex);

  useEffect(() => {
    if (lastScreen.current !== screenIndex) {
      setPrevIndex(lastScreen.current);
      lastScreen.current = screenIndex;
    }
  }, [screenIndex]);

  if (!project) return null;

  return (
    <div className="fp-showcase-wrap">
      <div
        className={`fp-showcase${entered ? ' is-entered' : ''}`}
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

            <div className="fp-phone-shots">
              {SCREENS.map((item, index) => {
                const active = index === screenIndex;
                const previous = !active && index === prevIndex;
                return (
                  <div
                    key={item.src}
                    className={`fp-phone-shot${active ? ' is-active' : ''}${previous ? ' is-prev' : ''}`}
                    aria-hidden={active ? undefined : true}
                  >
                    <SmartImage
                      src={item.src}
                      alt={item.alt}
                      width={390}
                      height={780}
                      sizes="(max-width: 1023px) 58vw, 320px"
                      loading="eager"
                      className="h-full w-full object-contain object-top"
                    />
                  </div>
                );
              })}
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
    </div>
  );
};

export default ProjectShowcase;
