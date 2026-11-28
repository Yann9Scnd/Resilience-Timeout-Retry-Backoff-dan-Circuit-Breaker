import gsap from 'gsap';
import { base, T, R, L, server, dur } from './util.js';
import { hms, driftPerDay } from '../../core/clock.js';
import { motion } from '../../animations/motion.js';

const done = (d) => ({ leave: d.dispose, enter() {}, step: () => {} });

export function servers(root) {
  const pos = [[140, 130, 'TRANSAKSI'], [660, 130, 'CACHE'], [140, 440, 'AUDIT'], [660, 440, 'JADWAL']];
  const d = base(root, '0 0 800 600',
    pos.map(([x, y]) => L(400, 285, x, y, { c: '#55E8F5', w: 3, dash: '10 10' })).join('') +
    `<g id="core"><circle cx="400" cy="285" r="62" fill="#17102d" stroke="#FFE66D" stroke-width="6"/>
<line id="h1" x1="400" y1="285" x2="400" y2="240" stroke="#FFE66D" stroke-width="6"/><line id="h2" x1="400" y1="285" x2="430" y2="285" stroke="#55E8F5" stroke-width="4"/></g>` +
    T(400, 385, 'WAKTU BERSAMA', { size: 16, cls: 'px2', fill: '#55E8F5' }) +
    pos.map(([x, y, l], i) => server(x, y, l, `sv${i}`)).join(''));
  d.qa('line[stroke-dasharray]').forEach((l) => gsap.to(l, { strokeDashoffset: -40, duration: 1.2, ease: 'none', repeat: -1 }));
  if (!motion.reduced) gsap.to('#core line', { rotation: 360, svgOrigin: '400 285', duration: 6, ease: 'none', repeat: -1 });
  return {
    ...done(d),
    step(n) { pos.forEach((_, i) => gsap.to(d.q(`#sv${i}`), { opacity: !n || n === i + 1 ? 1 : 0.3, duration: dur(0.3) })); },
  };
}

export function physical(root) {
  const d = base(root, '0 0 800 600',
    R(40, 190, 190, 190, { stroke: '#55E8F5' }) + T(135, 160, 'KRISTAL KUARSA', { size: 18, cls: 'px2', fill: '#55E8F5' }) +
    `<g id="cry"><polygon points="135,230 175,300 135,350 95,300" fill="#55E8F5" stroke="#F5EEFF" stroke-width="4"/></g>` +
    T(135, 410, '32.768 Hz', { size: 22 }) +
    R(300, 190, 200, 190, { stroke: '#FFE66D' }) + T(400, 160, 'REGISTER COUNTER', { size: 18, cls: 'px2', fill: '#FFE66D' }) +
    T(400, 292, '0', { size: 26, id: 'cnt', cls: 'pxt', fill: '#FFE66D' }) + T(400, 410, 'tick', { size: 22 }) +
    R(570, 190, 200, 190, { stroke: '#FF83D0' }) + T(670, 160, 'WALL-CLOCK UTC', { size: 18, cls: 'px2', fill: '#FF83D0' }) +
    T(670, 292, '00:00:00', { size: 32, id: 'utc', cls: 'pxt' }) + T(670, 410, 'dikonversi dari tick', { size: 20 }) +
    '<path d="M235 285h60M505 285h60" stroke="#8B4DE8" stroke-width="6"/><path d="M290 270l12 15-12 15M560 270l12 15-12 15" fill="none" stroke="#8B4DE8" stroke-width="6"/>');
  if (!motion.reduced) gsap.to('#cry', { x: 5, duration: 0.05, yoyo: true, repeat: -1, ease: 'none' });
  let t = 0;
  d.loop((dt) => {
    t += dt;
    d.q('#cnt').textContent = Math.floor(t * 32768).toLocaleString('id-ID');
    d.q('#utc').textContent = new Date().toISOString().slice(11, 19);
  });
  const hl = [null, 0, 1, 2];
  return {
    ...done(d),
    step(n) { d.qa('rect[stroke-width="4"]').forEach((r, i) => gsap.to(r, { opacity: !n || hl[n] === i ? 1 : 0.35, duration: dur(0.3) })); },
  };
}

export function drift(root) {
  const face = (cx, id, label, c) => `<circle cx="${cx}" cy="230" r="125" fill="#17102d" stroke="${c}" stroke-width="8"/>` +
    Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return L(cx + Math.sin(a) * 105, 230 - Math.cos(a) * 105, cx + Math.sin(a) * 120, 230 - Math.cos(a) * 120, { c: '#F5EEFF', w: i % 3 ? 3 : 6 }); }).join('') +
    `<line id="${id}" x1="${cx}" y1="230" x2="${cx}" y2="130" stroke="${c}" stroke-width="7"/><rect x="${cx - 8}" y="222" width="16" height="16" fill="${c}"/>` +
    T(cx, 400, label, { size: 20, cls: 'px2', fill: c });
  const d = base(root, '0 0 800 600',
    face(210, 'hA', 'JAM A (REFERENSI)', '#55E8F5') + face(590, 'hB', 'JAM B (50 PPM)', '#FF83D0') +
    T(400, 232, '', { id: 'x' }) +
    T(400, 445, '', { id: 'ro', size: 26, cls: 'pxt', fill: '#FFE66D' }) +
    T(400, 482, 'Jarum = selisih detik terhadap referensi (diamati tiap hari)', { size: 18, fill: '#b9a8e6' }) +
    '<polyline id="sp" points="" fill="none" stroke="#FFE66D" stroke-width="3"/>',
    `<button data-b="play">PAUSE</button><button data-b="reset">RESET</button>
<label>ppm <select data-b="ppm"><option>10</option><option selected>50</option><option>100</option></select></label>`);
  let ppm = 50, t = 0, run = !motion.reduced;
  const DAY = 20;
  const draw = () => {
    const days = t / DAY;
    const gap = driftPerDay(ppm) * days;
    d.q('#hB').setAttribute('transform', `rotate(${gap * 6} 590 230)`);
    d.q('#ro').textContent = `t=${days.toFixed(2)} hari  selisih=${gap.toFixed(2)} s`;
  };
  d.loop((dt) => { if (run) { t += dt; if (t > DAY * 3) t = DAY * 3; draw(); } });
  const play = d.root.querySelector('[data-b=play]');
  const sync = () => { play.textContent = run ? 'PAUSE' : 'PLAY'; };
  sync();
  play.onclick = () => { run = !run; sync(); };
  d.root.querySelector('[data-b=reset]').onclick = () => { t = 0; draw(); };
  d.root.querySelector('[data-b=ppm]').onchange = (e) => { ppm = +e.target.value; t = 0; draw(); };
  draw();
  return { ...done(d), step() {} };
}

export function offset(root) {
  const d = base(root, '0 0 800 600',
    L(90, 500, 740, 500, { c: '#b9a8e6', w: 3 }) + L(90, 500, 90, 60, { c: '#b9a8e6', w: 3 }) +
    T(740, 535, 'waktu nyata', { size: 18, a: 'end', fill: '#b9a8e6' }) + T(100, 52, 'pembacaan jam', { size: 18, a: 'start', fill: '#b9a8e6' }) +
    L(90, 500, 740, 200, { c: '#55E8F5', w: 6 }) + T(700, 262, 'C_B (ideal)', { size: 20, fill: '#55E8F5', a: 'end' }) +
    `<g data-k="1">${L(90, 400, 740, 100, { c: '#FF83D0', w: 6 })}${T(300, 190, 'C_A: sejajar, selisih tetap (offset)', { size: 20, fill: '#FF83D0', a: 'start' })}</g>` +
    `<g data-k="2">${L(90, 500, 740, 60, { c: '#FFE66D', w: 6, dash: '14 8' })}${T(460, 420, 'C_A: makin menyimpang (drift)', { size: 20, fill: '#FFE66D', a: 'start' })}</g>` +
    L(0, 60, 0, 500, { c: '#fff', w: 3, id: 'ph' }) +
    `<line id="b1" data-k="1" stroke="#FF83D0" stroke-width="6"/><line id="b2" data-k="2" stroke="#FFE66D" stroke-width="6"/>` +
    T(400, 575, 'Garis sejajar = offset tetap. Garis miring = drift.', { size: 20, fill: '#b9a8e6' }));
  let p = 0;
  d.loop((dt) => {
    p = (p + dt * (motion.reduced ? 0 : 0.12)) % 1; if (motion.reduced) p = 0.7;
    const x = 90 + p * 650;
    const y0 = 500 - p * 300, y1 = 400 - p * 300, y2 = 500 - p * 440;
    d.q('#ph').setAttribute('x1', x); d.q('#ph').setAttribute('x2', x);
    [['#b1', y0, y1], ['#b2', y0, y2]].forEach(([s, a, b]) => { const e = d.q(s); e.setAttribute('x1', x + 8); e.setAttribute('x2', x + 8); e.setAttribute('y1', a); e.setAttribute('y2', b); });
  });
  return { ...done(d), step: (n) => d.groups(n) };
}

export function impact(root) {
  const d = base(root, '0 0 800 600',
    server(150, 150, 'NODE A', 'nA', '#55E8F5') + server(400, 150, 'NODE B', 'nB', '#55E8F5') + server(650, 150, 'NODE C', 'nC', '#FF83D0') +
    T(150, 250, 'Δ 0 s', { size: 24, cls: 'px2' }) + T(400, 250, 'Δ 0 s', { size: 24, cls: 'px2' }) + T(650, 250, 'Δ +0 s', { size: 24, cls: 'px2', fill: '#FF83D0', id: 'dC' }) +
    R(60, 300, 680, 140, { stroke: '#FFE66D' }) + T(400, 370, '', { size: 24, id: 'msg', fill: '#FFE66D' }) + T(400, 410, '', { size: 20, id: 'msg2', fill: '#F5EEFF' }) +
    `<g data-k="4">${T(150, 100, 'LEADER?', { size: 18, cls: 'px2', fill: '#FFE66D' })}${T(650, 100, 'LEADER?', { size: 18, cls: 'px2', fill: '#FFE66D' })}</g>` +
    T(400, 500, 'Ilustrasi: selisih C membesar seiring waktu', { size: 18, fill: '#b9a8e6' }));
  let off = 0;
  d.loop((dt) => { off = (off + dt * 4) % 120; d.q('#dC').textContent = `Δ +${Math.floor(off)} s`; });
  const msgs = [['Selisih kecil menumpuk jadi error besar', 'Tanpa koreksi, Δ terus bertambah'], ['make: file sumber tampak bertanggal masa depan', 'Build gagal atau dilewati'], ['TLS: sertifikat tampak belum berlaku / kedaluwarsa', 'Koneksi ditolak'], ['Dua node merasa memegang lease', 'Split-brain: dua leader']];
  return {
    ...done(d),
    step(n) {
      d.groups(n);
      d.q('#msg').textContent = n ? msgs[n - 1][0] : 'Pilih dampak dengan tombol Next';
      d.q('#msg2').textContent = n ? msgs[n - 1][1] : '';
    },
  };
}
