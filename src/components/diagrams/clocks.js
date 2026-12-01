import gsap from 'gsap';
import { base, T, R, L, G, C, server, clockFace, setHand, dur } from './util.js';
import { driftPerDay } from '../../core/clock.js';
import { motion } from '../../animations/motion.js';

const api = (d, o = {}) => ({ enter() {}, step() {}, leave: d.dispose, ...o });

// Slide 4: empat skenario yang bergantung pada waktu bersama.
export function servers(root) {
  const pos = [[140, 120, 'TRANSAKSI'], [660, 120, 'CACHE'], [140, 400, 'AUDIT'], [660, 400, 'JADWAL']];
  const det = [
    ['Write A ts=.050  vs  Write B ts=.020', 'Timestamp terbesar menang (LWW)'],
    ['token exp = iat + 15 menit', 'TTL dihitung dari jam node'],
    ['srv1 09:00:01 → srv2 09:00:03 → srv3 09:00:04', 'Kronologi disusun dari timestamp'],
    ['cron 02:00 → hanya satu node yang jalan', 'Node sepakat kapan jadwal tiba'],
  ];
  const d = base(root,
    pos.map(([x, y], i) => `<line id="ln${i}" x1="400" y1="260" x2="${x}" y2="${y}" stroke="${C.cyan}" stroke-width="3" stroke-dasharray="10 10"/>`).join('') +
    `<circle cx="400" cy="260" r="62" fill="${C.bg}" stroke="${C.y}" stroke-width="6"/><line id="hh" x1="400" y1="260" x2="400" y2="215" stroke="${C.y}" stroke-width="6"/>` +
    T(400, 352, 'WAKTU BERSAMA', { size: 16, cls: 'px2', fill: C.cyan }) +
    pos.map(([x, y, l], i) => server(x, y, l, `sv${i}`)).join('') +
    R(60, 500, 680, 80, { fill: C.bg }) +
    det.map(([a, b], i) => G(i + 1, T(400, 532, a, { size: 21, fill: C.y, cls: 'mono' }) + T(400, 564, b, { size: 19, fill: C.m }), 'only')).join('') +
    G(0, T(400, 548, 'Tekan Next untuk mengaktifkan tiap skenario', { size: 19, fill: C.m }), 'only'));
  d.qa('line[stroke-dasharray]').forEach((l) => gsap.to(l, { strokeDashoffset: -40, duration: 1.2, ease: 'none', repeat: -1 }));
  d.loop((dt) => { d.q('#hh').dataset.a = (+(d.q('#hh').dataset.a || 0) + dt * 60) % 360; setHand(d.q('#hh'), d.q('#hh').dataset.a, 400, 260); });
  return api(d, {
    step(n) {
      d.only(n);
      pos.forEach((_, i) => {
        gsap.to([d.q(`#sv${i}`), d.q(`#ln${i}`)], { opacity: !n || n === i + 1 ? 1 : 0.25, duration: dur(0.3) });
        if (n === i + 1) gsap.fromTo(d.q(`#sv${i}`), { scale: 1.12, transformOrigin: '50% 50%' }, { scale: 1, duration: dur(0.4) });
      });
    },
  });
}

// Slide 5: kristal → counter → OS → UTC.
export function physical(root) {
  const box = (x, label, c) => R(x, 120, 170, 220, { stroke: c }) + T(x + 85, 104, label, { size: 15, cls: 'px2', fill: c });
  const d = base(root,
    box(20, 'KRISTAL KUARSA', C.cyan) + box(215, 'REGISTER COUNTER', C.y) + box(410, 'SISTEM OPERASI', C.pink) + box(605, 'UTC', C.g) +
    `<g id="cry"><polygon points="105,160 140,225 105,290 70,225" fill="${C.cyan}" stroke="${C.w}" stroke-width="4"/></g>` +
    `<polyline id="wave" fill="none" stroke="${C.cyan}" stroke-width="3" points=""/>` +
    T(105, 330, '32.768 Hz', { size: 18 }) +
    T(300, 210, '', { id: 'cnt', size: 30, cls: 'pxt', fill: C.y }) + `<rect x="235" y="240" width="130" height="16" fill="none" stroke="${C.y}" stroke-width="3"/><rect id="cbar" x="238" y="243" width="124" height="10" fill="${C.y}"/>` +
    T(300, 300, 'turun tiap getaran', { size: 17 }) + `<g id="irq" opacity="0">${T(300, 330, 'INTERUPSI!', { size: 16, cls: 'px2', fill: C.r })}</g>` +
    T(495, 200, 'tick', { size: 18, fill: C.m }) + T(495, 245, '0', { id: 'tick', size: 30, cls: 'pxt', fill: C.pink }) + T(495, 300, 'tick → detik', { size: 17 }) +
    T(690, 205, '', { id: 'utcd', size: 17, cls: 'mono', fill: C.g }) + T(690, 245, '', { id: 'utc', size: 26, cls: 'pxt' }) + T(690, 300, 'format UTC', { size: 17 }) +
    [195, 390, 585].map((x) => `<path d="M${x} 230h14m-8 -10l10 10-10 10" fill="none" stroke="${C.s}" stroke-width="5"/>`).join('') +
    R(40, 400, 720, 160, { fill: C.bg }) + T(60, 440, 'Epoch : ', { a: 'start', size: 22, cls: 'mono', fill: C.m }) + T(190, 440, '', { id: 'ep', a: 'start', size: 22, cls: 'mono', fill: C.y }) +
    T(60, 490, 'UTC   : ', { a: 'start', size: 22, cls: 'mono', fill: C.m }) + T(190, 490, '', { id: 'iso', a: 'start', size: 22, cls: 'mono', fill: C.g }) +
    T(400, 540, 'output kode Python di samping (nilai langsung dari browser)', { size: 17, fill: C.m }));
  if (!motion.reduced) gsap.to('#cry', { x: 4, duration: 0.05, yoyo: true, repeat: -1, ease: 'none' });
  const N = 64;
  let cnt = N, ticks = 0, ph = 0;
  d.loop((dt) => {
    ph += dt * 18;
    d.q('#wave').setAttribute('points', Array.from({ length: 30 }, (_, i) => `${40 + i * 4.4},${360 - 30 + Math.sin(ph + i * 0.9) * 8}`).join(' ').replace(/,(\d+)/g, (m, y) => `,${y}`));
    cnt -= dt * 160;
    if (cnt <= 0) { cnt = N; ticks++; gsap.fromTo(d.q('#irq'), { opacity: 1 }, { opacity: 0, duration: dur(0.4) }); }
    d.text('#cnt', Math.ceil(cnt));
    d.q('#cbar').setAttribute('width', (124 * cnt) / N);
    d.text('#tick', ticks);
    const now = new Date();
    d.text('#utcd', now.toISOString().slice(0, 10));
    d.text('#utc', now.toISOString().slice(11, 19));
    d.text('#ep', (now.getTime() / 1000).toFixed(6));
    d.text('#iso', now.toISOString().replace('Z', '+00:00'));
  });
  d.q('#wave').setAttribute('transform', 'translate(0 0)');
  return api(d, {
    step(n) { d.qa('rect[stroke-width="4"]').slice(0, 4).forEach((r, i) => gsap.to(r, { opacity: !n || n === i + 1 || (n === 3 && i === 3) ? 1 : 0.3, duration: dur(0.3) })); },
  });
}

// Slide 6: tiga server, tiga penyebab, mulai sinkron lalu menyimpang.
export function drift3(root) {
  const xs = [140, 400, 660];
  const cols = [C.cyan, C.pink, C.y];
  const labels = ['TOLERANSI PABRIK', 'SUHU & USIA', 'JEDA VIRTUALISASI'];
  const d = base(root,
    T(400, 40, '', { id: 'ref', size: 20, cls: 'px2', fill: C.m }) +
    xs.map((x, i) => `<g id="g${i}">${R(x - 120, 70, 240, 400, { fill: C.bg })}${clockFace(x, 200, 95, cols[i], `h${i}`)}${T(x, 340, labels[i], { size: 15, cls: 'px2', fill: cols[i] })}${T(x, 385, '', { id: `d${i}`, size: 26, cls: 'pxt' })}${T(x, 420, '', { id: `s${i}`, size: 17, fill: C.m })}</g>`).join('') +
    `<rect id="heat" x="470" y="440" width="0" height="12" fill="${C.r}"/>` +
    T(400, 520, 'Selisih terhadap jam referensi. Laju diperbesar agar terlihat.', { size: 18, fill: C.m }),
    '<button data-b="play">PAUSE</button><button data-b="rs">REPLAY</button>');
  let t = 0, c = [0, 0, 0], run = true, stall = 0;
  const reset = () => { t = 0; c = [0, 0, 0]; stall = 0; };
  d.loop((dt) => {
    if (!run) return;
    t += dt;
    const heat = 0.5 + 0.5 * Math.sin(t / 1.5);
    c[0] += dt * 1.012;
    c[1] += dt * (1 + 0.03 * heat);
    if (stall > 0) stall -= dt; else { c[2] += dt; if (Math.random() < dt * 0.6) stall = 0.35; }
    xs.forEach((x, i) => {
      setHand(d.q(`#h${i}`), c[i] * 36, x, 200);
      const g = c[i] - t;
      d.text(`#d${i}`, `${g >= 0 ? '+' : ''}${g.toFixed(2)}s`);
    });
    d.text('#s0', 'kristal sedikit lebih cepat');
    d.text('#s1', `suhu ${Math.round(40 + heat * 40)}°C → laju berubah`);
    d.text('#s2', stall > 0 ? 'CPU sibuk: interrupt hilang!' : 'VM berjalan normal');
    d.q('#heat').setAttribute('width', 0);
    d.text('#ref', `REFERENSI ${t.toFixed(1)} s`);
  });
  const pb = d.btn('play', () => { run = !run; pb.textContent = run ? 'PAUSE' : 'PLAY'; });
  d.btn('rs', reset);
  return api(d, { step(n) { xs.forEach((_, i) => gsap.to(d.q(`#g${i}`), { opacity: !n || n === i + 1 ? 1 : 0.3, duration: dur(0.3) })); } });
}

// Slide 7: dua jam besar + grafik selisih per hari.
export function drift(root) {
  const d = base(root,
    clockFace(190, 140, 100, C.cyan, 'hA', 'JAM A (UTC)') + clockFace(610, 140, 100, C.pink, 'hB', 'JAM B (DRIFT)') +
    T(400, 130, 'selisih', { size: 16, cls: 'px2', fill: C.m }) + T(400, 170, '', { id: 'gap', size: 26, cls: 'pxt', fill: C.y }) +
    T(400, 315, '', { id: 'ro', size: 20, fill: C.w }) +
    R(60, 340, 680, 250, { fill: C.bg }) + L(110, 540, 720, 540, { c: C.m, w: 3 }) + L(110, 540, 110, 360, { c: C.m, w: 3 }) +
    T(730, 580, 'hari', { size: 16, a: 'end', fill: C.m }) + T(120, 372, 'selisih (s)', { size: 16, a: 'start', fill: C.m }) +
    Array.from({ length: 8 }, (_, i) => T(110 + i * 87, 562, i, { size: 15, fill: C.m })).join('') +
    `<polyline id="pl" fill="none" stroke="${C.y}" stroke-width="4" points=""/><rect id="dot" width="12" height="12" fill="${C.y}"/>`,
    '<button data-b="play">PAUSE</button><button data-b="rs">REPLAY</button><label>ppm <select data-b="ppm"><option>1</option><option>10</option><option selected>50</option></select></label>');
  let ppm = 50, t = 0, run = true;
  const DAY = 6;
  const yMax = driftPerDay(50) * 7;
  const draw = () => {
    const days = Math.min(7, t / DAY);
    const gap = driftPerDay(ppm) * days;
    setHand(d.q('#hA'), t * 6, 190, 140);
    setHand(d.q('#hB'), (t + gap) * 6, 610, 140);
    d.text('#gap', `+${gap.toFixed(1)}s`);
    const pts = [];
    for (let k = 0; k <= days + 1e-9; k += 0.05) pts.push(`${110 + k * 87},${540 - (driftPerDay(ppm) * k / yMax) * 160}`);
    d.q('#pl').setAttribute('points', pts.join(' '));
    d.q('#dot').setAttribute('x', 104 + days * 87);
    d.q('#dot').setAttribute('y', 534 - (gap / yMax) * 160);
    d.text('#ro', `${ppm} ppm = ${driftPerDay(ppm).toFixed(2).replace('.', ',')} s/hari  •  hari ke-${days.toFixed(1)}: +${gap.toFixed(2).replace('.', ',')} s`);
  };
  d.loop((dt) => { if (run) { t += dt; if (t > DAY * 7 + 3) t = 0; } draw(); });
  const pb = d.btn('play', () => { run = !run; pb.textContent = run ? 'PAUSE' : 'PLAY'; });
  d.btn('rs', () => { t = 0; });
  root.querySelector('[data-b=ppm]').onchange = (e) => { ppm = +e.target.value; t = 0; };
  return api(d);
}

// Slide 8: demo offset (posisi) dan drift (laju) terpisah.
export function offdrift(root) {
  const d = base(root,
    T(400, 40, '', { id: 'mode', size: 22, cls: 'px2', fill: C.y }) +
    clockFace(220, 190, 110, C.cyan, 'hA', 'JAM A') + clockFace(580, 190, 110, C.pink, 'hB', 'JAM B') +
    `<path id="arc" fill="none" stroke="${C.y}" stroke-width="10"/>` +
    R(60, 360, 680, 170, { fill: C.bg }) + L(100, 510, 720, 510, { c: C.m, w: 2 }) + L(100, 510, 100, 375, { c: C.m, w: 2 }) +
    T(715, 500, 't', { size: 16, a: 'end', fill: C.m }) + T(108, 390, 'C(t)', { size: 16, a: 'start', fill: C.m }) +
    `<polyline id="la" fill="none" stroke="${C.cyan}" stroke-width="4"/><polyline id="lb" fill="none" stroke="${C.pink}" stroke-width="4"/>` +
    T(400, 580, '', { id: 'val', size: 22, fill: C.w }),
    '<button data-b="off" class="on">OFFSET</button><button data-b="dr">DRIFT</button><button data-b="rs">REPLAY</button>');
  let mode = 'off', t = 0;
  const OFF = 8, RHO = 0.25;
  const arc = (cx, cy, r, a0, a1) => {
    const p = (a) => [cx + Math.sin(a * Math.PI / 180) * r, cy - Math.cos(a * Math.PI / 180) * r];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
  };
  d.loop((dt) => {
    t += dt;
    if (t > 22) t = 0;
    const a = t, b = mode === 'off' ? t + OFF : t * (1 + RHO);
    setHand(d.q('#hA'), a * 6, 220, 190);
    setHand(d.q('#hB'), b * 6, 580, 190);
    const gap = b - a;
    d.q('#arc').setAttribute('d', gap > 0.05 ? arc(580, 190, 124, (a * 6) % 360, (a * 6) % 360 + Math.min(359, gap * 6)) : '');
    const pts = (f) => Array.from({ length: Math.floor(t * 4) + 1 }, (_, i) => { const x = i / 4; return `${100 + x * 27},${510 - f(x) * 4.6}`; }).join(' ');
    d.q('#la').setAttribute('points', pts((x) => x));
    d.q('#lb').setAttribute('points', pts((x) => (mode === 'off' ? x + OFF : x * (1 + RHO))));
    d.text('#val', mode === 'off' ? `θ = C_A − C_B = ${(-gap).toFixed(1)} s (tetap)` : `ρ = dC/dt − 1 = ${RHO}  •  selisih kini ${gap.toFixed(1)} s (bertambah)`);
  });
  const set = (m) => {
    mode = m; t = 0;
    d.text('#mode', m === 'off' ? 'OFFSET: SELISIH POSISI' : 'DRIFT: SELISIH LAJU');
    root.querySelector('[data-b=off]').classList.toggle('on', m === 'off');
    root.querySelector('[data-b=dr]').classList.toggle('on', m === 'dr');
  };
  d.btn('off', () => set('off'));
  d.btn('dr', () => set('dr'));
  d.btn('rs', () => { t = 0; });
  set('off');
  return api(d, { step(n) { if (n) set(n === 1 ? 'off' : 'dr'); } });
}

// Slide 9: empat dampak drift.
export function impact(root) {
  const d = base(root,
    server(150, 90, 'NODE A', '', C.cyan) + server(400, 90, 'NODE B', '', C.cyan) + server(650, 90, 'NODE C', '', C.pink) +
    T(650, 195, '', { id: 'dC', size: 21, w: 700, fill: C.pink }) + T(150, 195, 'Δ 0 s', { size: 21, w: 700 }) + T(400, 195, 'Δ 0 s', { size: 21, w: 700 }) +
    R(40, 225, 720, 340, { fill: C.bg, stroke: C.y }) +
    G(0, T(400, 400, 'Tekan Next untuk melihat tiap dampak', { size: 22, fill: C.m }), 'only') +
    G(1, T(400, 265, 'AKUMULASI ERROR', { size: 20, cls: 'px2', fill: C.y }) +
      Array.from({ length: 7 }, (_, i) => `<rect class="bar" x="${110 + i * 85}" y="${530 - (i + 1) * 30}" width="50" height="${(i + 1) * 30}" fill="${C.pink}"/>${T(135 + i * 85, 552, `hari ${i + 1}`, { size: 14, fill: C.m })}`).join('') +
      T(400, 300, 'Tanpa koreksi, selisih tiap hari ditambahkan terus', { size: 18, fill: C.m }), 'only') +
    G(2, T(400, 265, 'BUILD & MAKE', { size: 20, cls: 'px2', fill: C.y }) +
      R(90, 300, 280, 110, { stroke: C.cyan }) + T(230, 340, 'main.c (diedit baru)', { size: 19 }) + T(230, 380, 'mtime 10:00:05', { size: 20, cls: 'mono', fill: C.cyan }) +
      R(430, 300, 280, 110, { stroke: C.pink }) + T(570, 340, 'main.o (biner lama)', { size: 19 }) + T(570, 380, 'mtime 10:00:09', { size: 20, cls: 'mono', fill: C.pink }) +
      T(400, 460, '$ make  →  "main.o is up to date"', { size: 22, cls: 'mono', fill: C.r }) + T(400, 500, 'jam mesin editor lambat → file baru tampak lebih tua', { size: 18, fill: C.m }), 'only') +
    G(3, T(400, 265, 'SERTIFIKAT TLS', { size: 20, cls: 'px2', fill: C.y }) +
      R(120, 300, 560, 100, { stroke: C.g }) + T(400, 340, 'Sertifikat berlaku mulai 2026-11-26', { size: 21 }) + T(400, 380, 'Jam server: 2026-11-20', { size: 21, fill: C.pink }) +
      T(400, 450, '✗ certificate is not yet valid', { size: 24, cls: 'mono', fill: C.r }) + T(400, 495, 'koneksi HTTPS ditolak', { size: 18, fill: C.m }), 'only') +
    G(4, T(400, 265, 'SPLIT-BRAIN LEASE', { size: 20, cls: 'px2', fill: C.y }) +
      R(90, 300, 270, 130, { stroke: C.cyan }) + T(225, 340, 'Node A', { size: 20, cls: 'px2' }) + T(225, 380, 'lease s/d 10:00:10', { size: 18 }) + T(225, 412, 'LOCK ✓', { size: 20, cls: 'px2', fill: C.g }) +
      R(440, 300, 270, 130, { stroke: C.pink }) + T(575, 340, 'Node C (jam cepat)', { size: 20, cls: 'px2' }) + T(575, 380, 'lihat lease habis', { size: 18 }) + T(575, 412, 'LOCK ✓', { size: 20, cls: 'px2', fill: C.g }) +
      T(400, 490, 'Dua node memegang lock yang sama!', { size: 22, fill: C.r }), 'only'));
  let off = 0;
  d.loop((dt) => { off = (off + dt * 3) % 90; d.text('#dC', `Δ +${off.toFixed(0)} s`); });
  return api(d, {
    step(n) {
      d.only(n);
      if (n === 1) gsap.fromTo(d.qa('.bar'), { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, stagger: 0.12, duration: dur(0.3) });
    },
  });
}
