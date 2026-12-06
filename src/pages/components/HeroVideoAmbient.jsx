import { useCallback, useEffect, useRef, useState } from 'react';

// Loop ambiente: o vídeo roda sozinho, sem pin e sem scrub.
// Poster é o LCP; o vídeo entra depois, em idle, para não competir
// com a primeira pintura. Em prefers-reduced-motion fica só o poster.

// v1 = grade azul/roxo · v2 = grade verde (casada com o accent do site)
const SRC_DESKTOP = '/video/hero/hero-ambient-v2.webm';
const SRC_MOBILE = '/video/hero/hero-ambient-720-v2.webm';
const SRC_DESKTOP_MP4 = '/video/hero/hero-ambient-v2.mp4';
const SRC_MOBILE_MP4 = '/video/hero/hero-ambient-720-v2.mp4';

// Botar autoplay pra funcionar exige muted + playsInline; o retry no
// canplay cobre o caso do Safari em economia de energia, que recusa o
// play() inicial e libera quando o usuário volta a interagir.
const HeroVideoAmbient = ({ onGlitch }) => {
  const videoRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const onGlitchRef = useRef(onGlitch);
  const playedOnceRef = useRef(false);
  const lastGlitchRef = useRef(0);

  useEffect(() => {
    onGlitchRef.current = onGlitch;
  }, [onGlitch]);

  const fireGlitch = useCallback(() => {
    const now = window.performance.now();
    if (now - lastGlitchRef.current < 1500) return;
    lastGlitchRef.current = now;
    onGlitchRef.current?.();
  }, []);

  const handlePlaying = () => {
    if (playedOnceRef.current) return;
    playedOnceRef.current = true;
    fireGlitch();
  };

  // ── Carregamento preguiçoso: nunca compete com o primeiro paint ──
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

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

  // O clipe tem o efeito de glitch na emenda do loop. Avisa o texto/som
  // quando entra nos últimos 300ms e quando o vídeo dá a volta.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    let frame = 0;
    let lastTime = 0;
    let firedForEnd = false;

    const tick = () => {
      if (!video.paused && !document.hidden) {
        const duration = video.duration || 0;
        const time = video.currentTime;

        if (lastTime > 1 && time + 1 < lastTime) {
          fireGlitch();
          firedForEnd = false;
        } else if (duration && time > duration - 0.3 && !firedForEnd) {
          firedForEnd = true;
          fireGlitch();
        }
        if (duration && time < duration - 0.5) firedForEnd = false;
        lastTime = time;
      }
      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [fireGlitch]);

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
      {/* Poster estático (mesmo srcSet de tamanhos, servido direto pelo CDN):
          evita o otimizador de imagens no LCP e já sai com cache imutável. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/video/hero/hero-ambient-poster-v2-1280.webp"
        srcSet="/video/hero/hero-ambient-poster-v2-640.webp 640w, /video/hero/hero-ambient-poster-v2-960.webp 960w, /video/hero/hero-ambient-poster-v2-1280.webp 1280w, /video/hero/hero-ambient-poster-v2.webp 1920w"
        sizes="100vw"
        alt=""
        loading="eager"
        fetchPriority="high"
        decoding="sync"
        className="hk-media absolute inset-0 h-full w-full object-cover"
      />

      <video
        ref={videoRef}
        muted
        loop
        playsInline
        aria-hidden="true"
        preload="none"
        disablePictureInPicture
        onPlaying={handlePlaying}
        onCanPlay={handleCanPlay}
        onLoadedData={() => setVisible(true)}
        className="hk-media absolute inset-0 h-full w-full object-cover transition-opacity duration-300 motion-reduce:transition-none"
        style={{ opacity: visible ? 1 : 0 }}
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
