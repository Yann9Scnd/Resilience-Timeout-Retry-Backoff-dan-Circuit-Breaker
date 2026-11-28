import gsap from 'gsap';
import { base, T, L, dur } from './util.js';
import { lamportLocal, lamportSend, lamportRecv } from '../../core/clock.js';
import { motion } from '../../animations/motion.js';

const COL = ['#55E8F5', '#FF83D0', '#FFE66D'];
const NAMES = ['A', 'B', 'C'];
const laneY = (i) => 130 + i * 130;

function sim(root, { controls, manual }) {
  const d = base(root, '0 0 800 600',
    NAMES.map((n, i) => L(90, laneY(i), 770, laneY(i), { c: COL[i], w: 3 }) + T(40, laneY(i) + 8, n, { cls: 'px2', size: 24, fill: COL[i] }) +
      T(40, laneY(i) + 44, '', { id: `c${i}`, cls: 'pxt', size: 22, fill: COL[i] })).join('') +
    '<g id="ev"></g><rect id="pk" x="-10" y="-10" width="20" height="20" fill="#FFE66D" stroke="#17102d" stroke-width="3" opacity="0"/>' +
    T(400, 550, '', { id: 'lg', size: 20, fill: '#FFE66D' }), controls);
  const ev = d.q('#ev');
  const C = [0, 0, 5 - 5];
  let x = 130, steps = [], si = 0, busy = false, timer = null;
  const setC = () => C.forEach((v, i) => { d.q(`#c${i}`).textContent = v; });
  const dot = (i, label) => {
    ev.insertAdjacentHTML('beforeend', `<g><rect x="${x - 13}" y="${laneY(i) - 13}" width="26" height="26" fill="${COL[i]}"/>${T(x, laneY(i) - 22, label, { cls: 'px2', size: 16 })}</g>`);
    return x;
  };
  const log = (s) => { d.q('#lg').textContent = s; };
  const reset = () => { timer?.kill(); busy = false; C[0] = C[1] = C[2] = 0; ev.innerHTML = ''; x = 130; si = 0; setC(); log(''); gsap.set(d.q('#pk'), { opacity: 0 }); };
  const adv = () => { x += 70; if (x > 740) { ev.innerHTML = ''; x = 130; } };
  function local(i) { C[i] = lamportLocal(C[i]); adv(); dot(i, C[i]); setC(); log(`${NAMES[i]}: event lokal → counter ${C[i]}`); }
  function send(i, j, done) {
    if (busy) return;
    busy = true;
    C[i] = lamportSend(C[i]); adv(); const sx = dot(i, C[i]); setC();
    const msg = C[i];
    log(`${NAMES[i]}: kirim ke ${NAMES[j]} (counter ${msg})`);
    const ex = sx + 60 > 750 ? sx : sx + 60;
    const pk = d.q('#pk');
    gsap.set(pk, { opacity: 1, x: sx, y: laneY(i) });
    gsap.to(pk, { x: ex, y: laneY(j), duration: dur(0.9), ease: 'none', onComplete() {
      x = ex; C[j] = lamportRecv(C[j], msg); dot(j, C[j]); setC();
      log(`${NAMES[j]}: terima ${msg} → max(lokal, ${msg}) + 1 = ${C[j]}`);
      ev.insertAdjacentHTML('beforeend', L(sx, laneY(i), ex, laneY(j), { c: '#F5EEFF', w: 2, dash: '6 4' }));
      gsap.set(pk, { opacity: 0 }); busy = false; done?.();
    } });
  }
  const script = [[0], [0, 1], [1], [2], [2, 1], [1, 0], [0], [1, 2]];
  C[2] = 0;
  const stepOnce = () => {
    if (busy) return;
    if (si >= script.length) { reset(); return; }
    const s = script[si++];
    if (s.length === 1) local(s[0]); else send(s[0], s[1]);
  };
  setC();
  return { d, reset, local, send, stepOnce, setPlay(p) { if (p) { timer = gsap.delayedCall(0, function f() { stepOnce(); timer = gsap.delayedCall(1.6, f); }); } else timer?.kill(); }, isBusy: () => busy };
}

export function lamport(root) {
  const ctl = `<button data-b="step">STEP</button><button data-b="play">PLAY</button><button data-b="rs">RESET</button>` +
    NAMES.map((n, i) => `<button data-b="l${i}">${n}: LOKAL</button>`).join('') + `<button data-b="s01">A→B</button><button data-b="s12">B→C</button><button data-b="s20">C→A</button>`;
  const s = sim(root, { controls: ctl });
  const { d } = s;
  let playing = false;
  const pb = root.querySelector('[data-b=play]');
  d.on('[data-b=step]', () => s.stepOnce());
  pb.onclick = () => { playing = !playing; pb.textContent = playing ? 'STOP' : 'PLAY'; s.setPlay(playing); };
  d.on('[data-b=rs]', () => { playing = false; pb.textContent = 'PLAY'; s.setPlay(false); s.reset(); });
  [0, 1, 2].forEach((i) => d.on(`[data-b=l${i}]`, () => s.local(i)));
  d.on('[data-b=s01]', () => s.send(0, 1)); d.on('[data-b=s12]', () => s.send(1, 2)); d.on('[data-b=s20]', () => s.send(2, 0));
  return { leave() { s.setPlay(false); gsap.killTweensOf(d.q('#pk')); d.dispose(); }, enter() {}, step() {} };
}

export function logical(root) {
  const s = sim(root, { controls: '' });
  const d = s.d;
  d.svg.insertAdjacentHTML('beforeend', T(400, 25, 'Jam fisik boleh berbeda; counter logis tetap menjaga sebab-akibat', { size: 18, fill: '#b9a8e6' }));
  let h = null;
  return {
    leave() { h?.kill(); gsap.killTweensOf(d.q('#pk')); d.dispose(); },
    enter() {
      if (motion.reduced) { for (let i = 0; i < 4; i++) s.stepOnce(); return; }
      h = gsap.delayedCall(0.5, function f() { s.stepOnce(); h = gsap.delayedCall(1.8, f); });
    },
    step() {},
  };
}
