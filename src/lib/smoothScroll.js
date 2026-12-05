// Rolagem animada própria: não depende de `scroll-behavior` do CSS nem da
// preferência de "reduzir movimento" do sistema — que transformam o scroll
// suave em salto instantâneo. Também mantém a duração controlada para
// distâncias longas, então dá para ver a tela descendo.
let animation = 0;
let previousBehavior = null;

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);

const restoreBehavior = () => {
  if (previousBehavior === null) return;
  document.documentElement.style.scrollBehavior = previousBehavior;
  previousBehavior = null;
};

export function stopScroll() {
  if (typeof window === 'undefined') return;
  if (animation) {
    window.cancelAnimationFrame(animation);
    animation = 0;
  }
  restoreBehavior();
}

export function scrollToY(top) {
  if (typeof window === 'undefined') return;
  stopScroll();

  const root = document.documentElement;
  // Enquanto animamos manualmente, o CSS não pode animar cada frame.
  previousBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';

  const max = root.scrollHeight - window.innerHeight;
  const from = window.scrollY;
  const to = Math.max(0, Math.min(max, top));
  const distance = to - from;

  if (Math.abs(distance) < 2) {
    window.scrollTo(0, to);
    restoreBehavior();
    return;
  }

  // Curta o bastante para não arrastar, longa o bastante para ser visível.
  const duration = Math.min(1100, Math.max(600, Math.abs(distance) * 0.4));
  const start = window.performance.now();

  const step = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    window.scrollTo(0, from + distance * easeInOutCubic(progress));
    if (progress < 1) {
      animation = window.requestAnimationFrame(step);
    } else {
      animation = 0;
      restoreBehavior();
    }
  };

  animation = window.requestAnimationFrame(step);
}
