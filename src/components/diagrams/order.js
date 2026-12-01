import gsap from 'gsap';
import { base, T, R, L, G, C, defs, dur } from './util.js';
import { motion } from '../../animations/motion.js';

const api = (d, o = {}) => ({ enter() {}, step() {}, leave: d.dispose, ...o });
const COL = [C.cyan, C.pink, C.y];
const laneY = (i) => 120 + i * 140;
const lanes = (names) => names.map((n, i) => L(150, laneY(i), 770, laneY(i), { c: COL[i], w: 4 }) + T(20, laneY(i) + 7, n, { cls: 'px2', fill: COL[i], size: 18, a: 'start' })).join('');

const shape = (kind, x, y, c) => (kind === 'local' ? `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" fill="${c}"/>`
  : kind === 'send' ? `<polygon points="${x - 15},${y + 13} ${x + 15},${y + 13} ${x},${y - 15}" fill="${c}"/>`
    : `<circle cx="${x}" cy="${y}" r="14" fill="${c}"/>`);

// Slide 16: e1 → e2 → e3 di beberapa node.
export function events(root) {
  const ev = [
    { k: 1, l: 0, x: 230, kind: 'local', t: 'e1', d: 'Buat Pesanan' },
    { k: 2, l: 0, x: 360, kind: 'send', t: 'kirim', below: 1 },
    { k: 3, l: 1, x: 420, kind: 'recv', t: 'terima', below: 1 },
    { k: 4, l: 1, x: 530, kind: 'local', t: 'e2', d: 'Buat Pesanan' },
    { k: 5, l: 1, x: 660, kind: 'send', t: 'kirim', below: 1 },
    { k: 6, l: 2, x: 720, kind: 'recv', t: 'e3', d: 'Kirim Resi' },
  ];
  const d = base(root, defs() + lanes(['TOKO', 'GUDANG', 'KURIR']) +
    G('3', L(360, laneY(0), 412, laneY(1) - 14, { c: C.w, w: 3, dash: '6 5', arrow: true })) +
    G('6', L(660, laneY(1), 714, laneY(2) - 14, { c: C.w, w: 3, dash: '6 5', arrow: true })) +
    ev.map((e) => G(e.k, shape(e.kind, e.x, laneY(e.l), COL[e.l]) +
      (e.kind === 'send' ? T(e.x - 22, laneY(e.l) - 18, e.t, { size: 16, fill: C.m, a: 'end' })
        : e.below ? T(e.x - 22, laneY(e.l) + 32, e.t, { size: 16, fill: C.m, a: 'end' })
          : e.k === 6 ? T(e.x - 24, laneY(e.l) + 34, `${e.t} ${e.d}`, { size: 17, fill: C.y, a: 'end' })
            : T(e.x, laneY(e.l) - 48, e.t, { size: 20, cls: 'px2', fill: C.y }) + T(e.x, laneY(e.l) - 24, e.d, { size: 16 })))).join('') +
    R(40, 440, 720, 120, { fill: C.bg }) +
    shape('local', 90, 480, C.w) + T(115, 487, 'event lokal', { size: 18, a: 'start' }) +
    shape('send', 300, 480, C.w) + T(325, 487, 'kirim pesan', { size: 18, a: 'start' }) +
    shape('recv', 520, 480, C.w) + T(545, 487, 'terima pesan', { size: 18, a: 'start' }) +
    T(400, 535, '', { id: 'seq', size: 20, fill: C.y }),
    '<button data-b="rs">REPLAY</button>');
  const play = () => {
    d.groups(0); d.text('#seq', '');
    const tl = d.tl();
    for (let k = 1; k <= 6; k++) tl.call(() => { d.groups(k); if (k === 6) d.text('#seq', 'Urutan: e1 → kirim → terima → e2 → kirim → e3'); }, null, dur(0.7) * k);
    if (motion.reduced) tl.progress(1);
  };
  d.btn('rs', play);
  return api(d, { enter: play });
}

// Slide 17: tiga skenario timestamp menyesatkan.
export function skew(root) {
  const scen = (k, title, a, b, verdict) => G(k,
    T(400, 40, title, { size: 20, cls: 'px2', fill: C.y }) +
    L(160, 80, 160, 330, { c: C.cyan, w: 5 }) + L(640, 80, 640, 330, { c: C.pink, w: 5 }) +
    T(160, 70, a.node, { size: 16, cls: 'px2', fill: C.cyan }) + T(640, 70, b.node, { size: 16, cls: 'px2', fill: C.pink }) +
    `<circle cx="160" cy="${a.y}" r="10" fill="${C.cyan}"/>` + T(140, a.y - 4, a.e, { a: 'end', size: 19 }) + T(140, a.y + 22, a.ts, { a: 'end', size: 19, cls: 'mono', fill: C.y }) +
    `<circle cx="640" cy="${b.y}" r="10" fill="${C.pink}"/>` + T(660, b.y - 4, b.e, { a: 'start', size: 19 }) + T(660, b.y + 22, b.ts, { a: 'start', size: 19, cls: 'mono', fill: C.y }) +
    (a.msg ? L(170, a.y, 630, b.y, { c: C.s, w: 3, dash: '8 6', arrow: true }) : '') +
    R(60, 370, 680, 170, { fill: C.bg, stroke: C.y }) +
    T(400, 410, verdict[0], { size: 20, fill: C.pink }) + T(400, 448, verdict[1], { size: 20, fill: C.g }) + T(400, 490, verdict[2], { size: 18, fill: C.m }), 'only');
  const d = base(root, defs() +
    G(0, T(400, 300, 'Tekan Next untuk tiap skenario', { size: 22, fill: C.m }), 'only') +
    scen(1, 'CLOCK SKEW ANTAR NODE', { node: 'PENGIRIM', y: 130, e: 'kirim', ts: '10:00:05', msg: 1 }, { node: 'PENERIMA (lambat)', y: 270, e: 'terima', ts: '10:00:03' },
      ['Menurut timestamp: terima (03) → kirim (05)', 'Sebenarnya: kirim → terima', 'Jam penerima tertinggal dari pengirim']) +
    scen(2, 'LATENSI JARINGAN', { node: 'NODE A', y: 130, e: 'event X', ts: '10:00:05.000', msg: 1 }, { node: 'NODE B', y: 300, e: 'event Y', ts: '10:00:05.004' },
      ['Selisih 4 ms < akurasi NTP (± 10 ms)', 'Urutan X dan Y tidak bisa dipastikan', 'Paket tiba lebih lambat dari batas akurasi']) +
    scen(3, 'LOMPATAN MUNDUR NTP', { node: 'NODE A (sebelum)', y: 130, e: 'event lama', ts: '10:00:09' }, { node: 'NODE A (sesudah koreksi)', y: 270, e: 'event baru', ts: '10:00:06' },
      ['Event baru: 06 < event lama: 09', 'Event baru tampak terjadi lebih dulu', 'NTP memundurkan jam 3 detik']));
  return api(d, { step(n) { d.only(n); }, enter() { d.only(0); } });
}

// Slide 18: graf kausal interaktif.
export function causal(root) {
  const lane = (i) => 110 + i * 140;
  const E = { a1: [190, 0], a2: [340, 0], a3: [640, 0], b1: [280, 1], b2: [460, 1], c1: [230, 2], c2: [580, 2] };
  const msgs = [['a1', 'b1'], ['b2', 'c2']];
  const local = [['a1', 'a2'], ['a2', 'a3'], ['b1', 'b2'], ['c1', 'c2']];
  const P = (k) => [E[k][0], lane(E[k][1])];
  const arrow = (a, b, c, w) => { const [x1, y1] = P(a), [x2, y2] = P(b); const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy); return L(x1 + dx / l * 18, y1 + dy / l * 18, x2 - dx / l * 20, y2 - dy / l * 20, { c, w, arrow: true }); };
  const d = base(root, defs(C.w) +
    lanes(['A', 'B', 'C']) +
    G(1, local.map(([a, b]) => arrow(a, b, C.g, 5)).join('') + T(400, 460, 'Proses sama: a1 → a2 → a3', { size: 20, fill: C.g }), 'only') +
    G('1,2,3,4', local.map(([a, b]) => arrow(a, b, C.g, 3)).join('')) +
    G('2,3,4', msgs.map(([a, b]) => arrow(a, b, C.w, 4)).join('')) +
    G(2, T(400, 460, 'Pengiriman pesan: a1 → b1, b2 → c2', { size: 20, fill: C.w }), 'only') +
    G(3, arrow('a1', 'b1', C.y, 8) + arrow('b1', 'b2', C.y, 8) + arrow('b2', 'c2', C.y, 8) + T(400, 460, 'Transitif: a1 → b1 → b2 → c2  ⇒  a1 → c2', { size: 20, fill: C.y }), 'only') +
    G(4, `<circle cx="${P('a3')[0]}" cy="${P('a3')[1]}" r="26" fill="none" stroke="${C.pink}" stroke-width="4" stroke-dasharray="6 4"/><circle cx="${P('c1')[0]}" cy="${P('c1')[1]}" r="26" fill="none" stroke="${C.pink}" stroke-width="4" stroke-dasharray="6 4"/>` + T(400, 460, 'Concurrent: a3 || c1 (tidak ada jalur)', { size: 20, fill: C.pink }), 'only') +
    Object.entries(E).map(([k, [x, l]]) => `<g class="ev" data-e="${k}" style="cursor:pointer"><circle cx="${x}" cy="${lane(l)}" r="16" fill="${C.bg}" stroke="${COL[l]}" stroke-width="5"/>${T(x, lane(l) - 26, k, { size: 18, cls: 'px2' })}</g>`).join('') +
    R(40, 490, 720, 90, { fill: C.bg }) + T(400, 528, 'Klik dua event untuk melihat hubungannya', { id: 'rel', size: 21, fill: C.m }) + T(400, 562, '', { id: 'rel2', size: 18, fill: C.m }));
  const succ = {};
  [...local, ...msgs].forEach(([a, b]) => (succ[a] ||= []).push(b));
  const path = (a, b) => { if (a === b) return [a]; for (const n of succ[a] || []) { const p = path(n, b); if (p) return [a, ...p]; } return null; };
  let pick = null;
  const sel = (k, on) => d.q(`[data-e=${k}] circle`).setAttribute('fill', on ? C.y : C.bg);
  d.qa('.ev').forEach((g) => { g.onclick = () => {
    const k = g.dataset.e;
    if (!pick) { pick = k; sel(k, true); d.text('#rel', `${k} dipilih, klik event kedua`); d.text('#rel2', ''); return; }
    sel(pick, false);
    const a = pick; pick = null;
    if (a === k) return;
    const p1 = path(a, k), p2 = path(k, a);
    d.text('#rel', p1 ? `${a} → ${k}` : p2 ? `${k} → ${a}` : `${a} || ${k}  (concurrent)`);
    d.text('#rel2', p1 ? `jalur: ${p1.join(' → ')}` : p2 ? `jalur: ${p2.join(' → ')}` : 'tidak ada jalur komunikasi');
  }; });
  return api(d, { step(n) { d.only(n); d.groups(n); } });
}
