import { motion } from './motion.js';

const PX = 4;

export function startAmbient(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, stars = [], meteors = [], motes = [], last = 0, nextMeteor = 3000, raf = 0;
  const api = { intensity: 1 };

  function resize() {
    w = Math.ceil(innerWidth / PX);
    h = Math.ceil(innerHeight / PX);
    canvas.width = w;
    canvas.height = h;
    stars = Array.from({ length: Math.floor(w * h / 220) }, () => ({ x: Math.random() * w | 0, y: Math.random() * h * 0.6 | 0, p: Math.random() * 6.28, s: 0.5 + Math.random() * 2 }));
    motes = Array.from({ length: 18 }, () => ({ x: Math.random() * w, y: Math.random() * h, v: 0.4 + Math.random() * 0.8 }));
  }

  function draw(t, dt) {
    ctx.clearRect(0, 0, w, h);
    const k = api.intensity;
    for (const s of stars) {
      const a = motion.reduced ? 0.6 : 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t / 1000 * s.s + s.p));
      ctx.fillStyle = `rgba(245,238,255,${a * k})`;
      ctx.fillRect(s.x, s.y, 1, 1);
    }
    if (motion.reduced) return;
    nextMeteor -= dt;
    if (nextMeteor < 0) {
      nextMeteor = 4000 + Math.random() * 5000;
      meteors.push({ x: Math.random() * w * 0.8 + w * 0.2, y: -4, l: 0 });
    }
    meteors = meteors.filter((m) => m.x > -20 && m.y < h);
    for (const m of meteors) {
      m.x -= dt * 0.06;
      m.y += dt * 0.03;
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = `rgba(${i ? '139,77,232' : '255,230,109'},${(1 - i / 8) * k})`;
        ctx.fillRect((m.x + i * 2) | 0, (m.y - i) | 0, 2, 1);
      }
    }
    ctx.fillStyle = `rgba(255,131,208,${0.5 * k})`;
    for (const p of motes) {
      p.y -= dt * 0.004 * p.v;
      if (p.y < 0) { p.y = h; p.x = Math.random() * w; }
      ctx.fillRect(p.x | 0, p.y | 0, 1, 1);
    }
  }

  function loop(t) {
    const dt = Math.min(50, t - last);
    last = t;
    draw(t, dt);
    raf = requestAnimationFrame(loop);
  }

  resize();
  addEventListener('resize', resize);
  motion.listeners.add((r) => {
    cancelAnimationFrame(raf);
    if (r) draw(0, 0);
    else { last = performance.now(); raf = requestAnimationFrame(loop); }
  });
  if (motion.reduced) draw(0, 0);
  else raf = requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden && !motion.reduced) { last = performance.now(); raf = requestAnimationFrame(loop); }
  });
  return api;
}
