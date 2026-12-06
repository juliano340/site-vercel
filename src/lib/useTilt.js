import { useCallback } from 'react';

// Tilt 3D sutil para o showcase do projeto. Só em ponteiro fino (desktop);
// no toque o handler não faz nada. As variáveis CSS alimentam o rotate e
// o brilho que segue o cursor. Usa event.currentTarget, então não precisa
// de ref própria (e não briga com refs de outros hooks).
const useTilt = ({ max = 6 } = {}) => {
  const onPointerMove = useCallback((event) => {
    const element = event.currentTarget;
    if (!element || !window.matchMedia('(pointer: fine)').matches) return;

    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    element.style.setProperty('--fp-rx', `${(0.5 - y) * max}deg`);
    element.style.setProperty('--fp-ry', `${(x - 0.5) * max}deg`);
    element.style.setProperty('--fp-mx', `${x * 100}%`);
    element.style.setProperty('--fp-my', `${y * 100}%`);
    element.classList.add('is-tilting');
  }, [max]);

  const onPointerLeave = useCallback((event) => {
    const element = event.currentTarget;
    if (!element) return;
    element.style.setProperty('--fp-rx', '0deg');
    element.style.setProperty('--fp-ry', '0deg');
    element.classList.remove('is-tilting');
  }, []);

  return { onPointerMove, onPointerLeave };
};

export default useTilt;
