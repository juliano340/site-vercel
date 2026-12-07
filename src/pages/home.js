import { useEffect, useRef } from 'react';
import SEO from '@/pages/components/SEO';
import HeroSectionView from '@/pages/components/HeroSectionView';
import FeaturedProject from '@/pages/components/FeaturedProject';
import Portfolio from '@/pages/components/Portfolio';
import GitHubActivity from '@/pages/components/GitHubActivity';
import ExperienceTimeline from '@/pages/components/ExperienceTimeline';
import CtaSection from '@/pages/components/CtaSection';
import useInView from '@/lib/useInView';
import typingSound from '@/lib/typingSound';

// Hero e case dividem a mesma "cena": o hero fica preso no topo e o case
// sobe por cima como uma folha. Quando a folha cobre a tela, o hero
// recua um pouco e escurece — a troca de cena tem profundidade.
const SceneIntro = () => {
  const [coverRef, covering] = useInView({
    rootMargin: '0px 0px -55% 0px',
    threshold: 0,
    once: false,
  });

  // Ao sair do hero/vídeo (a folha do case começa a cobrir a cena), o
  // áudio do hero é desligado de vez — não fica tocando no case.
  useEffect(() => {
    if (covering) typingSound.setEnabled(false);
  }, [covering]);

  return (
    <div className={`scene-intro${covering ? ' is-covering' : ''}`}>
      <HeroSectionView />
      <div ref={coverRef} className="scene-intro-next">
        <FeaturedProject />
      </div>
    </div>
  );
};

// Saída do case: o Portfólio sobe como uma folha escura por cima da cena
// clara. O case primeiro sobe um pouco, deixando a folha aparecer na base,
// e só então é coberto — a mesma leitura da transição do hero para o case.
const SceneFlow = () => {
  const flowRef = useRef(null);
  const outroRef = useRef(null);

  useEffect(() => {
    const flow = flowRef.current;
    const outro = outroRef.current;
    if (!flow || !outro) return undefined;

    let raf = 0;
    let lift = 80;
    const readLift = () => {
      const raw = getComputedStyle(flow).getPropertyValue('--exit-lift').trim();
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      let value = parseFloat(raw);
      if (Number.isFinite(value) && raw.endsWith('rem')) value *= rem;
      lift = Number.isFinite(value) && value > 0 ? value : 80;
    };
    const update = () => {
      raf = 0;
      const rect = outro.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // O case sobe junto com a chegada da folha; quando a subida termina,
      // a folha passa a cobrir o case. A distância vem do CSS (5rem), para
      // o encaixe entre a base do case e o topo da folha ser exato.
      const entered = Math.min(1, Math.max(0, (vh - rect.top) / lift));
      const cover = Math.min(1, Math.max(0, (vh - lift - rect.top) / Math.max(1, vh - lift)));
      flow.style.setProperty('--exit', entered.toFixed(4));
      flow.style.setProperty('--cover', cover.toFixed(4));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      readLift();
      schedule();
    };

    readLift();
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div ref={flowRef} className="scene-flow">
      <SceneIntro />
      <div ref={outroRef} className="scene-outro">
        <Portfolio />
      </div>
    </div>
  );
};

const HomePage = () => {
  return (
    <>
      <SEO
        title="Juliano Pereira | Dev Full Stack — IA e qualidade de software"
        seoTitle="Desenvolvedor Full Stack em Porto Alegre | Juliano Pereira"
        description="IA aplicada com processo de qualidade real — ISO 25010, CMMI, PSP e TDD. Do suporte em produção (Sicredi, Bling ERP) ao código, do conceito ao deploy."
        path="/home"
      />
      <main id="home-content" tabIndex={-1}>
        <SceneFlow />
        <GitHubActivity />
        <ExperienceTimeline />
        <CtaSection />
      </main>
    </>
  );
};

export default HomePage;
