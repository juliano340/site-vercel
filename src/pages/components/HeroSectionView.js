import { useEffect, useState } from 'react';
import Link from 'next/link';
import { HOME_CONTAINER, HOME_LINK, HOME_BUTTON } from '@/lib/homePresentation';
import HeroVideoAmbient from '@/pages/components/HeroVideoAmbient';

// Abertura cinética (estilo chamada de TV): quatro cenas curtas contam a
// trajetória — suporte, QA, desenvolvimento e análise — e encerram na
// assinatura fixa. O vídeo ambiente continua rodando por trás; nada aqui
// depende de scroll.
const SCENES = [
  { kicker: 'Suporte técnico', word: 'Eu ouvi.', ms: 2200 },
  { kicker: 'Testes e QA', word: 'Eu questionei.', ms: 2200 },
  { kicker: 'Desenvolvimento', word: 'Eu construí.', ms: 2200 },
  { kicker: 'Análise de negócios e sistemas', word: 'Eu conecto.', ms: 2600 },
];

// Rotas reais do projeto: o portfólio é âncora da home (#portfolio) e o
// currículo vive na página /sobre.
const PROJECTS_HREF = '#portfolio';
const CV_HREF = '/sobre';

const HeroSectionView = () => {
  // step === SCENES.length é a assinatura final, que permanece na tela.
  const [step, setStep] = useState(0);
  const done = step >= SCENES.length;

  useEffect(() => {
    if (done) return undefined;
    const timer = setTimeout(() => setStep((value) => value + 1), SCENES[step].ms);
    return () => clearTimeout(timer);
  }, [step, done]);

  return (
    <section
      aria-labelledby="home-title"
      className="relative flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden bg-background text-primary sm:min-h-[calc(100svh-5rem)] lg:min-h-[calc(100vh-5rem)]"
    >
      <noscript>
        <style>
          {'[data-hero-final] { position: static !important; width: auto !important; height: auto !important; overflow: visible !important; clip-path: none !important; } .hk-scene { display: none !important; }'}
        </style>
      </noscript>
      {/* ── Vídeo: loop ambiente em todas as telas (scrim embutido) ── */}
      <HeroVideoAmbient />

      {/* ── Conteúdo: bloco à direita, texto à esquerda (desktop);
             parte inferior da tela no celular ──── */}
      <div className={`${HOME_CONTAINER} relative z-20 flex flex-1 items-end pb-24 sm:pb-20 lg:items-center lg:justify-end lg:pb-0`}>
        <div className="w-full lg:max-w-xl">

          {/* Cena da abertura — sai do fluxo quando a assinatura entra */}
          {!done && (
            <div
              key={step}
              className="hk-scene"
              aria-hidden="true"
              style={{ '--hk-ms': `${SCENES[step].ms}ms` }}
            >
              <span className="hk-kicker">{SCENES[step].kicker}</span>
              <span className="hk-mask">
                <span className="hk-word">{SCENES[step].word}</span>
              </span>
              <span className="hk-bar" />
            </div>
          )}

          {/* Assinatura fixa: o h1 fica sempre no DOM (SEO e leitores de
              tela); as animações só existem em .hk-final, então começam
              no momento em que a assinatura entra. */}
          <div data-hero-final className={done ? 'hk-final' : 'hk-hidden'}>
            <h1
              id="home-title"
              tabIndex={-1}
              className="ds-display flex flex-col items-start [--hero-title-size:clamp(1.9rem,9vw,3rem)] lg:[--hero-title-size:clamp(2.6rem,6.4vw,4.4rem)]"
              style={{ fontSize: 'var(--hero-title-size)', lineHeight: 1.04, letterSpacing: '-0.025em' }}
            >
              <span className="sr-only">Juliano Pereira, desenvolvedor full stack.</span>
              <span className="hk-mask" aria-hidden="true">
                <span className="hk-line">Do papel.</span>
              </span>
              <span className="hk-mask" aria-hidden="true">
                <span className="hk-line" style={{ color: 'var(--color-accent)' }}>Para o mundo.</span>
              </span>
            </h1>
            <p className="hk-sub ds-body-lg mt-4 max-w-md text-primary/80 lg:mt-6">
              Juliano Pereira · Análise de sistemas, desenvolvimento e qualidade de software
            </p>
            <div className="hk-actions mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-x-7 lg:mt-8">
              <a href={PROJECTS_HREF} className={`${HOME_BUTTON} group`}>
                Ver projetos
                <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
              </a>
              <Link href={CV_HREF} prefetch={false} className={HOME_LINK}>
                Currículo
              </Link>
            </div>
          </div>
        </div>
      </div>

      {!done && (
        <button type="button" onClick={() => setStep(SCENES.length)} className="hk-skip">
          Pular introdução
        </button>
      )}
    </section>
  );
};

export default HeroSectionView;
