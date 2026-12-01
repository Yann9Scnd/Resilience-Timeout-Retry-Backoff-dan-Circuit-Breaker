import gsap from 'gsap';
import { base, T, R, L, C, defs, dur } from './util.js';
import { lamportLocal, lamportSend, lamportRecv } from '../../core/clock.js';
import { motion } from '../../animations/motion.js';

const COL = [C.cyan, C.pink, C.y];
const laneY = (i) => 100 + i * 120;

// Mesin simulasi Lamport bersama untuk slide 19, 20, 28.
function sim(root, { names, controls, extra = '' }) {
  const d = base(root, defs(C.w) +
    names.map((n, i) => `${L(170, laneY(i), 780, laneY(i), { c: COL[i], w: 3 })}
<g id="nb${i}"><rect x="10" y="${laneY(i) - 38}" width="140" height="76" fill="${C.bg2}" stroke="${COL[i]}" stroke-width="5"/>
${T(80, laneY(i) - 12, n, { cls: 'px2', size: 16, fill: COL[i] })}${T(80, laneY(i) + 26, '0', { id: `c${i}`, cls: 'pxt', size: 24 })}</g>`).join('') +
    '<g id="ev"></g>' +
    `<g id="pk" opacity="0"><rect x="-22" y="-16" width="44" height="32" fill="${C.y}" stroke="${C.bg}" stroke-width="3"/><text id="pkv" x="0" y="8" font-size="20" text-anchor="middle" class="pxt" fill="${C.bg}">0</text></g>` +
    R(30, 450, 740, 105, { fill: C.bg, stroke: C.y }) +
    T(400, 490, '', { id: 'lg', size: 21, fill: C.w }) + T(400, 528, '', { id: 'calc', size: 23, cls: 'mono', fill: C.y }) + extra, controls);
  const ev = d.q('#ev');
  const cnt = names.map(() => 0);
  let x = 200, busy = false;
  const setC = (i, flash) => {
    d.text(`#c${i}`, cnt[i]);
    if (flash) gsap.fromTo(d.q(`#nb${i} rect`), { fill: COL[i] }, { fill: C.bg2, duration: dur(0.6) });
  };
  const dot = (i, kind, v) => {
    const y = laneY(i);
    const sh = kind === 'local' ? `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" fill="${COL[i]}"/>`
      : kind === 'send' ? `<polygon points="${x - 15},${y + 13} ${x + 15},${y + 13} ${x},${y - 15}" fill="${COL[i]}"/>`
        : `<circle cx="${x}" cy="${y}" r="14" fill="${COL[i]}"/>`;
    ev.insertAdjacentHTML('beforeend', `<g>${sh}${T(x, y - 24, v, { cls: 'px2', size: 18 })}</g>`);
    gsap.from(ev.lastChild, { scale: 0, transformOrigin: `${x}px ${y}px`, duration: dur(0.3) });
  };
  const adv = (w = 70) => { x += w; if (x > 750) { ev.innerHTML = ''; x = 200; } };
  const say = (a, b = '') => { d.text('#lg', a); d.text('#calc', b); };

  const local = (i) => {
    if (busy) return;
    const old = cnt[i];
    cnt[i] = lamportLocal(cnt[i]);
    adv(); dot(i, 'local', cnt[i]); setC(i, true);
    say(`${names[i]}: event lokal`, `counter = ${old} + 1 = ${cnt[i]}`);
  };
  // opts.relay: event "terima & teruskan" pada slide 28. Nilai counter dipakai ulang tanpa +1 (sesuai materi sumber).
  const send = (i, j, done, opts = {}) => {
    if (busy) return;
    busy = true;
    const old = cnt[i];
    if (!opts.relay) { cnt[i] = lamportSend(cnt[i]); adv(); dot(i, 'send', cnt[i]); setC(i, true); }
    const sx = x;
    const msg = cnt[i];
    if (opts.relay) say(`${names[i]}: ${opts.relay}, nilai ${msg} disertakan`, `pesan membawa LC=${msg}`);
    else say(`${names[i]}: kirim pesan ke ${names[j]}, nilai ${msg} disertakan`, `counter = ${old} + 1 = ${msg}`);
    const ex = Math.min(760, sx + (opts.gap || 90));
    const pk = d.q('#pk');
    d.text('#pkv', msg);
    gsap.set(pk, { opacity: 1, x: sx, y: laneY(i) });
    d.tl().to(pk, { x: ex, y: laneY(j), duration: dur(1.1), ease: 'power1.inOut', delay: dur(0.3) }).call(() => {
      x = ex;
      const loc = cnt[j];
      cnt[j] = lamportRecv(cnt[j], msg);
      ev.insertAdjacentHTML('afterbegin', L(sx, laneY(i), ex, laneY(j), { c: C.w, w: 2, dash: '6 4', arrow: true }));
      dot(j, 'recv', cnt[j]); setC(j, true);
      say(`${names[j]}: ${opts.recvLabel || 'terima pesan'}`, `max(lokal ${loc}, pesan ${msg}) + 1 = ${cnt[j]}`);
      gsap.set(pk, { opacity: 0 });
      busy = false;
      done?.();
    });
  };
  const reset = () => { d.tl().kill(); busy = false; cnt.fill(0); ev.innerHTML = ''; x = 200; cnt.forEach((_, i) => setC(i)); say(''); gsap.set(d.q('#pk'), { opacity: 0 }); };
  return { d, local, send, reset, isBusy: () => busy };
}

// Pemutar skrip langkah-demi-langkah.
function player(s, script, root, interval = 2.2) {
  let si = 0, h = null, playing = false;
  const stepOnce = () => {
    if (s.isBusy()) return false;
    if (si >= script.length) return false;
    script[si++]();
    return true;
  };
  const stop = () => { h?.kill(); h = null; playing = false; const b = root.querySelector('[data-b=play]'); if (b) b.textContent = 'PLAY'; };
  const play = () => {
    playing = true;
    const b = root.querySelector('[data-b=play]'); if (b) b.textContent = 'STOP';
    const f = () => { if (!playing) return; if (si >= script.length && !s.isBusy()) return stop(); stepOnce(); h = gsap.delayedCall(interval, f); };
    f();
  };
  const replay = () => { stop(); s.reset(); si = 0; play(); };
  return { stepOnce, play, stop, replay, toggle: () => (playing ? stop() : play()), resetOnly: () => { stop(); s.reset(); si = 0; } };
}

// Slide 19: counter logis berjalan otomatis.
export function logical(root) {
  const s = sim(root, { names: ['NODE A', 'NODE B', 'NODE C'], controls: '<button data-b="play">STOP</button><button data-b="rs">REPLAY</button>',
    extra: T(400, 30, 'Jam fisik tiap node tidak dipakai: hanya counter', { size: 18, fill: C.m }) });
  const sc = [() => s.local(0), () => s.send(0, 1), () => s.local(1), () => s.send(1, 2), () => s.local(2), () => s.send(2, 0)];
  const p = player(s, sc, root, 2.2);
  s.d.btn('play', p.toggle);
  s.d.btn('rs', p.replay);
  return { enter() { if (motion.reduced) sc.forEach((f) => f()); else gsap.delayedCall(0.6, p.play); }, leave() { p.stop(); s.d.dispose(); }, step() {} };
}

// Slide 20: simulasi Lamport interaktif lengkap.
export function lamport(root) {
  const ctl = '<button data-b="step">STEP</button><button data-b="play">PLAY</button><button data-b="rs">REPLAY</button>' +
    '<button data-b="l0">A: LOKAL</button><button data-b="l1">B: LOKAL</button><button data-b="l2">C: LOKAL</button>' +
    '<button data-b="s01">A→B</button><button data-b="s12">B→C</button><button data-b="s20">C→A</button>';
  const s = sim(root, { names: ['NODE A', 'NODE B', 'NODE C'], controls: ctl });
  const sc = [() => s.local(0), () => s.local(0), () => s.send(0, 1), () => s.local(2), () => s.send(1, 2), () => s.local(1), () => s.send(2, 0)];
  const p = player(s, sc, root, 2.4);
  const { d } = s;
  d.btn('step', () => { p.stop(); p.stepOnce(); });
  d.btn('play', p.toggle);
  d.btn('rs', p.replay);
  [0, 1, 2].forEach((i) => d.btn(`l${i}`, () => { p.stop(); s.local(i); }));
  d.btn('s01', () => { p.stop(); s.send(0, 1); });
  d.btn('s12', () => { p.stop(); s.send(1, 2); });
  d.btn('s20', () => { p.stop(); s.send(2, 0); });
  return {
    enter() {},
    leave() { p.stop(); d.dispose(); },
    step(n) {
      // Next menyorot aturan; demo sesuai aturan dijalankan.
      if (n === 1) { p.resetOnly(); s.local(0); }
      if (n === 2) { p.resetOnly(); s.local(0); s.send(0, 1); }
      if (n === 3) { p.resetOnly(); s.local(1); s.local(1); s.local(1); s.local(0); s.send(0, 1); }
    },
  };
}

// Slide 28: timeline tiga node dengan LC sesuai sumber.
export function three(root) {
  const s = sim(root, { names: ['NODE 1', 'NODE 2', 'NODE 3'], controls: '<button data-b="step">STEP</button><button data-b="play">PLAY</button><button data-b="rs">REPLAY</button>' });
  const sc = [
    () => s.send(0, 1, null, { gap: 150, recvLabel: 'terima (LC=2)' }),
    () => s.send(1, 2, null, { gap: 150, relay: 'teruskan', recvLabel: 'terima (LC=3)' }),
    () => s.send(2, 0, null, { gap: 150, relay: 'balas', recvLabel: 'terima balasan (LC=4)' }),
  ];
  const p = player(s, sc, root, 2.0);
  s.d.btn('step', () => { p.stop(); p.stepOnce(); });
  s.d.btn('play', p.toggle);
  s.d.btn('rs', p.replay);
  return { enter() { if (!motion.reduced) gsap.delayedCall(0.8, p.play); }, leave() { p.stop(); s.d.dispose(); }, step() {} };
}
