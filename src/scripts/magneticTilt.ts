export interface MagneticTiltOptions {
  enabled: boolean;
  maxTilt?: number;
  restRotate?: number;
}

export function magneticTilt(node: HTMLElement, initial: MagneticTiltOptions) {
  let opts = initial;
  let rafId = 0;

  const prefersReduced = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isCoarse = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: coarse)').matches;

  const applyRest = () => {
    cancelAnimationFrame(rafId);
    if (!opts.enabled || prefersReduced() || isCoarse()) {
      node.style.transform = '';
      return;
    }
    const deg = opts.restRotate ?? 0;
    node.style.transform = deg ? `rotate(${deg}deg)` : '';
  };

  const onMove = (e: MouseEvent) => {
    if (!opts.enabled || prefersReduced() || isCoarse()) return;
    const rect = node.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const max = opts.maxTilt ?? 2.2;
    const rx = (-ny * max * 2).toFixed(2);
    const ry = (nx * max * 2).toFixed(2);

    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      node.style.transform = `perspective(950px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
    });
  };

  const onLeave = () => {
    applyRest();
  };

  applyRest();
  node.addEventListener('mousemove', onMove);
  node.addEventListener('mouseleave', onLeave);

  return {
    update(next: MagneticTiltOptions) {
      opts = next;
      applyRest();
    },
    destroy() {
      cancelAnimationFrame(rafId);
      node.removeEventListener('mousemove', onMove);
      node.removeEventListener('mouseleave', onLeave);
      node.style.transform = '';
    },
  };
}
