<script lang="ts">
  import { onMount } from 'svelte';

  let canvasEl: HTMLCanvasElement | null = $state(null);
  let pointerGlowEl: HTMLDivElement | null = $state(null);

  interface Mote {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
    depth: number;
    phase: number;
    speed: number;
    baseAlpha: number;
    accent: boolean;
    flare: boolean;
  }

  onMount(() => {
    if (!canvasEl) return;
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isFxOff = document.body.classList.contains('fx-off');
    let accentRgb =
      getComputedStyle(document.documentElement).getPropertyValue('--color-main-rgb').trim() ||
      '255, 59, 105';

    let width = 0;
    let height = 0;
    let motes: Mote[] = [];
    let rafId = 0;
    let targetMx = 0;
    let targetMy = 0;
    let curMx = 0;
    let curMy = 0;

    const spawnMote = (w: number, h: number): Mote => {
      const r = Math.random() * 1.55 + 0.65;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -(Math.random() * 0.16 + 0.04),
        r,
        depth: Math.random() * 0.8 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.015 + 0.007,
        baseAlpha: Math.random() * 0.42 + 0.22,
        accent: Math.random() > 0.35,
        flare: r > 1.75 && Math.random() > 0.55,
      };
    };

    const resize = () => {
      if (!canvasEl) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvasEl.width = Math.floor(width * dpr);
      canvasEl.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.max(22, Math.min(46, Math.floor((width * height) / 36000)));
      motes = Array.from({ length: targetCount }, () => spawnMote(width, height));
    };

    const renderFrame = () => {
      if (isFxOff || reducedMotion.matches || document.hidden) {
        ctx.clearRect(0, 0, width, height);
        rafId = 0;
        return;
      }

      rafId = requestAnimationFrame(renderFrame);
      ctx.clearRect(0, 0, width, height);

      curMx += (targetMx - curMx) * 0.045;
      curMy += (targetMy - curMy) * 0.045;

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.x += m.vx;
        m.y += m.vy;
        m.phase += m.speed;

        if (m.y < -12) {
          m.y = height + 12;
          m.x = Math.random() * width;
        } else if (m.x < -12) {
          m.x = width + 12;
        } else if (m.x > width + 12) {
          m.x = -12;
        }

        const px = m.x + curMx * 22 * m.depth;
        const py = m.y + curMy * 18 * m.depth;
        const pulse = 0.58 + 0.42 * Math.sin(m.phase);
        const alpha = m.baseAlpha * pulse;
        const rgb = m.accent ? accentRgb : '245, 230, 235';

        // Soft outer halo
        ctx.beginPath();
        ctx.arc(px, py, m.r * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.22).toFixed(3)})`;
        ctx.fill();

        // Crisp core
        ctx.beginPath();
        ctx.arc(px, py, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();

        // Subtle 4-point glint on larger accent motes
        if (m.flare && pulse > 0.72) {
          const size = m.r * 3.1;
          ctx.beginPath();
          ctx.moveTo(px - size, py);
          ctx.lineTo(px + size, py);
          ctx.moveTo(px, py - size);
          ctx.lineTo(px, py + size);
          ctx.strokeStyle = `rgba(${rgb}, ${(alpha * 0.42).toFixed(3)})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
      }
    };

    const startIfAllowed = () => {
      isFxOff = document.body.classList.contains('fx-off');
      if (!isFxOff && !reducedMotion.matches && !document.hidden) {
        if (!rafId) renderFrame();
      } else {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        ctx.clearRect(0, 0, width, height);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (isFxOff || reducedMotion.matches) return;
      targetMx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      targetMy = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      if (pointerGlowEl) {
        pointerGlowEl.style.transform = `translate3d(${e.clientX - 220}px, ${e.clientY - 220}px, 0)`;
        pointerGlowEl.style.opacity = '1';
      }
    };

    const onMouseLeave = () => {
      if (pointerGlowEl) {
        pointerGlowEl.style.opacity = '0';
      }
    };

    const onThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<{ r: number; g: number; b: number }>).detail;
      if (detail) {
        accentRgb = `${detail.r}, ${detail.g}, ${detail.b}`;
      }
    };

    const onFxChange = () => {
      startIfAllowed();
      if (isFxOff && pointerGlowEl) {
        pointerGlowEl.style.opacity = '0';
      }
    };

    resize();
    startIfAllowed();

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('theme-color-change', onThemeChange);
    window.addEventListener('chaos-fx-change', onFxChange);
    document.addEventListener('visibilitychange', startIfAllowed);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('theme-color-change', onThemeChange);
      window.removeEventListener('chaos-fx-change', onFxChange);
      document.removeEventListener('visibilitychange', startIfAllowed);
    };
  });
</script>

<!-- Subtle cursor ambient spotlight behind solid cards -->
<div
  bind:this={pointerGlowEl}
  class="chaos-pointer-glow pointer-events-none fixed top-0 left-0 w-[440px] h-[440px] rounded-full opacity-0 transition-opacity duration-500 will-change-transform"
  style="background: radial-gradient(circle, rgba(var(--color-main-rgb), 0.09) 0%, rgba(var(--color-main-rgb), 0.025) 42%, transparent 72%);"
  aria-hidden="true"
></div>

<canvas
  bind:this={canvasEl}
  class="chaos-particles-canvas pointer-events-none fixed inset-0 w-full h-full transition-opacity duration-300"
  aria-hidden="true"
></canvas>
