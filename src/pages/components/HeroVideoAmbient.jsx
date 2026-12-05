import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

// Loop ambiente: o vídeo roda sozinho, sem pin e sem scrub.
// Poster é o LCP; o vídeo entra depois, em idle, para não competir
// com a primeira pintura. Em prefers-reduced-motion fica só o poster.

// v1 = grade azul/roxo · v2 = grade verde (casada com o accent do site)
const SRC_DESKTOP = '/video/hero/hero-ambient-v2.webm';
const SRC_MOBILE = '/video/hero/hero-ambient-720-v2.webm';
const SRC_DESKTOP_MP4 = '/video/hero/hero-ambient-v2.mp4';
const SRC_MOBILE_MP4 = '/video/hero/hero-ambient-720-v2.mp4';
const POSTER = '/video/hero/hero-ambient-poster-v2.webp';

// Botar autoplay pra funcionar exige muted + playsInline; o retry no
// canplay cobre o caso do Safari em economia de energia, que recusa o
// play() inicial e libera quando o usuário volta a interagir.
const HeroVideoAmbient = () => {
  const videoRef = useRef(null);
  const [visible, setVisible] = useState(false);

  // ── Carregamento preguiçoso: nunca compete com o primeiro paint ──
  useEffect(() => {
    const video = videoRef.current;
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    let cancelled = false;
    let idleId;
    let timeoutId;

    const start = () => {
      if (cancelled) return;
      video.preload = 'auto';
      video.load();
      if (!document.hidden) {
        video.play().catch(() => {});
      }
    };

    const schedule = () => {
      if (window.requestIdleCallback) {
        idleId = window.requestIdleCallback(start, { timeout: 1500 });
      } else {
        timeoutId = window.setTimeout(start, 500);
      }
    };

    schedule();

    return () => {
      cancelled = true;
      video.pause();
      if (idleId) window.cancelIdleCallback?.(idleId);
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, []);

  // ── Pausa fora de vista e ao trocar de aba; retoma ao voltar ──
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!document.hidden) video.play().catch(() => {});
      } else {
        video.pause();
      }
    }, { threshold: 0 });
    observer.observe(video);

    const onVisibility = () => {
      if (document.hidden) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Safari em economia de energia recusa o primeiro play: tenta de novo
  // quando os dados chegam e a aba está visível.
  const handleCanPlay = () => {
    const video = videoRef.current;
    if (video && !document.hidden && video.paused) {
      video.play().catch(() => {});
    }
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-background">
      <Image
        src={POSTER}
        alt=""
        fill
        priority
        decoding="sync"
        quality={75}
        sizes="100vw"
        className="object-cover"
        style={{ objectPosition: '50% 42%' }}
      />

      <video
        ref={videoRef}
        muted
        loop
        playsInline
        aria-hidden="true"
        preload="none"
        disablePictureInPicture
        onCanPlay={handleCanPlay}
        onLoadedData={() => setVisible(true)}
        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300 motion-reduce:transition-none"
        style={{
          objectPosition: '50% 42%',
          opacity: visible ? 1 : 0,
        }}
      >
        {/* Desktop: 1080p · Mobile: 720p (menos peso onde a rede pune) */}
        <source src={SRC_DESKTOP} type="video/webm" media="(min-width: 769px)" />
        <source src={SRC_MOBILE} type="video/webm" media="(max-width: 768px)" />
        <source src={SRC_DESKTOP_MP4} type="video/mp4" media="(min-width: 769px)" />
        <source src={SRC_MOBILE_MP4} type="video/mp4" media="(max-width: 768px)" />
      </video>

      {/* Scrim desktop: topo (menu), direita (texto) e base (CTA).
          O gradiente horizontal é o espelho do original: o sujeito do
          vídeo fica à esquerda, então o texto entra pela direita. */}
      <div
        className="absolute inset-0 hidden lg:block"
        style={{
          background:
            'linear-gradient(180deg, rgba(18,18,18,0.92) 0%, rgba(18,18,18,0.34) 16%, rgba(18,18,18,0.16) 52%, rgba(18,18,18,0.88) 100%), ' +
            'linear-gradient(264deg, rgba(18,18,18,0.95) 0%, rgba(18,18,18,0.74) 28%, rgba(18,18,18,0.34) 58%, rgba(18,18,18,0.06) 82%, rgba(18,18,18,0.18) 100%)',
        }}
      />
      {/* Vinheta: fecha as bordas sem apagar o centro */}
      <div
        className="absolute inset-0 hidden lg:block"
        style={{ background: 'radial-gradient(120% 90% at 50% 42%, transparent 42%, rgba(0,0,0,0.42) 100%)' }}
      />
      {/* Mobile: scrim do topo (menu) + degradê forte na base, onde o texto
          entra sobre o vídeo — o frame vira fundo do bloco, não player. */}
      <div
        className="absolute inset-0 lg:hidden"
        style={{
          background:
            'linear-gradient(180deg, rgba(18,18,18,0.24) 0%, rgba(18,18,18,0) 28%, rgba(18,18,18,0.15) 46%, rgba(18,18,18,0.8) 76%, var(--color-background) 100%)',
        }}
      />
    </div>
  );
};

export default HeroVideoAmbient;
