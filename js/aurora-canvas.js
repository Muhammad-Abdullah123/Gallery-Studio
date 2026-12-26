/**
 * Animated floating emerald & mint light particle field for Gallery Studio hero.
 * Uses requestAnimationFrame throttled cleanly (~30fps), pauses off-screen or when
 * tab is hidden, and respects prefers-reduced-motion.
 */

export function initAuroraCanvas(canvas, hostSection) {
  if (!canvas || !hostSection) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0.5, y: 0.45, tx: 0.5, ty: 0.45 };
  let width = 0;
  let height = 0;
  let rafId = 0;
  let lastFrame = 0;
  let visible = true;

  const particles = Array.from({ length: 34 }, (_, i) => ({
    x: ((i * 53 + 11) % 100) / 100,
    y: ((i * 37 + 19) % 100) / 100,
    vx: ((i % 2 === 0 ? 1 : -1) * (0.004 + (i % 5) * 0.0022)) / 30,
    vy: ((i % 3 === 0 ? -1 : 1) * (0.004 + (i % 4) * 0.0018)) / 30,
    r: 1.1 + (i % 4) * 0.55,
    hue: i % 3 === 0 ? '16, 185, 129' : '110, 231, 183',
    alpha: 0.18 + (i % 5) * 0.08,
    phase: i * 0.7,
  }));

  function resize() {
    const rect = hostSection.getBoundingClientRect();
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function render(timeMs, animate) {
    const t = timeMs * 0.0005;
    ctx.clearRect(0, 0, width, height);

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    // Floating emerald & mint light particles with delicate constellation links
    const maxDist = Math.min(125, width * 0.12);
    const pts = particles.map((p) => {
      if (animate) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -0.04) p.x = 1.04;
        if (p.x > 1.04) p.x = -0.04;
        if (p.y < -0.04) p.y = 1.04;
        if (p.y > 1.04) p.y = -0.04;
      }
      return {
        x: p.x * width + (pointer.x - 0.5) * 14 * p.r,
        y: p.y * height + (pointer.y - 0.5) * 10 * p.r,
        r: p.r,
        hue: p.hue,
        alpha: p.alpha * (animate ? 0.78 + Math.sin(t * 3 + p.phase) * 0.22 : 1),
      };
    });

    ctx.lineWidth = 0.6;
    for (let i = 0; i < pts.length; i += 1) {
      for (let j = i + 1; j < pts.length; j += 1) {
        const dx = pts[i].x - pts[j].x;
        const dy = pts[i].y - pts[j].y;
        const d = Math.hypot(dx, dy);
        if (d < maxDist) {
          ctx.strokeStyle = `rgba(110, 231, 183, ${((1 - d / maxDist) * 0.085).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      }
    }

    pts.forEach((pt) => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${pt.hue}, ${pt.alpha.toFixed(3)})`;
      ctx.fill();
    });
  }

  function loop(now) {
    if (!visible || document.hidden || reducedQuery.matches) {
      rafId = 0;
      return;
    }
    if (now - lastFrame >= 32) {
      lastFrame = now;
      render(now, true);
    }
    rafId = window.requestAnimationFrame(loop);
  }

  function start() {
    if (reducedQuery.matches) {
      render(0, false);
      return;
    }
    if (!rafId && visible && !document.hidden) {
      rafId = window.requestAnimationFrame(loop);
    }
  }

  function stop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  resize();
  render(0, false);

  window.addEventListener(
    'resize',
    () => {
      resize();
      if (reducedQuery.matches) render(0, false);
    },
    { passive: true }
  );

  hostSection.addEventListener(
    'pointermove',
    (e) => {
      const rect = hostSection.getBoundingClientRect();
      pointer.tx = (e.clientX - rect.left) / Math.max(1, rect.width);
      pointer.ty = (e.clientY - rect.top) / Math.max(1, rect.height);
    },
    { passive: true }
  );

  hostSection.addEventListener('pointerleave', () => {
    pointer.tx = 0.5;
    pointer.ty = 0.45;
  });

  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) start();
        else stop();
      },
      { threshold: 0.05 }
    );
    obs.observe(hostSection);
  }

  start();
}
