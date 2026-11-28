import gsap from 'gsap';
import { base, T, R, L, server, dur } from './util.js';
import { hms, ntpDelay, ntpOffset } from '../../core/clock.js';
import { motion } from '../../animations/motion.js';

const done = (d) => ({ leave: d.dispose, enter() {}, step: () => {} });

export function sync(root) {
  const offs0 = [-3, 5, 2, -6];
  const xs = [130, 300, 500, 670];
  let mode = 'ext';
  const nodes = xs.map((x, i) => server(x, 330, `N${i + 1}`, `n${i}`, '#55E8F5') + T(x, 440, '', { id: `o${i}`, size: 22, cls: 'pxt', fill: '#FFE66D' })).join('');
  const d = base(root, '0 0 800 600',
    xs.map((x, i) => L(400, 140, x, 280, { c: '#55E8F5', w: 3, dash: '8 8', id: `ln${i}` })).join('') +
    `<g id="ref"><rect x="320" y="60" width="160" height="80" fill="#17102d" stroke="#FFE66D" stroke-width="6"/>${T(400, 108, 'UTC REF', { cls: 'pxt', size: 20, fill: '#FFE66D' })}</g>` + nodes +
    T(400, 520, '', { id: 'cap', size: 20, fill: '#b9a8e6' }),
    `<button data-b="mode">MODE: EKSTERNAL</button><button data-b="go">SINKRONKAN</button><button data-b="rs">RESET</button>`);
  let o = [...offs0];
  const draw = () => o.forEach((v, i) => { d.q(`#o${i}`).textContent = `${v >= 0 ? '+' : ''}${v.toFixed(1)}s`; });
  const reset = () => { o = [...offs0]; draw(); };
  const cap = () => { d.q('#cap').textContent = mode === 'ext' ? 'Eksternal: semua node mengikuti sumber referensi (UTC).' : 'Internal: node saling menyelaraskan ke rata-rata (tanpa referensi).'; d.q('#ref').style.opacity = mode === 'ext' ? 1 : 0.2; d.qa('line[id^=ln]').forEach((l) => { l.style.opacity = mode === 'ext' ? 1 : 0.15; }); };
  const modeBtn = d.root.querySelector('[data-b=mode]');
  modeBtn.onclick = () => { mode = mode === 'ext' ? 'int' : 'ext'; modeBtn.textContent = `MODE: ${mode === 'ext' ? 'EKSTERNAL' : 'INTERNAL'}`; reset(); cap(); };
  d.root.querySelector('[data-b=rs]').onclick = reset;
  d.root.querySelector('[data-b=go]').onclick = () => {
    const target = mode === 'ext' ? 0 : o.reduce((a, b) => a + b) / o.length;
    const s = { p: 0 }, from = [...o];
    gsap.to(s, { p: 1, duration: dur(1.2), ease: 'power2.inOut', onUpdate() { o = from.map((v) => v + (target - v) * s.p); draw(); } });
    d.qa('g[id^=n]').forEach((g, i) => gsap.fromTo(g, { y: -10 }, { y: 0, duration: dur(0.4), delay: dur(i * 0.1) }));
  };
  draw(); cap();
  return done(d);
}

export function ntp(root) {
  const T0 = 1000, DL = 20, OFF = 40, PROC = 4;
  const t0 = T0, t1 = T0 + DL + OFF, t2 = t1 + PROC, t3 = T0 + DL + PROC + DL;
  const y = (t) => 90 + ((t - T0) / (t3 - T0)) * 360;
  const pts = [[0, 'Client', t0, y(t0), 'client'], [1, 'Server', t1, y(t0 + DL), 'server']];
  const d = base(root, '0 0 800 600',
    L(180, 70, 180, 480, { c: '#55E8F5', w: 6 }) + L(620, 70, 620, 480, { c: '#FF83D0', w: 6 }) +
    T(180, 50, 'CLIENT', { cls: 'px2', fill: '#55E8F5', size: 20 }) + T(620, 50, 'SERVER', { cls: 'px2', fill: '#FF83D0', size: 20 }) +
    `<g data-k="1">${L(180, y(t0), 620, y(t0 + DL), { c: '#8B4DE8', w: 3, dash: '8 8' })}${T(150, y(t0) + 6, `t0 = ${t0}`, { a: 'end', fill: '#55E8F5' })}</g>` +
    `<g data-k="2">${T(650, y(t0 + DL) + 6, `t1 = ${t1}`, { a: 'start', fill: '#FF83D0' })}</g>` +
    `<g data-k="3">${L(620, y(t0 + DL + PROC), 180, y(t3), { c: '#8B4DE8', w: 3, dash: '8 8' })}${T(650, y(t0 + DL + PROC) + 6, `t2 = ${t2}`, { a: 'start', fill: '#FF83D0' })}</g>` +
    `<g data-k="4">${T(150, y(t3) + 6, `t3 = ${t3}`, { a: 'end', fill: '#55E8F5' })}</g>` +
    `<rect id="pk" x="-12" y="-12" width="24" height="24" fill="#FFE66D" stroke="#17102d" stroke-width="3" opacity="0"/>` +
    `<g data-k="5">${R(240, 505, 320, 78, { stroke: '#FFE66D', fill: '#0f0a22' })}${T(400, 535, `delay = ${ntpDelay(t0, t1, t2, t3)} ms`, { size: 22, fill: '#55E8F5' })}${T(400, 570, `offset = ${ntpOffset(t0, t1, t2, t3)} ms`, { size: 22, fill: '#FFE66D' })}</g>`,
    `<button data-b="run">JALANKAN SIMULASI</button>`);
  const pk = d.q('#pk');
  let tl;
  const run = () => {
    tl?.kill();
    d.groups(0);
    gsap.set(pk, { opacity: 1, x: 180, y: y(t0) });
    tl = gsap.timeline({ onComplete: () => { gsap.to(pk, { opacity: 0, duration: dur(0.2) }); d.groups(5); } });
    const k = (n) => () => d.groups(n);
    tl.call(k(1)).to(pk, { x: 620, y: y(t0 + DL), duration: dur(1), ease: 'none' })
      .call(k(2)).to(pk, { duration: dur(0.4) })
      .call(k(3)).to(pk, { x: 180, y: y(t3), duration: dur(1), ease: 'none' })
      .call(k(4));
    if (motion.reduced) tl.progress(1);
  };
  d.root.querySelector('[data-b=run]').onclick = run;
  return {
    leave() { tl?.kill(); d.dispose(); },
    enter() {},
    step(n) { if (!tl || !tl.isActive()) d.groups(n); },
  };
}

export function mono(root) {
  const d = base(root, '0 0 800 600',
    R(40, 60, 340, 200, { stroke: '#FF83D0' }) + T(210, 100, 'WALL CLOCK', { cls: 'px2', fill: '#FF83D0', size: 20 }) + T(210, 180, '', { id: 'wc', cls: 'pxt', size: 32 }) +
    T(210, 230, 'bisa melompat', { size: 20, fill: '#b9a8e6' }) +
    R(420, 60, 340, 200, { stroke: '#55E8F5' }) + T(590, 100, 'MONOTONIC', { cls: 'px2', fill: '#55E8F5', size: 20 }) + T(590, 180, '', { id: 'mc', cls: 'pxt', size: 32 }) +
    T(590, 230, 'selalu naik', { size: 20, fill: '#b9a8e6' }) +
    '<polyline id="pw" points="" fill="none" stroke="#FF83D0" stroke-width="4"/><polyline id="pm" points="" fill="none" stroke="#55E8F5" stroke-width="4"/>' +
    L(40, 300, 40, 540, { c: '#b9a8e6', w: 3 }) + L(40, 540, 760, 540, { c: '#b9a8e6', w: 3 }) +
    T(400, 575, 'Timeout 5 s: ukur dengan monotonic, bukan wall clock', { size: 20, fill: '#FFE66D' }),
    `<button data-b="jump">KOREKSI NTP -3s</button><button data-b="rs">RESET</button>`);
  let t = 0, adj = 0, W = [], M = [];
  const pl = (arr, el) => d.q(el).setAttribute('points', arr.map((v, i) => `${40 + i * 6},${540 - v}`).join(' '));
  const fmt = (s) => hms(s + 36000);
  d.loop((dt) => {
    if (motion.reduced) dt = 0.016;
    t += dt;
    d.q('#wc').textContent = fmt(t + adj);
    d.q('#mc').textContent = t.toFixed(1) + ' s';
    if (!(Math.round(t * 20) % 3)) {
      W.push(((t + adj) * 12) % 230); M.push((t * 12) % 230);
      if (W.length > 118) { W.shift(); M.shift(); }
      pl(W, '#pw'); pl(M, '#pm');
    }
  });
  d.root.querySelector('[data-b=jump]').onclick = () => { adj -= 3; d.q('#wc').style.fill = '#FFE66D'; setTimeout(() => d.q('#wc').style.fill = '', 500); };
  d.root.querySelector('[data-b=rs]').onclick = () => { adj = 0; t = 0; W = []; M = []; };
  return done(d);
}

export function log(root) {
  const lines = [['10:00:00.120', 'node-A', 'login user=42'], ['10:00:00.340', 'node-B', 'cache miss key=7'], ['10:00:01.005', 'node-A', 'order created #9'], ['10:00:01.870', 'node-C', 'payment ok #9'], ['10:00:02.410', 'node-B', 'cache set key=7']];
  const d = base(root, '0 0 800 600',
    R(30, 40, 740, 460, { fill: '#0a0618', stroke: '#7DFFB0' }) + T(60, 80, '$ tail -f event.log', { size: 20, a: 'start', fill: '#7DFFB0', cls: 'px2' }) +
    lines.map(([t, n, m], i) => `<g data-k="${i + 1}">${T(60, 140 + i * 62, t, { a: 'start', size: 22, fill: '#FFE66D' })}${T(250, 140 + i * 62, n, { a: 'start', size: 22, fill: '#55E8F5' })}${T(380, 140 + i * 62, m, { a: 'start', size: 22 })}</g>`).join('') +
    T(400, 545, 'timestamp = penanda kapan event terjadi', { size: 20, fill: '#b9a8e6' }));
  let tm;
  return {
    leave() { clearInterval(tm); d.dispose(); },
    enter() {
      let n = 0;
      if (motion.reduced) return d.groups(5);
      tm = setInterval(() => { n = Math.min(5, n + 1); d.groups(n); if (n === 5) clearInterval(tm); }, 700);
    },
    step() {},
  };
}

export function ordering(root) {
  const ev = [[0, 0, 'a1'], [1, 1, 'b1'], [2, 0, 'a2'], [3, 2, 'c1'], [4, 1, 'b2'], [5, 2, 'c2']];
  const col = ['#55E8F5', '#FF83D0', '#FFE66D'];
  const d = base(root, '0 0 800 600',
    ['A', 'B', 'C'].map((n, i) => L(110, 120 + i * 140, 760, 120 + i * 140, { c: col[i], w: 4 }) + T(60, 128 + i * 140, n, { cls: 'px2', fill: col[i], size: 24 })).join('') +
    ev.map(([k, l, n]) => `<g data-k="${k + 1}"><rect x="${140 + k * 100}" y="${108 + l * 140}" width="26" height="26" fill="${col[l]}"/>${T(153 + k * 100, 98 + l * 140, n, { size: 18, cls: 'px2' })}</g>`).join('') +
    T(400, 480, 'URUTAN GLOBAL:', { cls: 'px2', size: 18, fill: '#b9a8e6' }) +
    ev.map(([k, , n]) => `<g data-k="${k + 1}">${T(140 + k * 100, 530, n + (k < 5 ? ' →' : ''), { size: 22 })}</g>`).join(''));
  let tm;
  return {
    leave() { clearInterval(tm); d.dispose(); },
    enter() {
      let n = 0;
      if (motion.reduced) return d.groups(6);
      tm = setInterval(() => { n = Math.min(6, n + 1); d.groups(n); if (n === 6) clearInterval(tm); }, 800);
    },
    step() {},
  };
}

export function skew(root) {
  const d = base(root, '0 0 800 600',
    T(120, 60, 'NODE A', { cls: 'px2', fill: '#55E8F5' }) + T(680, 60, 'NODE B (jam -3 s)', { cls: 'px2', fill: '#FF83D0', size: 18 }) +
    L(120, 80, 120, 330, { c: '#55E8F5', w: 5 }) + L(680, 80, 680, 330, { c: '#FF83D0', w: 5 }) +
    `<g data-k="1">${T(90, 138, 'send', { a: 'end', size: 20 })}${T(90, 164, '10:00:05', { a: 'end', size: 20, fill: '#FFE66D' })}${L(120, 140, 680, 260, { c: '#8B4DE8', w: 4, dash: '8 8' })}</g>` +
    `<g data-k="2">${T(710, 258, 'recv', { a: 'start', size: 20 })}${T(710, 284, '10:00:03', { a: 'start', size: 20, fill: '#FFE66D' })}</g>` +
    R(80, 370, 640, 150, { stroke: '#FFE66D', fill: '#0f0a22' }) +
    `<g data-k="3">${T(400, 420, 'Urutan menurut timestamp: recv (03) → send (05)', { size: 22, fill: '#FF83D0' })}${T(400, 460, 'Urutan sebenarnya: send → recv', { size: 22, fill: '#7DFFB0' })}${T(400, 498, 'Timestamp salah menentukan urutan', { size: 20, fill: '#FFE66D' })}</g>`);
  return { ...done(d), step: (n) => d.groups(n) };
}

export function causal(root) {
  const lane = (i) => 110 + i * 150;
  const E = { a1: [160, 0], a2: [320, 0], a3: [620, 0], b1: [250, 1], b2: [430, 1], c1: [200, 2], c2: [540, 2] };
  const col = ['#55E8F5', '#FF83D0', '#FFE66D'];
  const msgs = [['a1', 'b1'], ['b2', 'c2']];
  const edges = [['a1', 'a2'], ['a2', 'a3'], ['b1', 'b2'], ['c1', 'c2'], ...msgs];
  const P = (k) => [E[k][0], lane(E[k][1])];
  const d = base(root, '0 0 800 600',
    ['A', 'B', 'C'].map((n, i) => L(90, lane(i), 760, lane(i), { c: col[i], w: 3 }) + T(50, lane(i) + 8, n, { cls: 'px2', fill: col[i], size: 22 })).join('') +
    msgs.map(([a, b]) => `<g data-k="2">${L(...P(a), ...P(b), { c: '#F5EEFF', w: 4 })}</g>`).join('') +
    `<g data-k="1">${[['a1', 'a2'], ['a2', 'a3'], ['b1', 'b2'], ['c1', 'c2']].map(([a, b]) => L(...P(a), ...P(b), { c: '#7DFFB0', w: 6 })).join('')}</g>` +
    `<g data-k="3">${L(...P('a2'), ...P('a1'), { c: '#FFE66D', w: 1 })}${L(...P('a1'), ...P('b1'), { c: '#FFE66D', w: 8 })}${L(...P('b1'), ...P('b2'), { c: '#FFE66D', w: 8 })}${L(...P('b2'), ...P('c2'), { c: '#FFE66D', w: 8 })}${T(400, 540, 'a1 → b1 → b2 → c2  ⇒  a1 → c2', { size: 22, fill: '#FFE66D' })}</g>` +
    `<g data-k="4">${T(400, 570, 'a3 ∥ c1 : tidak ada jalur kausal (concurrent)', { size: 22, fill: '#FF83D0' })}<circle cx="${P('a3')[0]}" cy="${P('a3')[1]}" r="22" fill="none" stroke="#FF83D0" stroke-width="4" stroke-dasharray="6 4"/><circle cx="${P('c1')[0]}" cy="${P('c1')[1]}" r="22" fill="none" stroke="#FF83D0" stroke-width="4" stroke-dasharray="6 4"/></g>` +
    Object.entries(E).map(([k, [x, l]]) => `<g class="ev" data-e="${k}" style="cursor:pointer" tabindex="0"><circle cx="${x}" cy="${lane(l)}" r="16" fill="#17102d" stroke="${col[l]}" stroke-width="5"/>${T(x, lane(l) - 26, k, { size: 18, cls: 'px2' })}</g>`).join('') +
    T(400, 22, 'Klik dua event untuk melihat hubungannya', { size: 18, fill: '#b9a8e6' }) + T(400, 505, '', { id: 'rel', size: 22, fill: '#7DFFB0' }));
  const succ = {};
  edges.forEach(([a, b]) => (succ[a] ||= []).push(b));
  const reach = (a, b, seen = new Set()) => a === b || (!seen.has(a) && seen.add(a) && (succ[a] || []).some((n) => reach(n, b, seen)));
  let pick = null;
  const sel = (k, on) => d.q(`[data-e=${k}] circle`).setAttribute('fill', on ? '#FFE66D' : '#17102d');
  const click = (k) => {
    if (!pick) { pick = k; sel(k, true); d.q('#rel').textContent = `${k} dipilih`; return; }
    sel(pick, false);
    const a = pick; pick = null;
    d.q('#rel').textContent = a === k ? '' : reach(a, k) ? `${a} → ${k} (${a} terjadi sebelum ${k})` : reach(k, a) ? `${k} → ${a} (${k} terjadi sebelum ${a})` : `${a} ∥ ${k} (concurrent)`;
  };
  d.qa('.ev').forEach((g) => { g.onclick = () => click(g.dataset.e); g.onkeydown = (e) => e.key === 'Enter' && click(g.dataset.e); });
  return { ...done(d), step: (n) => d.groups(n) };
}
