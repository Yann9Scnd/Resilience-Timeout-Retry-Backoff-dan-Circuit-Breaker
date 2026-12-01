import gsap from 'gsap';
import { base, T, R, L, G, C, server, db, defs, dur, clockFace, setHand } from './util.js';
import { hms } from '../../core/clock.js';
import { motion } from '../../animations/motion.js';

const api = (d, o = {}) => ({ enter() {}, step() {}, leave: d.dispose, ...o });

// Slide 21: jam fisik (kalender) vs counter logis.
export function physlog(root) {
  const d = base(root,
    `<g id="pa">${R(20, 30, 370, 470, { fill: C.bg, stroke: C.pink })}${T(205, 70, 'PHYSICAL CLOCK', { size: 18, cls: 'px2', fill: C.pink })}
${clockFace(205, 200, 95, C.pink, 'h')}${T(205, 350, '2026-11-26', { size: 24, cls: 'mono', fill: C.m })}${T(205, 395, '', { id: 'wc', size: 28, cls: 'pxt' })}
${T(205, 450, 'tahu "kapan" (kalender)', { size: 18, fill: C.g })}${T(205, 480, 'bisa drift / offset', { size: 18, fill: C.r })}</g>` +
    `<g id="pb">${R(410, 30, 370, 470, { fill: C.bg, stroke: C.cyan })}${T(595, 70, 'LOGICAL CLOCK', { size: 18, cls: 'px2', fill: C.cyan })}
${T(595, 200, '0', { id: 'lc', size: 80, cls: 'pxt', fill: C.cyan })}
<g id="evs"></g>${T(595, 450, 'tahu "mana lebih dulu"', { size: 18, fill: C.g })}${T(595, 480, 'tidak tahu jam kalender', { size: 18, fill: C.r })}</g>` +
    T(400, 560, '', { id: 'cap', size: 19, fill: C.m }));
  let t = 0, lc = 0, acc = 0;
  const evs = d.q('#evs');
  d.loop((dt) => {
    t += dt || 0.016;
    setHand(d.q('#h'), t * 6, 205, 200);
    d.text('#wc', hms(13 * 3600 + 15 * 60 + 42 + t));
    acc += dt;
    if (acc > 1.4) {
      acc = 0; lc++;
      d.text('#lc', lc);
      gsap.fromTo(d.q('#lc'), { scale: 1.3, transformOrigin: '595px 180px' }, { scale: 1, duration: dur(0.3) });
      if (lc % 5 === 1) evs.innerHTML = '';
      const k = (lc - 1) % 5;
      evs.insertAdjacentHTML('beforeend', `<rect x="${470 + k * 52}" y="290" width="36" height="36" fill="${C.cyan}"/><text x="${488 + k * 52}" y="316" font-size="18" text-anchor="middle" class="px2" fill="${C.bg}">${lc}</text>`);
    }
  });
  const caps = ['', 'Dasar pengukuran: osilator & UTC  vs  counter & pesan', 'Masalah: drift/offset  vs  tidak tahu waktu kalender', 'Kegunaan: audit, TTL, jadwal  vs  replikasi & konflik'];
  return api(d, { step(n) { d.text('#cap', caps[n] || ''); } });
}

// Slide 22: Last-Write-Wins gagal.
export function lww(root) {
  const d = base(root, defs(C.w) +
    T(400, 30, 'WAKTU NYATA →', { size: 16, cls: 'px2', fill: C.m }) + L(60, 50, 740, 50, { c: C.m, w: 2, arrow: true }) +
    T(200, 74, 'T = 0 ms', { size: 16, fill: C.m }) + T(500, 74, 'T = +20 ms', { size: 16, fill: C.m }) +
    `<g id="na">${server(200, 160, 'NODE A', '', C.cyan)}${T(200, 252, 'jam cepat +50ms', { size: 16, fill: C.cyan })}</g>` +
    `<g id="nb">${server(500, 160, 'NODE B', '', C.pink)}${T(500, 252, 'jam lambat', { size: 16, fill: C.pink })}</g>` +
    `<g id="pa" opacity="0">${R(70, 270, 280, 64, { stroke: C.cyan, fill: C.bg })}${T(210, 296, 'saldo = 500k', { size: 19, cls: 'mono' })}${T(210, 322, 'ts 10:00:00.050', { size: 17, cls: 'mono', fill: C.y })}</g>` +
    `<g id="pb" opacity="0">${R(380, 270, 280, 64, { stroke: C.pink, fill: C.bg })}${T(520, 296, 'saldo = 0', { size: 19, cls: 'mono' })}${T(520, 322, 'ts 10:00:00.020', { size: 17, cls: 'mono', fill: C.y })}</g>` +
    db(400, 430, 'DATABASE (LWW)', 'dbx', C.y) + T(400, 438, '', { id: 'dbv', size: 20, cls: 'mono', fill: C.w }) +
    T(400, 540, '', { id: 'res', size: 22, fill: C.w }) + T(400, 572, '', { id: 'res2', size: 24, cls: 'px2', fill: C.r }),
    '<button data-b="run">JALANKAN</button>');
  const run = () => {
    d.text('#dbv', 'saldo=?'); d.text('#res', ''); d.text('#res2', '');
    gsap.set(['#pa', '#pb'], { opacity: 0, x: 0, y: 0 });
    d.tl()
      .to('#pa', { opacity: 1, duration: dur(0.3) })
      .to('#pa', { x: 190, y: 120, scale: 0.6, duration: dur(0.8) })
      .call(() => { d.text('#dbv', '500k'); d.text('#res', 'A ditulis (ts .050)'); })
      .to('#pa', { opacity: 0, duration: dur(0.2) })
      .to('#pb', { opacity: 1, duration: dur(0.3) }, '+=0.5')
      .to('#pb', { x: -120, y: 120, scale: 0.6, duration: dur(0.8) })
      .call(() => d.text('#res', 'Bandingkan: .020 < .050 → tulisan B dianggap LEBIH TUA'))
      .to('#pb', { x: 260, y: 40, rotation: 20, opacity: 0, duration: dur(0.6) }, '+=0.6')
      .call(() => { d.text('#res2', 'DITOLAK! SILENT DATA LOSS'); gsap.fromTo(d.q('#dbx rect'), { fill: C.r }, { fill: C.bg2, duration: dur(1) }); });
  };
  d.btn('run', run);
  return api(d, { enter() { gsap.delayedCall(dur(0.8), run); }, leave() { gsap.killTweensOf(run); d.dispose(); } });
}

// Slide 23: log mikroservis yang kacau.
export function logs(root) {
  const d = base(root, defs(C.w) +
    R(30, 20, 740, 280, { fill: '#0a0618', stroke: C.g }) + T(50, 52, '$ merged.log (diurutkan per timestamp)', { size: 18, a: 'start', cls: 'mono', fill: C.g }) +
    G(1, T(50, 100, '10:00:00.985  api-svc   RESPONSE 200', { size: 20, a: 'start', cls: 'mono', fill: C.pink }) + T(50, 140, '10:00:01.000  gateway   REQUEST  /order', { size: 20, a: 'start', cls: 'mono', fill: C.cyan }) +
      `<rect x="40" y="78" width="720" height="30" fill="none" stroke="${C.r}" stroke-width="3"/>` + T(750, 100, 'respons sebelum request?!', { size: 16, a: 'end', fill: C.r })) +
    G(2, T(50, 190, 'latency = 985 − 1000 =', { size: 20, a: 'start', cls: 'mono', fill: C.w }) + T(380, 190, '-15ms', { size: 24, a: 'start', cls: 'pxt', fill: C.r })) +
    G(3, T(50, 240, '09:59:58  auth   login admin', { size: 19, a: 'start', cls: 'mono', fill: C.m }) + T(50, 272, '09:59:57  db     DROP TABLE ?', { size: 19, a: 'start', cls: 'mono', fill: C.m }) + T(750, 256, 'siapa lebih dulu?', { size: 16, a: 'end', fill: C.y })) +
    // grafik latensi
    R(30, 320, 740, 230, { fill: C.bg, stroke: C.s }) + T(50, 348, 'p50 latency (ms)', { size: 16, a: 'start', fill: C.m }) +
    L(60, 450, 750, 450, { c: C.m, w: 2 }) + T(52, 455, '0', { size: 14, a: 'end', fill: C.m }) +
    `<polyline id="lat" fill="none" stroke="${C.cyan}" stroke-width="4" points=""/>` + T(400, 580, '', { id: 'lb', size: 18, fill: C.r }));
  const vals = [22, 18, 25, 20, 17, 23, 19, -15, 21, 18, 24, 20];
  const draw = (k) => d.q('#lat').setAttribute('points', vals.slice(0, k).map((v, i) => `${80 + i * 60},${450 - v * 3.2}`).join(' '));
  return api(d, {
    enter() { const s = { k: 0 }; d.tl().to(s, { k: vals.length, duration: dur(3), ease: 'none', onUpdate: () => draw(Math.ceil(s.k)) }).call(() => d.text('#lb', 'durasi negatif -15ms pada grafik pemantauan')); },
    step(n) { d.groups(n); },
  });
}

// Slide 24: cache dan JWT.
export function cache(root) {
  const d = base(root, defs(C.w) +
    G(0, T(400, 300, 'Tekan Next untuk tiap skenario', { size: 22, fill: C.m }), 'only') +
    G(1, T(400, 40, 'PREMATURE EXPIRATION', { size: 20, cls: 'px2', fill: C.y }) +
      server(170, 160, 'NODE (jam cepat)', '', C.pink) + db(560, 160, 'CACHE', '', C.cyan) +
      T(170, 280, 'jam: 10:05:00', { size: 20, cls: 'mono', fill: C.pink }) + T(560, 280, 'set 10:00 TTL 5m', { size: 20, cls: 'mono' }) +
      `<g class="cx">${T(560, 330, 'expire = 10:05 → HAPUS!', { size: 22, cls: 'mono', fill: C.r })}</g>` + T(400, 420, 'waktu nyata baru 10:01, cache dibuang 4 menit terlalu cepat', { size: 18, fill: C.m }), 'only') +
    G(2, T(400, 40, 'CACHE STAMPEDE', { size: 20, cls: 'px2', fill: C.y }) +
      db(400, 470, 'DATABASE UTAMA', 'dbm', C.r) + R(310, 230, 180, 60, { stroke: C.cyan, fill: C.bg }) + T(400, 268, 'CACHE (kosong)', { size: 17, cls: 'px2', fill: C.m }) +
      Array.from({ length: 8 }, (_, i) => `<rect class="rq" x="${80 + i * 85}" y="90" width="40" height="40" fill="${C.pink}"/>`).join('') + T(400, 70, 'banyak request bersamaan', { size: 17, fill: C.m }), 'only') +
    G(3, T(400, 40, 'TOKEN JWT INVALID', { size: 20, cls: 'px2', fill: C.y }) +
      R(80, 90, 300, 220, { stroke: C.g, fill: C.bg }) + T(230, 125, 'AUTH SERVER (cepat)', { size: 16, cls: 'px2', fill: C.g }) +
      T(100, 175, '{', { size: 22, a: 'start', cls: 'mono' }) + T(120, 210, '"iat": 10:00:30', { size: 20, a: 'start', cls: 'mono', fill: C.y }) + T(120, 245, '"exp": 10:15:30', { size: 20, a: 'start', cls: 'mono' }) + T(100, 280, '}', { size: 22, a: 'start', cls: 'mono' }) +
      L(390, 200, 440, 200, { c: C.w, w: 4, arrow: true }) +
      R(450, 90, 290, 220, { stroke: C.pink, fill: C.bg }) + T(595, 125, 'API SERVER', { size: 16, cls: 'px2', fill: C.pink }) + T(595, 190, 'jam: 10:00:00', { size: 22, cls: 'mono' }) +
      T(595, 245, 'iat di masa depan', { size: 19, fill: C.y }) + T(595, 285, '✗ 401 DITOLAK', { size: 22, cls: 'mono', fill: C.r }) + T(400, 380, 'token baru ditolak padahal valid', { size: 18, fill: C.m }), 'only'));
  return api(d, {
    step(n) {
      d.only(n);
      if (n === 1) gsap.fromTo(d.qa('.cx'), { opacity: 0 }, { opacity: 1, duration: dur(0.3), repeat: 3, yoyo: true, ease: 'steps(1)' });
      if (n === 2) {
        d.qa('.rq').forEach((r, i) => d.tl({ repeat: -1, delay: i * 0.12 }).fromTo(r, { y: 0, opacity: 1 }, { y: 330, opacity: 0.2, duration: dur(1), ease: 'power1.in' }));
        gsap.fromTo(d.q('#dbm rect'), { fill: C.bg2 }, { fill: C.r, duration: dur(0.4), repeat: -1, yoyo: true });
      }
    },
  });
}

// Slide 25: chat terbalik.
export function chat(root) {
  const bubble = (y, time, who, msg, c, id, right) => `<g id="${id}"><rect x="${right ? 230 : 60}" y="${y}" width="510" height="96" fill="${C.bg2}" stroke="${c}" stroke-width="4"/>
${T(right ? 250 : 80, y + 32, who, { size: 17, cls: 'px2', fill: c, a: 'start' })}${T(right ? 720 : 720, y + 32, time, { size: 17, cls: 'mono', fill: C.y, a: 'end' })}${T(right ? 250 : 80, y + 72, msg, { size: 20, a: 'start', w: 700 })}</g>`;
  const d = base(root,
    R(30, 20, 740, 470, { fill: C.bg, stroke: C.s }) + `<rect x="30" y="20" width="740" height="44" fill="${C.p}"/>` + T(400, 50, 'GRUP RAPAT', { size: 18, cls: 'px2' }) +
    bubble(90, '10:01:02', 'BUDI', '"BISA, RAPAT MULAI JAM 2 YA."', C.pink, 'mb', true) +
    bubble(230, '10:01:05', 'ANI', '"APAKAH HARI INI JADI RAPAT?"', C.cyan, 'ma', false) +
    T(400, 400, '', { id: 'cap', size: 20, fill: C.r }) + T(400, 440, '', { id: 'cap2', size: 18, fill: C.m }) +
    R(30, 505, 740, 50, { fill: C.bg, stroke: C.s }) + T(400, 538, 'windowing per menit • pesan kedaluwarsa • chat terbalik', { size: 18, fill: C.m }),
    '<button data-b="ts" class="on">URUT TIMESTAMP</button><button data-b="real">URUTAN NYATA</button>');
  const set = (real) => {
    root.querySelector('[data-b=ts]').classList.toggle('on', !real);
    root.querySelector('[data-b=real]').classList.toggle('on', real);
    gsap.to('#ma', { y: real ? -140 : 0, duration: dur(0.6), ease: 'power2.inOut' });
    gsap.to('#mb', { y: real ? 140 : 0, duration: dur(0.6), ease: 'power2.inOut' });
    d.text('#cap', real ? '' : 'Balasan muncul di atas pertanyaan!');
    d.text('#cap2', real ? 'Urutan nyata: Ani bertanya, lalu Budi menjawab. Jam ponsel Budi lebih lambat.' : 'Diurutkan berdasarkan timestamp: 10:01:02 < 10:01:05');
  };
  d.btn('ts', () => set(false));
  d.btn('real', () => set(true));
  return api(d, { enter() { gsap.from(['#mb', '#ma'], { opacity: 0, x: -30, stagger: 0.4, duration: dur(0.4) }); set(false); } });
}

// Slide 26: stale read + Read-Your-Writes.
export function stale(root) {
  const d = base(root, defs(C.w) +
    `<g id="usr"><rect x="350" y="20" width="100" height="70" fill="${C.bg2}" stroke="${C.y}" stroke-width="4"/>${T(400, 62, 'USER', { size: 18, cls: 'px2', fill: C.y })}</g>` +
    T(400, 118, '', { id: 'tok', size: 18, cls: 'mono', fill: C.g }) +
    db(170, 270, 'PRIMARY', 'pri', C.cyan) + db(630, 270, 'REPLICA', 'rep', C.pink) +
    `<rect x="125" y="252" width="90" height="38" fill="${C.bg}"/><rect x="585" y="252" width="90" height="38" fill="${C.bg}"/>` +
    T(170, 284, 'v1', { id: 'pv', size: 26, cls: 'pxt' }) + T(630, 284, 'v1', { id: 'rv', size: 26, cls: 'pxt' }) +
    T(170, 375, '', { id: 'pn', size: 18, cls: 'mono', fill: C.l }) + T(630, 375, '', { id: 'rn', size: 18, cls: 'mono', fill: C.l }) +
    L(240, 270, 560, 270, { c: C.s, w: 3, dash: '8 8' }) + T(400, 258, 'replikasi', { size: 16, fill: C.m }) +
    `<rect id="rp" x="232" y="262" width="16" height="16" fill="${C.cyan}" opacity="0"/>` +
    `<g id="req" opacity="0"><rect x="-14" y="-14" width="28" height="28" fill="${C.y}"/></g>` +
    R(40, 400, 720, 150, { fill: C.bg, stroke: C.y }) + T(400, 440, '', { id: 'l1', size: 21 }) + T(400, 480, '', { id: 'l2', size: 22, cls: 'px2', fill: C.r }) + T(400, 520, '', { id: 'l3', size: 18, fill: C.m }),
    '<button data-b="bad">TANPA RYW</button><button data-b="good">DENGAN READ-YOUR-WRITES</button>');
  const req = d.q('#req');
  const say = (a, b = '', c = '') => () => { d.text('#l1', a); d.text('#l2', b); d.text('#l3', c); };
  const reset = () => {
    d.tl().kill();
    d.text('#pv', 'v1'); d.text('#rv', 'v1'); d.text('#pn', 'nama: Ani'); d.text('#rn', 'nama: Ani'); d.text('#tok', '');
    gsap.set(req, { opacity: 0 }); gsap.set('#rp', { opacity: 0, x: 0 });
    d.q('#l2').setAttribute('fill', C.r);
  };
  const write = (tl) => tl
    .call(say('1. User mengubah profil di Primary'))
    .set(req, { opacity: 1, x: 400, y: 90 })
    .to(req, { x: 170, y: 215, duration: dur(0.8) })
    .call(() => { d.text('#pv', 'v2'); d.text('#pn', 'nama: Ani S.'); gsap.fromTo(d.q('#pri rect'), { fill: C.cyan }, { fill: C.bg2, duration: dur(0.6) }); })
    .set(req, { opacity: 0 })
    .set('#rp', { opacity: 1, x: 0 })
    .to('#rp', { x: 140, duration: dur(2), ease: 'none' }, '<');
  const bad = () => {
    reset();
    const tl = d.tl();
    write(tl)
      .call(say('2. User refresh → baca dari Replica', '', 'replikasi masih berjalan...'), null, '-=1.2')
      .set(req, { opacity: 1, x: 400, y: 90 }, '<')
      .to(req, { x: 630, y: 215, duration: dur(0.6) }, '<')
      .call(() => { gsap.fromTo(d.q('#rep rect'), { fill: C.r }, { fill: C.bg2, duration: dur(0.8) }); })
      .call(say('3. Replica mengembalikan v1 (data lama)', 'STALE READ!', 'jeda replikasi dan selisih jam'))
      .to(req, { opacity: 0, duration: dur(0.3) })
      .to('#rp', { x: 310, duration: dur(1.2), ease: 'none' })
      .call(() => { d.text('#rv', 'v2'); d.text('#rn', 'nama: Ani S.'); gsap.set('#rp', { opacity: 0 }); });
  };
  const good = () => {
    reset();
    const tl = d.tl();
    write(tl)
      .call(() => d.text('#tok', 'token versi: v2'), null, '-=1.8')
      .call(say('2. User refresh membawa token v2'), null, '-=1.2')
      .set(req, { opacity: 1, x: 400, y: 90 }, '<')
      .to(req, { x: 630, y: 215, duration: dur(0.6) }, '<')
      .call(say('3. Replica masih v1 < v2 → tidak dipakai', '', 'baca diarahkan ke Primary'))
      .to(req, { x: 170, y: 215, duration: dur(0.8) })
      .call(() => { d.q('#l2').setAttribute('fill', C.g); say('4. Primary mengembalikan v2', 'DATA TERBARU ✓', 'Read-Your-Writes dengan token versi')(); })
      .to(req, { opacity: 0, duration: dur(0.3) })
      .to('#rp', { x: 310, duration: dur(0.8), ease: 'none' })
      .call(() => { d.text('#rv', 'v2'); d.text('#rn', 'nama: Ani S.'); gsap.set('#rp', { opacity: 0 }); });
  };
  d.btn('bad', bad);
  d.btn('good', good);
  reset();
  return api(d, { enter() { gsap.delayedCall(dur(0.8), bad); }, leave() { gsap.killTweensOf(bad); d.dispose(); }, step(n) { if (n) good(); } });
}

// Slide 27: arah pesan nyata vs timestamp menyesatkan.
export function reversed(root) {
  const Y = (ms) => 120 + ms * 1.3;
  const d = base(root, defs(C.w) +
    T(200, 32, 'SERVER A', { size: 18, cls: 'px2', fill: C.cyan }) + T(600, 32, 'SERVER B', { size: 18, cls: 'px2', fill: C.pink }) + T(600, 56, '(lambat 200ms)', { size: 16, fill: C.pink }) +
    L(200, 70, 200, 300, { c: C.cyan, w: 5 }) + L(600, 70, 600, 300, { c: C.pink, w: 5 }) +
    T(60, 250, 'WAKTU', { size: 15, cls: 'px2', fill: C.m }) + T(60, 272, 'NYATA ↓', { size: 15, cls: 'px2', fill: C.m }) +
    `<circle cx="200" cy="${Y(0)}" r="10" fill="${C.cyan}"/>` + T(185, Y(0) + 6, 'kirim', { size: 19, a: 'end' }) +
    `<line id="msg" x1="200" y1="${Y(0)}" x2="200" y2="${Y(0)}" stroke="${C.w}" stroke-width="4" marker-end="url(#ah)"/>` +
    G(1, `<circle cx="600" cy="${Y(50)}" r="10" fill="${C.pink}"/>` + T(585, Y(50) + 34, 'terima', { size: 19, a: 'end' }) + T(585, Y(50) + 58, '(50ms kemudian)', { size: 17, a: 'end', fill: C.m })) +
    G(2, R(60, 320, 330, 44, { stroke: C.cyan, fill: C.bg }) + T(225, 349, 'log A: kirim  ts = T', { size: 19, cls: 'mono', fill: C.cyan }) +
      R(410, 320, 340, 44, { stroke: C.pink, fill: C.bg }) + T(580, 349, 'log B: terima ts = T−150', { size: 19, cls: 'mono', fill: C.pink })) +
    G(3, R(40, 440, 720, 130, { fill: C.bg, stroke: C.r }) + T(400, 478, 'terima = T + 50 − 200 = T − 150 ms', { size: 22, cls: 'mono', fill: C.y }) +
      T(400, 518, 'Log: pesan diterima 150ms sebelum dikirim', { size: 20, fill: C.r }) + T(400, 552, 'mustahil secara fisik!', { size: 20, cls: 'px2', fill: C.r })),
    '<button data-b="rs">REPLAY</button>');
  const play = () => {
    d.groups(0);
    d.q('#msg').setAttribute('x2', 200); d.q('#msg').setAttribute('y2', Y(0));
    d.tl().to(d.q('#msg'), { attr: { x2: 590, y2: Y(50) }, duration: dur(1.2), ease: 'none' })
      .call(() => d.groups(1)).call(() => d.groups(2), null, '+=0.8').call(() => d.groups(3), null, '+=1');
  };
  d.btn('rs', play);
  return api(d, { enter: play });
}

// Slide 29: kesalahan urutan; vector clock konseptual.
export function analysis(root) {
  const d = base(root, defs(C.w) +
    G(0, T(400, 300, 'Tekan Next untuk tiap kesalahan', { size: 22, fill: C.m }), 'only') +
    G(1, T(400, 40, 'ASUMSI SALAH', { size: 20, cls: 'px2', fill: C.y }) +
      [150, 400, 650].map((x, i) => `${server(x, 200, `SRV ${i + 1}`, '', C.cyan)}${T(x, 300, ['10:00:00', '10:00:03', '09:59:58'][i], { size: 22, cls: 'mono', fill: C.pink })}`).join('') +
      `<g>${R(250, 60, 300, 60, { stroke: C.r, fill: C.bg })}${T(400, 98, '"satu jam global"', { size: 20, fill: C.r })}</g>` + L(250, 90, 550, 90, { c: C.r, w: 5 }) +
      T(400, 380, 'Kenyataannya setiap server punya jamnya sendiri', { size: 19, fill: C.m }), 'only') +
    G(2, T(400, 40, 'PENGABAIAN KAUSALITAS', { size: 20, cls: 'px2', fill: C.y }) +
      R(80, 80, 640, 220, { fill: C.bg, stroke: C.s }) + T(100, 115, 'SELECT * ORDER BY created_at', { size: 20, a: 'start', cls: 'mono', fill: C.cyan }) +
      T(100, 165, '1. 10:00:01  balasan komentar', { size: 20, a: 'start', cls: 'mono', fill: C.r }) + T(100, 205, '2. 10:00:02  komentar asli', { size: 20, a: 'start', cls: 'mono' }) +
      T(400, 270, 'balasan tampil sebelum komentar yang dibalas', { size: 18, fill: C.m }), 'only') +
    G(3, T(400, 40, 'BATAS LAMPORT CLOCK', { size: 20, cls: 'px2', fill: C.y }) +
      L(150, 140, 700, 140, { c: C.cyan, w: 4 }) + L(150, 300, 700, 300, { c: C.pink, w: 4 }) + T(120, 146, 'A', { size: 20, cls: 'px2', fill: C.cyan }) + T(120, 306, 'B', { size: 20, cls: 'px2', fill: C.pink }) +
      `<circle cx="300" cy="140" r="16" fill="${C.cyan}"/>` + T(300, 112, 'a  C=1', { size: 20, cls: 'mono' }) +
      `<circle cx="500" cy="300" r="16" fill="${C.pink}"/>` + T(500, 345, 'b  C=2', { size: 20, cls: 'mono' }) +
      T(400, 410, 'C(a) = 1 < C(b) = 2', { size: 22, cls: 'mono', fill: C.y }) + T(400, 450, 'tetapi tidak ada pesan antara a dan b → a || b', { size: 19, fill: C.r }), 'only') +
    G(4, T(400, 40, 'KEBUTUHAN VECTOR CLOCK', { size: 20, cls: 'px2', fill: C.y }) +
      T(400, 90, 'array counter, satu slot per node (ilustrasi konseptual)', { size: 18, fill: C.m }) +
      R(100, 130, 260, 120, { stroke: C.cyan, fill: C.bg }) + T(230, 170, 'event a', { size: 18, cls: 'px2', fill: C.cyan }) + T(230, 220, '[1, 0]', { size: 32, cls: 'mono' }) +
      R(440, 130, 260, 120, { stroke: C.pink, fill: C.bg }) + T(570, 170, 'event b', { size: 18, cls: 'px2', fill: C.pink }) + T(570, 220, '[0, 1]', { size: 32, cls: 'mono' }) +
      T(400, 320, 'tidak ada yang lebih besar di semua slot', { size: 20 }) + T(400, 370, '⇒ a dan b concurrent (terdeteksi)', { size: 22, fill: C.g }), 'only'));
  return api(d, { step(n) { d.only(n); } });
}

// Slide 30: HLC, slewing, CRDT (konseptual).
export function strategy(root) {
  const d = base(root,
    `<g id="s1">${R(20, 20, 760, 170, { fill: C.bg, stroke: C.cyan })}${T(40, 52, 'HYBRID LOGICAL CLOCK', { size: 17, cls: 'px2', fill: C.cyan, a: 'start' })}
${R(60, 75, 220, 80, { stroke: C.pink })}${T(170, 105, 'fisik (NTP)', { size: 16, fill: C.pink })}${T(170, 140, '', { id: 'hp', size: 20, cls: 'mono' })}
${T(315, 125, '+', { size: 36, cls: 'pxt', fill: C.y })}
${R(350, 75, 130, 80, { stroke: C.y })}${T(415, 105, 'counter', { size: 16, fill: C.y })}${T(415, 140, '', { id: 'hc', size: 22, cls: 'mono' })}
${T(515, 125, '=', { size: 36, cls: 'pxt', fill: C.g })}
${R(550, 75, 210, 80, { stroke: C.g })}${T(655, 105, 'HLC', { size: 16, fill: C.g })}${T(655, 140, '', { id: 'hh', size: 19, cls: 'mono' })}</g>` +
    `<g id="s2">${R(20, 205, 760, 170, { fill: C.bg, stroke: C.pink })}${T(40, 237, 'NTP SLEWING', { size: 17, cls: 'px2', fill: C.pink, a: 'start' })}
${L(60, 340, 760, 340, { c: C.m, w: 2 })}<polyline id="step" fill="none" stroke="${C.r}" stroke-width="3" stroke-dasharray="6 5" points="60,260 300,260 300,330 760,330"/>
<polyline id="slew" fill="none" stroke="${C.g}" stroke-width="5" points=""/>${T(740, 270, 'slew: halus', { size: 16, a: 'end', fill: C.g })}${T(320, 300, 'step: lompat', { size: 16, a: 'start', fill: C.r })}</g>` +
    `<g id="s3">${R(20, 390, 760, 190, { fill: C.bg, stroke: C.y })}${T(40, 422, 'VECTOR CLOCK & CRDT', { size: 17, cls: 'px2', fill: C.y, a: 'start' })}
${R(60, 445, 180, 110, { stroke: C.cyan })}${T(150, 475, 'REPLIKA A', { size: 15, cls: 'px2', fill: C.cyan })}${T(150, 520, '{apel, jeruk}', { size: 18, cls: 'mono' })}
${R(560, 445, 180, 110, { stroke: C.pink })}${T(650, 475, 'REPLIKA B', { size: 15, cls: 'px2', fill: C.pink })}${T(650, 520, '{apel, mangga}', { size: 18, cls: 'mono' })}
<g id="mg" opacity="0">${R(290, 445, 220, 110, { stroke: C.g })}${T(400, 475, 'MERGE OTOMATIS', { size: 14, cls: 'px2', fill: C.g })}${T(400, 520, '{apel, jeruk, mangga}', { size: 17, cls: 'mono' })}</g>
<path id="ar" d="M245 500h40M555 500h-40" stroke="${C.g}" stroke-width="4" opacity="0"/></g>`);
  let t = 0, c = 0, last = -1;
  d.loop((dt) => {
    t += dt || 0.016;
    const sec = Math.floor(t / 1.5);
    if (sec !== last) { last = sec; c = 0; } else if (Math.random() < (dt || 0.016) * 2) c++;
    const p = `10:00:${String(sec % 60).padStart(2, '0')}`;
    d.text('#hp', p); d.text('#hc', c); d.text('#hh', `(${p}, ${c})`);
    const k = Math.min(1, (t % 6) / 4);
    d.q('#slew').setAttribute('points', Array.from({ length: 41 }, (_, i) => { const x = i / 40; const y = x < 0.34 ? 260 : 260 + Math.min(1, (x - 0.34) / 0.6) * 70; return x <= k ? `${60 + x * 700},${y}` : ''; }).filter(Boolean).join(' '));
  });
  if (!motion.reduced) d.tl({ repeat: -1, repeatDelay: 1.5 }).set('#mg', { opacity: 0 }).set('#ar', { opacity: 0 }).to('#ar', { opacity: 1, duration: 0.4 }, '+=1').to('#mg', { opacity: 1, duration: 0.4 });
  else gsap.set(['#mg', '#ar'], { opacity: 1 });
  return api(d, { step(n) { [1, 2, 3].forEach((k) => gsap.to(d.q(`#s${k}`), { opacity: !n || n === k ? 1 : 0.25, duration: dur(0.3) })); } });
}

// Slide 31: optimistic locking.
export function optimistic(root) {
  const phone = (x, label, c, id) => `<g id="${id}"><rect x="${x - 45}" y="40" width="90" height="150" rx="0" fill="${C.bg2}" stroke="${c}" stroke-width="5"/><rect x="${x - 33}" y="58" width="66" height="100" fill="${C.bg}"/>${T(x, 100, label, { size: 15, cls: 'px2', fill: c })}${T(x, 135, 'versi 4', { size: 15, cls: 'mono' })}<rect x="${x - 10}" y="168" width="20" height="8" fill="${c}"/></g>`;
  const d = base(root, defs(C.w) +
    phone(130, 'KLIEN 1', C.cyan, 'k1') + phone(670, 'KLIEN 2', C.pink, 'k2') +
    server(400, 120, 'BACKEND', '', C.s) +
    db(400, 330, 'DATABASE', 'dbx', C.y) + T(490, 335, 'versi = 4', { id: 'ver', size: 22, cls: 'mono', a: 'start', fill: C.y }) +
    `<g id="q" opacity="0">${R(-130, -18, 260, 36, { fill: C.bg, stroke: C.w })}<text id="qt" x="0" y="7" font-size="16" text-anchor="middle" class="mono" fill="${C.w}"></text></g>` +
    R(40, 440, 720, 130, { fill: C.bg, stroke: C.y }) + T(400, 478, '', { id: 'r1', size: 20, cls: 'mono', fill: C.g }) + T(400, 516, '', { id: 'r2', size: 20, cls: 'mono', fill: C.r }) + T(400, 552, '', { id: 'r3', size: 17, fill: C.m }),
    '<button data-b="run">JALANKAN</button><button data-b="clock">JAM KLIEN</button>');
  const q = d.q('#q');
  const run = () => {
    d.text('#ver', 'versi = 4'); ['#r1', '#r2', '#r3'].forEach((s) => d.text(s, ''));
    d.tl()
      .call(() => d.text('#qt', '... AND versi = 4'))
      .set(q, { opacity: 1, x: 160, y: 215 })
      .to(q, { x: 400, y: 250, duration: dur(1) })
      .call(() => { d.text('#ver', 'versi = 5'); d.text('#r1', 'Klien 1: affected_rows = 1 ✓ (versi → 5)'); gsap.fromTo(d.q('#dbx rect'), { fill: C.g }, { fill: C.bg2, duration: dur(0.8) }); })
      .to(q, { opacity: 0, duration: dur(0.2) })
      .set(q, { opacity: 1, x: 640, y: 215 }, '+=0.6')
      .to(q, { x: 400, y: 250, duration: dur(1) })
      .call(() => { d.text('#r2', 'Klien 2: affected_rows = 0 ✗ (versi sudah 5)'); d.text('#r3', 'update lain lebih dulu → klien 2 harus membaca ulang'); gsap.fromTo(d.q('#dbx rect'), { fill: C.r }, { fill: C.bg2, duration: dur(0.8) }); })
      .to(q, { opacity: 0, duration: dur(0.2) });
  };
  d.btn('run', run);
  d.btn('clock', () => {
    d.text('#r1', 'Jam ponsel diubah manual: 2030-01-01'); d.text('#r2', 'Server mengabaikan jam klien'); d.text('#r3', 'ID & waktu dibuat server: UUIDv7 / ULID (terurut waktu)');
    gsap.fromTo('#k2', { rotation: -8, transformOrigin: '50% 50%' }, { rotation: 0, duration: dur(0.5), ease: 'elastic.out' });
  });
  return api(d, { enter() { gsap.delayedCall(dur(0.8), run); }, leave() { gsap.killTweensOf(run); d.dispose(); }, step(n) { if (n === 1) root.querySelector('[data-b=clock]').click(); if (n === 3) run(); } });
}

// Slide 32: ringkasan kapan + mana lebih dulu.
export function summary(root) {
  const d = base(root, defs(C.w) +
    `<g id="g1">${clockFace(200, 160, 100, C.pink, 'h')}${T(200, 300, 'PHYSICAL', { size: 18, cls: 'px2', fill: C.pink })}${T(200, 330, '"KAPAN?"', { size: 22, cls: 'pxt', fill: C.y })}${T(200, 360, 'NTP / PTP', { size: 17, fill: C.m })}</g>` +
    `<g id="g2">${R(500, 60, 200, 200, { fill: C.bg, stroke: C.cyan })}${T(600, 185, '0', { id: 'lc', size: 70, cls: 'pxt', fill: C.cyan })}${T(600, 300, 'LOGICAL', { size: 18, cls: 'px2', fill: C.cyan })}${T(600, 330, '"MANA LEBIH DULU?"', { size: 18, cls: 'pxt', fill: C.y })}${T(600, 360, 'kausalitas', { size: 17, fill: C.m })}</g>` +
    `<g id="lk" opacity="0">${L(310, 160, 490, 160, { c: C.g, w: 5 })}${T(400, 145, '+', { size: 40, cls: 'pxt', fill: C.g })}</g>` +
    `<g id="sys" opacity="0">${[120, 290, 460, 630].map((x, i) => `<rect x="${x}" y="430" width="70" height="56" fill="${C.bg2}" stroke="${C.s}" stroke-width="4"/>${T(x + 35, 465, `N${i + 1}`, { size: 16, cls: 'px2' })}`).join('')}
${[155, 325, 495, 665].map((x) => L(x, 430, 400, 390, { c: C.s, w: 2, dash: '5 5' })).join('')}
${T(400, 530, 'akurat • konsisten • tahan kegagalan', { size: 20, fill: C.g })}</g>`,
    '<button data-b="rs">REPLAY</button>');
  let t = 0;
  d.loop((dt) => { t += dt; setHand(d.q('#h'), t * 30, 200, 160); d.text('#lc', Math.floor(t * 0.8) % 100); });
  const play = () => {
    gsap.set(['#g1', '#g2', '#lk', '#sys'], { opacity: 0 });
    d.tl().to('#g1', { opacity: 1, duration: dur(0.5) }).to('#g2', { opacity: 1, duration: dur(0.5) }, '+=0.3')
      .to('#lk', { opacity: 1, duration: dur(0.4) }, '+=0.3')
      .fromTo(d.svg, { attr: { viewBox: '100 20 600 400' } }, { attr: { viewBox: '0 0 800 600' }, duration: dur(1.4), ease: 'power2.inOut' })
      .to('#sys', { opacity: 1, duration: dur(0.5) }, '-=0.4');
  };
  d.btn('rs', play);
  return api(d, { enter: play });
}
