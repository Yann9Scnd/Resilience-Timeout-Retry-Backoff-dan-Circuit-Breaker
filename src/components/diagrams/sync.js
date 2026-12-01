import gsap from 'gsap';
import { base, T, R, L, G, C, server, defs, dur, fmtMs } from './util.js';
import { ntpDelay, ntpOffset, hms } from '../../core/clock.js';
import { motion } from '../../animations/motion.js';

const api = (d, o = {}) => ({ enter() {}, step() {}, leave: d.dispose, ...o });

// Slide 10: eksternal vs internal.
export function sync(root) {
  const offs0 = [-3, 5, 2, -6];
  const xs = [130, 300, 500, 670];
  const d = base(root,
    xs.map((x, i) => `<line id="ln${i}" x1="400" y1="140" x2="${x}" y2="290" stroke="${C.cyan}" stroke-width="3" stroke-dasharray="8 8"/>`).join('') +
    xs.map((x, i) => (i < 3 ? `<line class="peer" x1="${x}" y1="330" x2="${xs[i + 1]}" y2="330" stroke="${C.pink}" stroke-width="3" stroke-dasharray="6 6"/>` : '')).join('') +
    `<g id="ref"><rect x="300" y="50" width="200" height="90" fill="${C.bg}" stroke="${C.y}" stroke-width="6"/>${T(400, 88, 'UTC', { cls: 'pxt', size: 20, fill: C.y })}${T(400, 120, 'Jam Atom', { size: 18, fill: C.y })}</g>` +
    xs.map((x, i) => server(x, 340, `N${i + 1}`, `n${i}`, C.cyan) + T(x, 450, '', { id: `o${i}`, size: 22, cls: 'pxt', fill: C.y })).join('') +
    T(400, 500, '', { id: 'cap', size: 19, fill: C.m }) + T(400, 530, '', { id: 'tol', size: 19, fill: C.g }),
    '<button data-b="ext" class="on">EKSTERNAL</button><button data-b="int">INTERNAL</button><button data-b="go">SINKRONKAN</button><button data-b="rs">RESET</button>');
  let o = [...offs0], mode = 'ext';
  const draw = () => {
    o.forEach((v, i) => d.text(`#o${i}`, `${v >= 0 ? '+' : ''}${v.toFixed(1)}s`));
    const spread = Math.max(...o) - Math.min(...o);
    d.text('#tol', spread < 0.5 ? '✓ semua node dalam batas toleransi' : `rentang selisih: ${spread.toFixed(1)} s`);
  };
  const setMode = (m) => {
    mode = m; o = [...offs0]; draw();
    root.querySelector('[data-b=ext]').classList.toggle('on', m === 'ext');
    root.querySelector('[data-b=int]').classList.toggle('on', m === 'int');
    d.text('#cap', m === 'ext' ? 'Eksternal: setiap node menyamakan jam ke sumber UTC.' : 'Internal: node saling bertukar jam dan sepakat pada rata-rata.');
    gsap.to(d.q('#ref'), { opacity: m === 'ext' ? 1 : 0.15, duration: dur(0.3) });
    gsap.to(d.qa('line[id^=ln]'), { opacity: m === 'ext' ? 1 : 0.1, duration: dur(0.3) });
    gsap.to(d.qa('.peer'), { opacity: m === 'int' ? 1 : 0.1, duration: dur(0.3) });
  };
  d.btn('ext', () => setMode('ext'));
  d.btn('int', () => setMode('int'));
  d.btn('rs', () => setMode(mode));
  d.btn('go', () => {
    const target = mode === 'ext' ? 0 : o.reduce((a, b) => a + b) / o.length;
    const s = { p: 0 }, from = [...o];
    d.tl().to(s, { p: 1, duration: dur(1.4), ease: 'power2.inOut', onUpdate() { o = from.map((v) => v + (target - v) * s.p); draw(); } });
  });
  setMode('ext');
  return api(d, { step(n) { if (n) setMode(n === 1 ? 'ext' : 'int'); } });
}

// Slide 11: simulasi NTP dengan nilai dari kode (100, 112, 113, 120).
export function ntp(root) {
  const t0 = 100, t1 = 112, t2 = 113, t3 = 120;
  const Y = (t) => 110 + (t - 100) * 16;
  const d = base(root, defs(C.y) +
    `<g transform="translate(150 50)">${R(-60, -30, 120, 56, { stroke: C.cyan })}${T(0, 6, 'KLIEN', { cls: 'px2', size: 20, fill: C.cyan })}</g>` +
    `<g transform="translate(650 50)">${R(-60, -30, 120, 56, { stroke: C.pink })}${T(0, 6, 'SERVER', { cls: 'px2', size: 20, fill: C.pink })}</g>` +
    L(150, 80, 150, 450, { c: C.cyan, w: 6 }) + L(650, 80, 650, 450, { c: C.pink, w: 6 }) +
    G(1, L(150, Y(t0), 642, Y(108), { c: C.s, w: 3, dash: '8 6', arrow: true }) + `<circle cx="150" cy="${Y(t0)}" r="9" fill="${C.cyan}"/>` + T(130, Y(t0) + 7, `t0 = ${t0}`, { a: 'end', fill: C.cyan, size: 22, cls: 'mono' })) +
    G(2, `<circle cx="650" cy="${Y(108)}" r="9" fill="${C.pink}"/>` + T(672, Y(108) + 7, `t1 = ${t1}`, { a: 'start', fill: C.pink, size: 22, cls: 'mono' })) +
    G(3, `<rect x="640" y="${Y(108)}" width="20" height="${Y(109) - Y(108)}" fill="${C.y}"/>` + T(672, Y(109) + 26, `t2 = ${t2}`, { a: 'start', fill: C.pink, size: 22, cls: 'mono' }) + T(672, Y(109) + 50, 'proses 1 ms', { a: 'start', fill: C.m, size: 16 }) + L(650, Y(109), 158, Y(t3), { c: C.s, w: 3, dash: '8 6', arrow: true })) +
    G(4, `<circle cx="150" cy="${Y(t3)}" r="9" fill="${C.cyan}"/>` + T(130, Y(t3) + 7, `t3 = ${t3}`, { a: 'end', fill: C.cyan, size: 22, cls: 'mono' })) +
    `<g id="pk" opacity="0"><rect x="-16" y="-12" width="32" height="24" fill="${C.y}" stroke="${C.bg}" stroke-width="3"/><path d="M-16 -12L0 2L16 -12" fill="none" stroke="${C.bg}" stroke-width="3"/></g>` +
    G(5, R(130, 470, 540, 100, { stroke: C.y, fill: C.bg }) +
      T(400, 508, `delay = (${t3} − ${t0}) − (${t2} − ${t1}) = ${ntpDelay(t0, t1, t2, t3)} ms`, { size: 22, fill: C.cyan, cls: 'mono' }) +
      T(400, 548, `offset = ((${t1}−${t0}) + (${t2}−${t3})) / 2 = ${ntpOffset(t0, t1, t2, t3)} ms`, { size: 22, fill: C.y, cls: 'mono' })) +
    T(400, 470, '', { id: 'st', size: 20, fill: C.w }),
    '<button data-b="run">JALANKAN</button><button data-b="all">TAMPILKAN SEMUA</button>');
  const pk = d.q('#pk');
  let tl;
  const run = () => {
    tl?.kill();
    d.groups(0);
    gsap.set(pk, { opacity: 1, x: 150, y: Y(t0) });
    const say = (n, s) => () => { d.groups(n); d.text('#st', s); };
    tl = d.tl({ onComplete: () => { gsap.to(pk, { opacity: 0, duration: dur(0.2) }); d.text('#st', ''); d.groups(5); } })
      .call(say(1, 't0: klien mengirim permintaan')).to(pk, { x: 650, y: Y(108), duration: 1.4, ease: 'none' })
      .call(say(2, 't1: server menerima (jam server)')).to({}, { duration: 0.8 })
      .call(say(3, 't2: server membalas')).to(pk, { x: 150, y: Y(t3), duration: 1.4, ease: 'none' })
      .call(say(4, 't3: klien menerima balasan')).to({}, { duration: 0.8 });
    if (motion.reduced) tl.progress(1);
  };
  d.btn('run', run);
  d.btn('all', () => { tl?.kill(); gsap.set(pk, { opacity: 0 }); d.text('#st', ''); d.groups(5); });
  return api(d, {
    enter() { gsap.delayedCall(dur(0.9), run); },
    leave() { gsap.killTweensOf(run); d.dispose(); },
    step(n) { if (n) { tl?.kill(); gsap.set(pk, { opacity: 0 }); d.text('#st', ''); d.groups(n === 1 ? 4 : 5); } },
  });
}

// Slide 12: NTP, PTP, GPS.
export function methods(root) {
  const d = base(root,
    // NTP
    `<g id="m1">${R(20, 20, 245, 520, { fill: C.bg, stroke: C.cyan })}${T(142, 60, 'NTP', { cls: 'pxt', size: 22, fill: C.cyan })}
${[0, 1, 2].map((k) => `<rect x="${112}" y="${100 + k * 120}" width="60" height="44" fill="${C.bg2}" stroke="${C.cyan}" stroke-width="4"/>${T(142, 128 + k * 120, `S${k}`, { size: 18, cls: 'px2' })}`).join('')}
${[0, 1].map((k) => L(142, 144 + k * 120, 142, 220 + k * 120, { c: C.cyan, w: 3, dash: '6 6' })).join('')}
<rect id="p1" x="134" y="150" width="16" height="16" fill="${C.y}"/>${T(142, 470, 'UDP • stratum', { size: 17, fill: C.m })}${T(142, 505, '1-50 ms', { size: 22, cls: 'mono', fill: C.y })}</g>` +
    // PTP
    `<g id="m2">${R(278, 20, 245, 520, { fill: C.bg, stroke: C.pink })}${T(400, 60, 'PTP', { cls: 'pxt', size: 22, fill: C.pink })}
${R(330, 110, 140, 70, { stroke: C.pink })}${T(400, 152, 'MASTER', { size: 16, cls: 'px2' })}${R(330, 300, 140, 70, { stroke: C.pink })}${T(400, 342, 'SLAVE', { size: 16, cls: 'px2' })}
<rect x="345" y="170" width="40" height="14" fill="${C.y}"/><rect x="345" y="296" width="40" height="14" fill="${C.y}"/>${T(420, 210, 'NIC', { size: 14, fill: C.y, cls: 'px2' })}
${L(365, 184, 365, 296, { c: C.pink, w: 3 })}<rect id="p2" x="357" y="190" width="16" height="16" fill="${C.y}"/>${T(400, 410, 'stempel waktu', { size: 17, fill: C.m })}${T(400, 434, 'oleh hardware', { size: 17, fill: C.m })}${T(400, 505, '< 1 µs', { size: 22, cls: 'mono', fill: C.y })}</g>` +
    // GPS
    `<g id="m3">${R(536, 20, 245, 520, { fill: C.bg, stroke: C.y })}${T(658, 60, 'GPS', { cls: 'pxt', size: 22, fill: C.y })}
<g transform="translate(658 130)"><rect x="-14" y="-14" width="28" height="28" fill="${C.l}"/><rect x="-54" y="-8" width="34" height="16" fill="${C.cyan}"/><rect x="20" y="-8" width="34" height="16" fill="${C.cyan}"/></g>
${[0, 1, 2].map((k) => `<path class="sig" d="M${618 - k * 14} ${200 + k * 34}q40 -18 80 0" fill="none" stroke="${C.y}" stroke-width="4"/>`).join('')}
${R(608, 330, 100, 60, { stroke: C.y })}${T(658, 368, 'STRATUM 0', { size: 13, cls: 'px2' })}${T(658, 434, 'jam atom satelit', { size: 17, fill: C.m })}${T(658, 505, '10-100 ns', { size: 22, cls: 'mono', fill: C.y })}</g>` +
    T(400, 580, 'Makin ke kanan, makin akurat (dan makin mahal)', { size: 18, fill: C.m }));
  if (!motion.reduced) {
    d.tl({ repeat: -1 }).fromTo('#p1', { y: 0 }, { y: 240, duration: 2.4, ease: 'steps(12)' });
    d.tl({ repeat: -1, yoyo: true }).fromTo('#p2', { y: 0 }, { y: 90, duration: 0.6, ease: 'none' });
    d.tl({ repeat: -1 }).fromTo(d.qa('.sig'), { opacity: 0.1 }, { opacity: 1, duration: 0.4, stagger: 0.25, ease: 'steps(2)' });
  }
  return api(d, { step(n) { [1, 2, 3].forEach((k) => gsap.to(d.q(`#m${k}`), { opacity: !n || n === k ? 1 : 0.25, duration: dur(0.3) })); } });
}

// Slide 13: counter monotonic + timer transaksi.
export function monotimer(root) {
  const d = base(root,
    R(60, 40, 680, 170, { fill: C.bg, stroke: C.cyan }) + T(400, 80, 'time.monotonic()', { size: 22, cls: 'mono', fill: C.cyan }) +
    T(400, 160, '', { id: 'mc', size: 46, cls: 'pxt', fill: C.w }) +
    L(80, 300, 720, 300, { c: C.m, w: 3 }) + `<polygon points="720,290 740,300 720,310" fill="${C.m}"/>` + T(730, 335, 'maju', { size: 16, a: 'end', fill: C.m }) +
    `<rect id="cur" x="0" y="282" width="8" height="36" fill="${C.cyan}"/>` +
    `<rect id="span" x="0" y="268" width="0" height="12" fill="${C.y}" opacity="0"/>` +
    T(0, 258, 'mulai', { id: 'lm', size: 16, fill: C.y }) + T(0, 350, 'selesai', { id: 'ls', size: 16, fill: C.y }) +
    R(60, 380, 680, 150, { fill: C.bg, stroke: C.y }) +
    T(90, 420, '', { id: 'l1', a: 'start', size: 21, cls: 'mono', fill: C.m }) + T(90, 455, '', { id: 'l2', a: 'start', size: 21, cls: 'mono', fill: C.m }) +
    T(90, 500, '', { id: 'l3', a: 'start', size: 23, cls: 'mono', fill: C.g }),
    '<button data-b="tx">TRANSAKSI</button>');
  const boot = performance.now() / 1000;
  let mul = null, sel = null;
  const X = (v) => 80 + ((v % 20) / 20) * 640;
  d.qa('#lm,#ls').forEach((e) => { e.style.opacity = 0; });
  d.loop(() => {
    const v = performance.now() / 1000 - boot + 1234.5;
    d.text('#mc', v.toFixed(4));
    d.q('#cur').setAttribute('x', X(v) - 4);
    if (mul !== null && sel === null) { d.q('#span').setAttribute('width', Math.max(0, X(v) - X(mul))); }
  });
  d.btn('tx', () => {
    const now = () => performance.now() / 1000 - boot + 1234.5;
    mul = now(); sel = null;
    d.q('#span').setAttribute('x', X(mul)); d.q('#span').setAttribute('width', 0); d.q('#span').style.opacity = 1;
    d.q('#lm').setAttribute('x', X(mul)); d.q('#lm').style.opacity = 1; d.q('#ls').style.opacity = 0;
    d.text('#l1', `mulai   = ${mul.toFixed(4)}`); d.text('#l2', 'time.sleep(0.25) ...'); d.text('#l3', '');
    setTimeout(() => {
      sel = now();
      d.q('#ls').setAttribute('x', X(sel)); d.q('#ls').style.opacity = 1;
      d.text('#l2', `selesai = ${sel.toFixed(4)}`);
      d.text('#l3', `Durasi pasti: ${(sel - mul).toFixed(4)} detik`);
    }, 250);
  });
  return api(d, { enter() { setTimeout(() => root.isConnected && root.querySelector('[data-b=tx]').click(), 900); } });
}

// Slide 14: wall clock vs monotonic, dengan koreksi NTP.
export function mono(root) {
  const d = base(root,
    R(30, 40, 360, 200, { stroke: C.pink, fill: C.bg }) + T(210, 80, 'PHYSICAL (WALL-CLOCK)', { cls: 'px2', fill: C.pink, size: 17 }) +
    T(210, 130, '2026-11-26', { size: 22, cls: 'mono', fill: C.m }) + T(210, 185, '', { id: 'wc', cls: 'pxt', size: 30 }) + T(210, 222, '', { id: 'wj', size: 18, fill: C.y }) +
    R(410, 40, 360, 200, { stroke: C.cyan, fill: C.bg }) + T(590, 80, 'MONOTONIC CLOCK', { cls: 'px2', fill: C.cyan, size: 17 }) +
    T(590, 130, 'detik sejak boot', { size: 20, fill: C.m }) + T(590, 185, '', { id: 'mc', cls: 'pxt', size: 30 }) + T(590, 222, 'selalu naik', { size: 18, fill: C.g }) +
    L(60, 540, 60, 290, { c: C.m, w: 3 }) + L(60, 540, 760, 540, { c: C.m, w: 3 }) + T(760, 565, 'waktu nyata →', { size: 16, a: 'end', fill: C.m }) +
    `<polyline id="pw" fill="none" stroke="${C.pink}" stroke-width="5"/><polyline id="pm" fill="none" stroke="${C.cyan}" stroke-width="4" stroke-dasharray="10 6"/>` +
    T(80, 300, '— wall clock', { size: 17, a: 'start', fill: C.pink }) + T(80, 325, '- - monotonic', { size: 17, a: 'start', fill: C.cyan }),
    '<button data-b="back">KOREKSI NTP −3s</button><button data-b="fwd">LOMPAT +3s</button><button data-b="rs">RESET</button>');
  let t = 0, adj = 0, W = [], M = [];
  const pl = (arr, el) => d.q(el).setAttribute('points', arr.map((v, i) => `${60 + i * 5},${540 - Math.max(0, v) * 8}`).join(' '));
  d.loop((dt) => {
    t += dt || 0.016;
    d.text('#wc', hms(13 * 3600 + 15 * 60 + t + adj));
    d.text('#mc', `${(t + 4821).toFixed(1)} s`);
    if (t * 10 % 1 < (dt || 0.016) * 10) {
      W.push(t + adj); M.push(t);
      if (W.length > 140) { W = []; M = []; t = 0; adj = 0; }
      pl(W, '#pw'); pl(M, '#pm');
    }
  });
  const jump = (v) => { adj += v; d.text('#wj', v < 0 ? 'melompat MUNDUR!' : 'melompat MAJU!'); gsap.fromTo(d.q('#wc'), { fill: C.y }, { fill: C.w, duration: dur(1) }); };
  d.btn('back', () => jump(-3));
  d.btn('fwd', () => jump(3));
  d.btn('rs', () => { t = 0; adj = 0; W = []; M = []; d.text('#wj', ''); });
  return api(d);
}

// Slide 15: komponen timestamp ISO + epoch timeline.
export function timestamp(root) {
  const parts = [['2026-11-26', 'tanggal', C.cyan], ['T', 'pemisah', C.m], ['13:15:42', 'jam', C.pink], ['.819', 'milidetik', C.y], ['Z', 'UTC', C.g]];
  let x = 60;
  const segs = parts.map(([s, l, c], i) => {
    const w = s.length * 24.5;
    const g = `<g class="seg" data-i="${i}"><rect x="${x - 4}" y="70" width="${w + 8}" height="66" fill="${C.bg}" stroke="${c}" stroke-width="4"/>${T(x + w / 2, 115, s, { size: 34, cls: 'mono', fill: c })}${T(x + w / 2, i % 2 ? 192 : 166, l, { size: 16, fill: c })}</g>`;
    x += w + 14;
    return g;
  }).join('');
  const d = base(root,
    T(400, 40, 'ISO-8601 UTC', { size: 18, cls: 'px2', fill: C.m }) + segs +
    R(40, 222, 720, 150, { fill: C.bg, stroke: C.s }) + T(400, 258, 'event: order.created', { size: 20, cls: 'mono', fill: C.m }) +
    T(400, 300, 'ts = "2026-11-26T13:15:42.819Z"', { size: 22, cls: 'mono', fill: C.w }) + T(400, 340, 'epoch_ms = 1795698942819', { size: 22, cls: 'mono', fill: C.y }) +
    L(60, 470, 740, 470, { c: C.m, w: 4 }) + `<rect x="56" y="456" width="8" height="28" fill="${C.cyan}"/>` +
    T(60, 510, '1 Jan 1970', { size: 16, a: 'start', fill: C.cyan }) + T(60, 530, '00:00:00 UTC', { size: 16, a: 'start', fill: C.cyan }) +
    `<rect id="bar" x="60" y="440" width="0" height="20" fill="${C.y}"/><rect id="end" x="736" y="456" width="8" height="28" fill="${C.y}" opacity="0"/>` +
    T(740, 510, '26 Nov 2026', { size: 16, a: 'end', fill: C.y }) + T(400, 430, '', { id: 'cnt', size: 22, cls: 'mono', fill: C.y }) +
    T(400, 580, 'Epoch = jarak dari titik nol 1970 dalam satuan waktu', { size: 18, fill: C.m }),
    '<button data-b="rs">REPLAY</button>');
  const play = () => {
    const s = { v: 0 };
    d.tl().fromTo(d.qa('.seg'), { opacity: 0, y: -14 }, { opacity: 1, y: 0, stagger: 0.18, duration: dur(0.35) })
      .to(d.q('#bar'), { attr: { width: 680 }, duration: dur(2.2), ease: 'power1.in' }, '+=0.2')
      .to(s, { v: 1795698942819, duration: dur(2.2), ease: 'power1.in', onUpdate: () => d.text('#cnt', `${Math.floor(s.v)} ms`) }, '<')
      .to(d.q('#end'), { opacity: 1, duration: dur(0.2) });
  };
  let hl = 0;
  d.loop((dt) => {
    hl += dt;
    const k = Math.floor(hl / 1.2) % parts.length;
    d.qa('.seg rect').forEach((r, i) => r.setAttribute('stroke-width', i === k ? 8 : 4));
  });
  d.btn('rs', play);
  return api(d, { enter: play });
}
