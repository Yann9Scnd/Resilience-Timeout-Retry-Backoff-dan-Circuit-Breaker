import '@fontsource/press-start-2p';
import '@fontsource/silkscreen';
import '@fontsource/inter/400.css';
import '@fontsource/inter/700.css';
import '../styles/variables.css';
import '../styles/global.css';
import './demo.css';
import pySrc from '../../demo_clock_drift_project/demo_clock_drift/demo_clock_drift.py?raw';
import { simulate, fmt, NODES } from './sim.js';
import { buildCity, buildClouds } from '../components/pixel/city.js';
import { startAmbient } from '../animations/particles.js';

const $ = (s) => document.querySelector(s);
const COL = ['#55E8F5', '#FF83D0', '#FFE66D'];
const X0 = 235, X1 = 975, LY = [95, 205, 315], CH = { top: 395, zero: 455, bot: 515 };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sgn = (v, d = 3) => `${v >= 0 ? '+' : ''}${v.toFixed(d)}`;

const st = { act: 1, T: 0, play: false, speed: 1, rB: 0.4, rC: 1.27, gap: 3, iv: 2, tab: 0, dirty: true };
let R;

const STORY = {
  1: ['MASALAH: CLOCK DRIFT', 'Skenario dari demo Python teman. Tiga node dengan laju jam berbeda (A 1.00, B 0.40, C 1.27). Proses nyata berurutan pesanan → pembayaran → status, tetapi jika log diurutkan per timestamp, pembayaran tampak terjadi sebelum pesanan.'],
  2: ['SINKRONISASI NTP', 'Setiap node menjalankan NTP secara berkala (rumus slide 11). Offset dikoreksi sehingga timestamp mendekati waktu nyata, tetapi drift tetap berjalan di antara sinkronisasi (grafik gergaji). Coba geser "Jarak event" ke 0.2 s: urutan kembali terbalik.'],
  3: ['SOLUSI: LAMPORT CLOCK', 'Event dikirim sebagai pesan antar node membawa counter Lamport (aturan slide 20). Jam fisik dibiarkan drift, tetapi log yang diurutkan per counter selalu mengikuti urutan sebab-akibat.'],
};

const rates = () => [1, st.rB, st.rC];
const SNIP = {
  1: () => ({
    lines: [
      '// Laju jam tiap node (detik lokal per 1 detik nyata)',
      `const laju = { A: 1.00, B: ${st.rB.toFixed(2)}, C: ${st.rC.toFixed(2)} };`,
      '',
      'function localTimestamp(t, rate) {',
      '  return WAKTU_ACUAN + rate * t;   // jam ikut drift',
      '}',
      '',
      '// event terjadi pada detik nyata t',
      'log.push({ event, ts: localTimestamp(t, laju[node]) });',
      '',
      '// urutkan log hanya berdasarkan timestamp',
      'log.sort((a, b) => a.ts - b.ts);',
    ],
    hl: (a) => (!a ? [1] : a.kind === 'end' ? [11] : [3, 4, 8]),
  }),
  2: () => ({
    lines: [
      '// dijalankan tiap interval oleh setiap node',
      'function sinkronNTP(node) {',
      '  const t0 = node.jam();        // klien kirim',
      '  const t1 = server.terima();   // server terima',
      '  const t2 = server.balas();    // server balas',
      '  const t3 = node.jam();        // klien terima',
      '  const delay  = (t3 - t0) - (t2 - t1);',
      '  const offset = ((t1 - t0) + (t2 - t3)) / 2;',
      '  node.setJam(t3 + offset);     // koreksi offset',
      '}',
      '// di antara sinkronisasi, drift tetap berjalan',
      'log.push({ event, ts: node.jam() });',
      'log.sort((a, b) => a.ts - b.ts);',
    ],
    hl: (a) => (!a ? [1] : a.kind === 'end' ? [12] : a.kind === 'sync' ? [2, 3, 4, 5, 6, 7, 8] : [11]),
  }),
  3: () => ({
    lines: [
      'let counter = 0;                      // per node',
      '',
      'function kirim(data) {',
      '  counter += 1;                       // Kirim Pesan: +1',
      '  return { data, lc: counter };',
      '}',
      '',
      'function terima(msg) {',
      '  counter = Math.max(counter, msg.lc) + 1;',
      '}',
      '',
      'log.sort((a, b) => a.lc - b.lc);     // urutan kausal',
    ],
    hl: (a) => (!a ? [0] : a.kind === 'end' ? [11] : a.node === 0 ? [2, 3, 4] : a.node === 1 ? [7, 8, 3] : [7, 8]),
  }),
};

const PY = pySrc.replace(/\r/g, '').split('\n');
const pyIdx = (s) => PY.findIndex((l) => l.includes(s));
const PY_HL = { ev: [pyIdx('def timestamp_lokal'), pyIdx('detik_lokal ='), pyIdx('return WAKTU_ACUAN')], end: [pyIdx('sorted(hasil')], none: [pyIdx('NODES = {')] };

function rebuild() {
  R = simulate({ rates: rates(), gap: st.gap, sync: st.act === 2, interval: st.iv });
  R.actions = [
    ...R.events.map((e) => ({ kind: 'ev', t: e.T, node: e.node, e })),
    ...R.syncs.map((s) => ({ kind: 'sync', t: s.at, node: s.node, s })),
  ].sort((a, b) => a.t - b.t);
  R.maxD = Math.max(0.5, ...R.samples.flatMap((x) => x.d.map(Math.abs)));
  st.T = Math.min(st.T, R.end);
  st.dirty = true;
}

const xOf = (T) => X0 + (T / R.end) * (X1 - X0);
const current = () => {
  const done = R.actions.filter((a) => a.t <= st.T + 1e-9);
  if (done.length && st.T >= R.end - 1e-9) return { kind: 'end' };
  return done[done.length - 1] || null;
};

function lcAt(node, T) {
  if (st.act !== 3) return null;
  let v = 0;
  for (const e of R.events) if (e.node === node && e.T <= T) v = e.lc;
  for (const m of R.messages) if (m.from === node && m.T0 <= T) v = Math.max(v, m.v);
  return v;
}

function renderSvg() {
  const T = st.T;
  const px = xOf(T);
  let s = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#F5EEFF"/></marker></defs>`;
  s += `<text x="${X0}" y="26" class="px2" font-size="15" fill="#b9a8e6">WAKTU NYATA</text><text x="${X1}" y="26" text-anchor="end" class="mono" font-size="20" fill="#F5EEFF">${fmt(T)}</text>`;
  for (let k = 0; k <= Math.floor(R.end); k++) {
    const x = xOf(k);
    s += `<line x1="${x}" y1="40" x2="${x}" y2="${CH.bot}" stroke="#2a1a55" stroke-width="1"/>`;
    if (k % 2 === 0) s += `<text x="${x}" y="${CH.bot + 18}" text-anchor="middle" font-size="12" fill="#7d6aa8">${k}s</text>`;
  }
  NODES.forEach((n, i) => {
    const y = LY[i];
    const loc = R.local(i, T);
    s += `<line x1="${X0}" y1="${y}" x2="${X1}" y2="${y}" stroke="${COL[i]}" stroke-width="3" opacity=".7"/>`;
    s += `<rect x="10" y="${y - 46}" width="200" height="92" fill="#1f1340" stroke="${COL[i]}" stroke-width="4"/>
<text x="22" y="${y - 24}" class="px2" font-size="15" fill="${COL[i]}">${n.name.toUpperCase()}</text>
<text x="198" y="${y - 24}" text-anchor="end" font-size="13" fill="#b9a8e6">laju ${rates()[i].toFixed(2)}</text>
<text x="22" y="${y + 6}" class="mono" font-size="23" fill="#F5EEFF">${fmt(loc)}</text>
<text x="22" y="${y + 32}" font-size="15" fill="${Math.abs(loc - T) > 0.05 ? '#FF5C7A' : '#7DFFB0'}">selisih ${sgn(loc - T)} s</text>`;
    const lc = lcAt(i, T);
    if (lc !== null) s += `<text x="198" y="${y + 32}" text-anchor="end" class="px2" font-size="15" fill="#FFE66D">LC=${lc}</text>`;
  });

  if (st.act === 2) {
    for (const sy of R.syncs) {
      if (sy.at > T) continue;
      const x = xOf(sy.at), y = LY[sy.node];
      s += `<polygon points="${x},${y - 9} ${x + 7},${y} ${x},${y + 9} ${x - 7},${y}" fill="#7DFFB0"/>`;
    }
  }

  if (st.act === 3) {
    for (const m of R.messages) {
      if (m.T0 > T) continue;
      const p = Math.min(1, (T - m.T0) / (m.T1 - m.T0));
      const x0 = xOf(m.T0), y0 = LY[m.from], x1 = xOf(m.T1), y1 = LY[m.to];
      const x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p;
      s += `<line x1="${x0}" y1="${y0}" x2="${x}" y2="${y}" stroke="#F5EEFF" stroke-width="3" stroke-dasharray="7 5"${p >= 1 ? ' marker-end="url(#ah)"' : ''}/>`;
      if (p < 1) s += `<rect x="${x - 22}" y="${y - 14}" width="44" height="28" fill="#FFE66D"/><text x="${x}" y="${y + 6}" text-anchor="middle" class="px2" font-size="14" fill="#17102d">lc=${m.v}</text>`;
    }
  }

  for (const e of R.events) {
    if (e.T > T) continue;
    const x = xOf(e.T), y = LY[e.node];
    s += `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" fill="${COL[e.node]}" stroke="#17102d" stroke-width="3"/>
<text x="${x}" y="${y - 20}" text-anchor="middle" font-size="16" font-weight="700" fill="#F5EEFF">${e.seq}. ${esc(e.name)}</text>
<text x="${x}" y="${y + 34}" text-anchor="middle" class="mono" font-size="15" fill="#FFE66D">ts ${fmt(e.ts)}</text>`;
  }

  // Grafik selisih jam (lokal - nyata) per node.
  s += `<rect x="10" y="${CH.top}" width="200" height="${CH.bot - CH.top}" fill="#1f1340" stroke="#5421A8" stroke-width="4"/>
<text x="22" y="${CH.top + 30}" class="px2" font-size="14" fill="#F5EEFF">SELISIH JAM</text><text x="22" y="${CH.top + 54}" font-size="13" fill="#b9a8e6">lokal − nyata (s)</text>
<text x="22" y="${CH.top + 78}" font-size="13" fill="#b9a8e6">skala ±${R.maxD.toFixed(1)} s</text>
<line x1="${X0}" y1="${CH.zero}" x2="${X1}" y2="${CH.zero}" stroke="#7d6aa8" stroke-width="2"/>`;
  const k = 55 / R.maxD;
  NODES.forEach((_, i) => {
    const pts = R.samples.filter((p) => p.T <= T).map((p) => `${xOf(p.T).toFixed(1)},${(CH.zero - p.d[i] * k).toFixed(1)}`);
    if (pts.length > 1) s += `<polyline points="${pts.join(' ')}" fill="none" stroke="${COL[i]}" stroke-width="3"/>`;
  });
  s += `<line x1="${px}" y1="40" x2="${px}" y2="${CH.bot}" stroke="#F5EEFF" stroke-width="2"/><rect x="${px - 5}" y="34" width="10" height="10" fill="#F5EEFF"/>`;
  $('#vis').innerHTML = s;
}

function renderTables() {
  const done = R.events.filter((e) => e.T <= st.T + 1e-9);
  const truth = done.map((e) => e.seq);
  const col = (title, list, val, check) => {
    const bad = check && list.some((e, i) => e.seq !== truth[i]);
    return `<div class="dm-tbl${check && list.length > 1 ? (bad ? ' bad' : ' ok') : ''}"><h3>${title}</h3><ol>${list.map((e, i) =>
      `<li class="${check && e.seq !== truth[i] ? 'x' : ''}"><b style="color:${COL[e.node]}">${e.seq}. ${esc(e.name)}</b><span>${val(e)}</span></li>`).join('') || '<li class="empty">belum ada event</li>'}</ol>
${check && list.length > 1 ? `<p>${bad ? '✗ URUTAN SALAH' : '✓ URUTAN BENAR'}</p>` : ''}</div>`;
  };
  let h = col('URUTAN NYATA', done, (e) => `${NODES[e.node].name} • nyata ${fmt(e.T)}`, false);
  h += col('URUT PER TIMESTAMP', [...done].sort((a, b) => a.ts - b.ts), (e) => `ts ${fmt(e.ts)}`, true);
  if (st.act === 3) h += col('URUT PER LAMPORT', [...done].sort((a, b) => a.lc - b.lc), (e) => `LC = ${e.lc}`, true);
  $('#tables').innerHTML = h;
  $('#tables').classList.toggle('three', st.act === 3);
}

function nowText(a) {
  if (!a) return `Tekan PLAY atau STEP. Waktu nyata mulai 10:00:00, event pada detik ke-${R.times.map((t) => +t.toFixed(1)).join(', ')}.`;
  if (a.kind === 'end') return st.act === 3 ? 'Selesai. Urutan per Lamport = urutan nyata, walau timestamp fisik kacau.' : 'Selesai. Bandingkan kolom "Urutan nyata" dan "Urut per timestamp".';
  if (a.kind === 'sync') {
    const s = a.s;
    return `<b>${NODES[s.node].name} sinkron NTP</b><br>t0=${fmt(s.t0)} t1=${fmt(s.t1)}<br>t2=${fmt(s.t2)} t3=${fmt(s.t3)}<br>delay = ${(s.delay * 1000).toFixed(0)} ms, offset = ${sgn(s.offset * 1000, 0)} ms → jam dikoreksi`;
  }
  const e = a.e;
  let t = `<b>${NODES[e.node].name}: "${esc(e.name)}"</b><br>nyata ${fmt(e.T)} • timestamp ${fmt(e.ts)} (${sgn(e.ts - e.T)} s)`;
  if (st.act === 3) {
    t += `<br>Lamport ${e.calc}`;
    const m = R.messages.find((x) => x.from === e.node);
    if (m) t += m.calc ? `<br>lalu ${m.calc}, kirim ke ${NODES[m.to].name}` : `<br>pesan lc=${m.v} dikirim ke ${NODES[m.to].name}`;
  }
  return t;
}

function renderCode() {
  const a = current();
  const tabs = st.act === 1 ? ['JavaScript (demo ini)', 'Python (demo teman)'] : ['JavaScript (demo ini)'];
  if (st.tab >= tabs.length) st.tab = 0;
  $('#tabs').innerHTML = tabs.map((t, i) => `<button data-tab="${i}" class="${i === st.tab ? 'on' : ''}">${t}</button>`).join('');
  let lines, hl;
  if (st.tab === 1) {
    lines = PY;
    hl = !a ? PY_HL.none : a.kind === 'end' ? PY_HL.end : PY_HL.ev;
  } else {
    const sn = SNIP[st.act]();
    lines = sn.lines;
    hl = sn.hl(a);
  }
  $('#code').innerHTML = lines.map((l, i) => `<span class="${hl.includes(i) ? 'hl' : ''}"><i>${i + 1}</i>${esc(l) || ' '}</span>`).join('');
  $('#code .hl')?.scrollIntoView({ block: 'nearest' });
  $('#now').innerHTML = nowText(a);
}

let lastKey = '';
function render() {
  renderSvg();
  const key = `${st.act}|${st.tab}|${R.actions.filter((a) => a.t <= st.T + 1e-9).length}|${st.T >= R.end - 1e-9}|${st.rB}|${st.rC}|${st.gap}|${st.iv}`;
  if (key !== lastKey) { lastKey = key; renderTables(); renderCode(); }
  $('#b-play').textContent = st.play ? 'PAUSE' : st.T >= R.end - 1e-9 ? 'ULANG' : 'PLAY';
}

function setAct(n) {
  st.act = n; st.T = 0; st.play = false; st.tab = 0;
  document.querySelectorAll('[data-act]').forEach((b) => b.classList.toggle('on', +b.dataset.act === n));
  document.body.classList.toggle('sync', n === 2);
  $('#story-t').textContent = STORY[n][0];
  $('#story').textContent = STORY[n][1];
  rebuild();
}

function step() {
  st.play = false;
  const nx = R.actions.find((a) => a.t > st.T + 1e-9);
  st.T = nx ? nx.t : R.end;
  st.dirty = true;
}

function togglePlay() {
  if (st.T >= R.end - 1e-9) st.T = 0;
  st.play = !st.play;
  st.dirty = true;
}

function bindRange(id, out, key, f = (v) => v.toFixed(2)) {
  const el = $(id);
  el.value = st[key];
  const show = () => { $(out).textContent = f(st[key]); };
  show();
  el.oninput = () => { st[key] = +el.value; show(); rebuild(); };
}

bindRange('#rB', '#oB', 'rB');
bindRange('#rC', '#oC', 'rC');
bindRange('#gap', '#oG', 'gap', (v) => `${v.toFixed(1)} s`);
bindRange('#iv', '#oI', 'iv', (v) => `${v.toFixed(1)} s`);
$('#speed').onchange = (e) => { st.speed = +e.target.value; };
$('#b-play').onclick = togglePlay;
$('#b-step').onclick = step;
$('#b-reset').onclick = () => { st.T = 0; st.play = false; st.dirty = true; };
document.querySelectorAll('[data-act]').forEach((b) => { b.onclick = () => setAct(+b.dataset.act); });
$('#tabs').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) { st.tab = +b.dataset.tab; st.dirty = true; } };

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || ['INPUT', 'SELECT'].includes(e.target.tagName)) return;
  if (e.key === 'Escape') location.href = './index.html#33';
  else if (e.key === ' ') { e.preventDefault(); togglePlay(); }
  else if (e.key === 'ArrowRight') step();
  else if (e.key === 'r' || e.key === 'R') $('#b-reset').click();
  else if (['1', '2', '3'].includes(e.key)) setAct(+e.key);
});

let last = performance.now();
function loop(t) {
  const dt = Math.min(0.1, (t - last) / 1000);
  last = t;
  if (st.play) {
    st.T = Math.min(R.end, st.T + dt * st.speed);
    if (st.T >= R.end) st.play = false;
    st.dirty = true;
  }
  if (st.dirty) { st.dirty = false; render(); }
  requestAnimationFrame(loop);
}

document.documentElement.style.overflow = 'auto';
buildCity($('#city'));
buildClouds($('#clouds'));
startAmbient($('#amb')).intensity = 0.3;
// demo.html?babak=2&end : buka langsung babak tertentu / hasil akhir.
const qs = new URLSearchParams(location.search);
setAct(Math.min(3, Math.max(1, +qs.get('babak') || 1)));
if (qs.has('end')) st.T = R.end;
requestAnimationFrame(loop);
