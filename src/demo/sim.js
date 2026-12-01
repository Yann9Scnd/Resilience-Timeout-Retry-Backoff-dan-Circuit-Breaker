// Simulasi murni (tanpa DOM): 3 node, clock drift, sinkronisasi NTP, Lamport clock.
// Skenario & laju jam diambil dari demo_clock_drift.py (demo teman).
import { ntpDelay, ntpOffset, lamportSend, lamportRecv } from '../core/clock.js';

export const BASE = 10 * 3600; // 10:00:00, sama dengan WAKTU_ACUAN di script Python
export const NODES = [
  { id: 'A', name: 'Node A', role: 'Server Pemesanan', rate: 1.0 },
  { id: 'B', name: 'Node B', role: 'Server Pembayaran', rate: 0.4 },
  { id: 'C', name: 'Node C', role: 'Server Database', rate: 1.27 },
];
export const EVENT_NAMES = ['Pesanan dibuat', 'Pembayaran berhasil', 'Status pesanan diperbarui'];

// Jam lokal = base + laju x (T - start). Sama dengan timestamp_lokal() di Python saat belum ada sinkronisasi.
export const localTimestamp = (actual, rate, base = 0, start = 0) => base + rate * (actual - start);

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function simulate({ rates, gap = 3, sync = false, interval = 1, seed = 7 }) {
  const r = rng(seed);
  const times = [5, 5 + gap, 5 + 2 * gap];
  const end = times[2] + 3;
  const nodes = rates.map((rate, i) => ({ i, rate, segs: [{ start: 0, base: 0 }] }));
  const local = (n, T) => {
    let s = n.segs[0];
    for (const x of n.segs) if (x.start <= T) s = x;
    return localTimestamp(T, n.rate, s.base, s.start);
  };

  // Babak 2: tiap node bertukar paket dengan server waktu (waktu nyata) secara berkala.
  const syncs = [];
  if (sync) {
    for (const n of nodes) {
      for (let T = (interval * (n.i + 1)) / 3; T < end; T += interval) {
        const d1 = 0.02 + r() * 0.1;
        const d2 = 0.02 + r() * 0.1;
        const t0 = local(n, T);
        const t1 = T + d1;
        const t2 = t1 + 0.001;
        const t3 = local(n, t2 + d2);
        const offset = ntpOffset(t0, t1, t2, t3);
        const delay = ntpDelay(t0, t1, t2, t3);
        n.segs.push({ start: t2 + d2, base: t3 + offset });
        syncs.push({ node: n.i, T, at: t2 + d2, t0, t1, t2, t3, offset, delay });
      }
    }
    syncs.sort((a, b) => a.at - b.at);
  }

  // Babak 3: A kirim ke B, B terima lalu kirim ke C, C terima (aturan Lamport slide 20).
  const lc = [0, 0, 0];
  const events = [];
  const messages = [];
  const ev = (k, extra) => events.push({ seq: k + 1, node: k, name: EVENT_NAMES[k], T: times[k], ts: local(nodes[k], times[k]), ...extra });

  lc[0] = lamportSend(lc[0]);
  ev(0, { lc: lc[0], calc: `kirim: 0 + 1 = ${lc[0]}` });
  messages.push({ from: 0, to: 1, T0: times[0], T1: times[1], v: lc[0] });

  let before = lc[1];
  lc[1] = lamportRecv(lc[1], lc[0]);
  ev(1, { lc: lc[1], calc: `terima: max(${before}, ${lc[0]}) + 1 = ${lc[1]}` });
  const b2 = lc[1];
  lc[1] = lamportSend(lc[1]);
  messages.push({ from: 1, to: 2, T0: times[1], T1: times[2], v: lc[1], calc: `kirim: ${b2} + 1 = ${lc[1]}` });

  before = lc[2];
  lc[2] = lamportRecv(lc[2], lc[1]);
  ev(2, { lc: lc[2], calc: `terima: max(${before}, ${lc[1]}) + 1 = ${lc[2]}` });

  const samples = [];
  for (let T = 0; T <= end + 1e-9; T += 0.05) samples.push({ T, d: nodes.map((n) => local(n, T) - T) });

  return {
    end, times, events, messages, syncs, samples,
    local: (i, T) => local(nodes[i], T),
    orderTs: [...events].sort((a, b) => a.ts - b.ts).map((e) => e.seq),
    orderLc: [...events].sort((a, b) => a.lc - b.lc).map((e) => e.seq),
  };
}

export function fmt(sec) {
  const ms = Math.round((BASE + sec) * 1000);
  const p = (n, w = 2) => String(Math.floor(n)).padStart(w, '0');
  return `${p(ms / 3600000)}:${p((ms / 60000) % 60)}:${p((ms / 1000) % 60)}.${p(ms % 1000, 3)}`;
}
