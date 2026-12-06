import { useEffect } from 'react';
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
        <SceneIntro />
        <Portfolio />
        <GitHubActivity />
        <ExperienceTimeline />
        <CtaSection />
      </main>
    </>
  );
};

export default HomePage;
