import { useEffect, useRef } from 'react';

// Progresso de uma cena pinada: 0 quando o trilho encosta no topo da
// viewport, 1 quando o trecho sticky termina. Diferente do
// useScrollProgress (que mede entrada/saída), este hook assume que o
// elemento tem um filho sticky de 100svh e que o trilho é mais alto.
//
// rAF + listener passivo: só mede no frame, nunca no evento.
const useStickyProgress = (onProgress, { enabled = true } = {}) => {
  const ref = useRef(null);
  const rafRef = useRef(0);
  const progressRef = useRef(onProgress);

  useEffect(() => {
    progressRef.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    if (!enabled) return undefined;
    const el = ref.current;
    if (!el) return undefined;

    const measure = () => {
      rafRef.current = 0;
      const rect = el.getBoundingClientRect();
      // O trilho pode ter um trecho final de saída (runway) que não conta
      // no progresso da história; ele fica reservado para a próxima cena.
      const ignored = el.querySelector('[data-progress-ignore]');
      const offset = ignored ? ignored.offsetHeight : 0;
      const distance = Math.max(1, el.offsetHeight - offset - window.innerHeight);
      const value = Math.min(1, Math.max(0, -rect.top / distance));
      progressRef.current?.(value);
    };

    const schedule = () => {
      if (!rafRef.current) rafRef.current = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [enabled]);

  return ref;
};

export default useStickyProgress;
