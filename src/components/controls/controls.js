import { buildSlide, fitText } from '../slides/templates.js';
import { motion } from '../../animations/motion.js';

const $ = (s) => document.querySelector(s);
const pad = (n) => String(n).padStart(2, '0');

export function initControls(engine, ambient) {
  const slides = engine.slides;
  const N = slides.length;
  const vp = $('#viewport'), wrap = $('#wrap'), stage = $('#stage'), ov = $('#overview');
  let zoom = 1, auto = null, t0 = Date.now(), idle;

  // Ruang bawah mengikuti tinggi bar kontrol supaya slide tidak tertutup.
  function layout() {
    const bh = $('#bar').offsetHeight + 16;
    vp.style.bottom = `${bh}px`;
    $('#notes').style.bottom = `${bh}px`;
    const fit = Math.min((vp.clientWidth - 16) / 1920, (vp.clientHeight - 16) / 1080);
    const s = fit * zoom;
    engine.scale = s;
    wrap.style.width = `${1920 * s}px`;
    wrap.style.height = `${1080 * s}px`;
    stage.style.transform = `scale(${s})`;
  }
  new ResizeObserver(layout).observe(vp);
  const setZoom = (z) => { zoom = Math.max(0.5, Math.min(2.5, z)); layout(); };

  function update() {
    const i = engine.index, d = slides[i];
    if (!d) return;
    $('#counter').textContent = `${pad(i + 1)}/${N}`;
    const pct = ((i + (engine.total ? engine.step / engine.total : 1)) / N) * 100;
    $('#progress i').style.width = `${pct}%`;
    $('#progress').setAttribute('aria-valuenow', Math.round(pct));
    $('#nt-num').textContent = `${pad(i + 1)}/${N}`;
    $('#nt-title').textContent = d.title;
    $('#nt-text').textContent = d.notes || '(tidak ada catatan)';
    $('#nt-next').textContent = slides[i + 1]?.title ?? 'Selesai';
    document.querySelector('.nt-prog i').style.width = `${pct}%`;
    ambient.intensity = i ? 0.35 : 1;
  }
  engine.onChange = update;

  const full = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
  const toggle = (act, force) => {
    const b = document.querySelector(`[data-act=${act}]`);
    const v = force ?? b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', v);
    return v;
  };
  const autoplay = (on) => {
    clearInterval(auto);
    toggle('auto', on);
    if (on) auto = setInterval(() => (engine.index === N - 1 && engine.step >= engine.total ? autoplay(false) : engine.next()), 6000);
  };
  const notes = (on = !document.body.classList.contains('notes')) => {
    document.body.classList.toggle('notes', on);
    $('#notes').hidden = !on;
    toggle('notes', on);
    if (on) t0 = Date.now();
  };
  const closeOv = () => { ov.hidden = true; };
  const openOv = () => {
    const g = $('#ov-grid');
    g.innerHTML = '';
    slides.forEach((d, i) => {
      const b = document.createElement('button');
      b.className = `ov-item${i === engine.index ? ' cur' : ''}`;
      b.innerHTML = `<div class="ov-thumb"></div><span><b>${pad(i + 1)}</b>${d.title}</span>`;
      const { el } = buildSlide(d, { thumb: true });
      el.style.display = 'block';
      b.firstChild.appendChild(el);
      b.onclick = () => { closeOv(); engine.go(i); };
      g.appendChild(b);
    });
    ov.hidden = false;
    g.querySelectorAll('.ov-thumb').forEach((t) => {
      const el = t.firstChild;
      fitText(el);
      el.style.transform = `scale(${t.clientWidth / 1920})`;
    });
    g.querySelector('.cur')?.focus();
  };
  const pause = () => { motion.pause(!motion.paused); toggle('pause', motion.paused); };
  const fx = () => { const r = !motion.reduced; motion.set(r); toggle('fx', !r); };
  const exit = () => { closeOv(); autoplay(false); notes(false); setZoom(1); if (document.fullscreenElement) document.exitFullscreen(); engine.go(0); };

  const acts = {
    prev: () => engine.prev(), next: () => engine.next(), start: () => engine.next(), overview: openOv, closeov: closeOv,
    auto: () => autoplay(document.querySelector('[data-act=auto]').getAttribute('aria-pressed') !== 'true'),
    notes: () => notes(), zoomin: () => setZoom(zoom + 0.25), zoomout: () => setZoom(zoom - 0.25), fit: () => setZoom(1), fx, full, exit, pause,
    replay: () => { if (motion.paused) pause(); engine.replay(); },
  };
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-act]')?.dataset.act; if (a && acts[a]) acts[a](); });

  document.addEventListener('keydown', (e) => {
    const tag = e.target.tagName;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (tag === 'SELECT' || ((tag === 'BUTTON') && (e.key === ' ' || e.key === 'Enter'))) return;
    const k = e.key;
    if (k === 'Escape') { if (!ov.hidden) closeOv(); return; }
    if (!ov.hidden) return;
    const map = { ArrowRight: 'next', ' ': 'next', PageDown: 'next', ArrowLeft: 'prev', PageUp: 'prev', f: 'full', F: 'full', o: 'overview', O: 'overview', '+': 'zoomin', '=': 'zoomin', '-': 'zoomout', 0: 'fit', p: 'notes', P: 'notes', a: 'auto', A: 'auto', m: 'fx', M: 'fx', r: 'replay', R: 'replay', k: 'pause', K: 'pause' };
    if (map[k]) { e.preventDefault(); acts[map[k]](); }
    else if (k === 'd' || k === 'D') location.href = './demo.html';
    else if (k === 'Home') engine.go(0);
    else if (k === 'End') engine.go(N - 1);
  });

  let sx = null;
  document.addEventListener('pointerdown', (e) => { sx = e.pointerType === 'touch' ? e.clientX : null; });
  document.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 70) dx < 0 ? engine.next() : engine.prev();
  });

  document.addEventListener('fullscreenchange', () => { document.body.classList.toggle('fs', !!document.fullscreenElement); layout(); });
  document.addEventListener('mousemove', () => {
    document.body.classList.remove('idle');
    clearTimeout(idle);
    idle = setTimeout(() => document.body.classList.add('idle'), 2500);
  });
  setInterval(() => {
    if (document.body.classList.contains('notes')) {
      const s = Math.floor((Date.now() - t0) / 1000);
      $('#nt-time').textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
    }
  }, 1000);

  toggle('fx', !motion.reduced);
  layout();
  update();
}
