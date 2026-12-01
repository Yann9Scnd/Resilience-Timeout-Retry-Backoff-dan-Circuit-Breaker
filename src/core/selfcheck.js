import assert from 'node:assert/strict';
import { ntpDelay, ntpOffset, driftPerDay, lamportLocal, lamportSend, lamportRecv, hms } from './clock.js';
import { parse } from './markdown.js';
import { readFileSync } from 'node:fs';

// Nilai dari kode slide 11: hitung_ntp(100, 112, 113, 120)
assert.equal(ntpDelay(100, 112, 113, 120), 19);
assert.equal(ntpOffset(100, 112, 113, 120), 2.5);
assert.ok(Math.abs(driftPerDay(50) - 4.32) < 1e-9);
assert.equal(lamportLocal(0), 1);
assert.equal(lamportSend(1), 2);
assert.equal(lamportRecv(0, 2), 3);
assert.equal(lamportRecv(5, 2), 6);
// Slide 28: Node1 kirim LC=1 → Node2 terima 2 → Node3 terima 3 → Node1 terima 4
assert.equal(lamportRecv(0, 1), 2);
assert.equal(lamportRecv(0, 2), 3);
assert.equal(lamportRecv(1, 3), 4);
assert.equal(hms(3661), '01:01:01');
assert.equal(Date.parse('2026-11-26T13:15:42.819Z'), 1795698942819);

const md = readFileSync(new URL('../data/presentation.md', import.meta.url), 'utf8');
const slides = parse(md);
assert.equal(slides.length, 33);
const all = JSON.stringify(slides);
const must = [
  'Aini nur azizah', 'Last-Write-Wins', 'θ = C_A(t) - C_B(t)', 'ρ = dC/dt - 1', 'delay = (t3 - t0) - (t2 - t1).',
  'offset = ((t1 - t0) + (t2 - t3)) / 2', 'hitung_ntp(100, 112, 113, 120)', '1795698942819', 'class LamportClock:',
  'AND versi = 4;', 'Jika a → b, maka C(a) < C(b)', 'Ikan Hiu Makan Selasih', 'Terimakasih', 'Google Spanner TrueTime',
  '12:00:05.100', 'Kirim (LC=1) → Terima (LC=4)', 'BISA, RAPAT MULAI JAM 2 YA.', 'durasi:.4f',
];
for (const s of must) assert.ok(all.includes(JSON.stringify(s).slice(1, -1)), `hilang: ${s}`);
assert.equal((md.match(/Gabungan waktu fisik NTP dan counter logis kausal\./g) || []).length, 2);
for (const s of slides) assert.ok(s.title, `slide ${s.n} tanpa judul`);
// Demo: angka harus sama dengan demo_clock_drift.py (menu 1).
const { simulate, fmt } = await import('../demo/sim.js');
const r1 = simulate({ rates: [1, 0.4, 1.27] });
assert.deepEqual(r1.events.map((e) => fmt(e.ts)), ['10:00:05.000', '10:00:03.200', '10:00:13.970']);
assert.deepEqual(r1.orderTs, [2, 1, 3]);
assert.deepEqual(r1.orderLc, [1, 2, 3]);
assert.deepEqual(r1.events.map((e) => e.lc), [1, 2, 4]);
const r2 = simulate({ rates: [1, 0.4, 1.27], sync: true, interval: 1 });
for (const e of r2.events) assert.ok(Math.abs(e.ts - e.T) < 0.8, `sync error terlalu besar: ${e.ts - e.T}`);
assert.deepEqual(r2.orderTs, [1, 2, 3]);
const r3 = simulate({ rates: [1, 0.4, 1.27], sync: true, interval: 2, gap: 0.2 });
assert.deepEqual(r3.orderLc, [1, 2, 3]);
console.log('selfcheck ok: 33 slide + demo');
