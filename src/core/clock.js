export const ntpDelay = (t0, t1, t2, t3) => (t3 - t0) - (t2 - t1);
export const ntpOffset = (t0, t1, t2, t3) => ((t1 - t0) + (t2 - t3)) / 2;

export const driftPerDay = (ppm) => ppm * 1e-6 * 86400;

export const lamportLocal = (c) => c + 1;
export const lamportSend = (c) => c + 1;
export const lamportRecv = (local, msg) => Math.max(local, msg) + 1;

export function pad(n, w = 2) {
  return String(Math.floor(Math.abs(n))).padStart(w, '0');
}

export function hms(sec) {
  const s = ((sec % 86400) + 86400) % 86400;
  return `${pad(s / 3600)}:${pad((s % 3600) / 60)}:${pad(s % 60)}`;
}
