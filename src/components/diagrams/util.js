import gsap from 'gsap';
import { motion } from '../../animations/motion.js';

export const dur = (d) => (motion.reduced ? 0 : d);
export const C = { p: '#5421A8', s: '#8B4DE8', l: '#D9CBFF', w: '#F5EEFF', pink: '#FF83D0', cyan: '#55E8F5', y: '#FFE66D', g: '#7DFFB0', r: '#FF5C7A', m: '#b9a8e6', bg: '#17102d', bg2: '#1f1340' };

// Kerangka diagram: SVG 800x600 + tombol. Semua loop/tween dibersihkan saat leave().
export function base(root, inner, controls = '') {
  root.innerHTML = `<svg viewBox="0 0 800 600" role="img">${inner}</svg>${controls ? `<div class="dctl">${controls}</div>` : ''}`;
  const svg = root.firstChild;
  svg.querySelectorAll('[data-k]').forEach((e) => { e.style.opacity = 0; });
  const q = (s) => svg.querySelector(s);
  const qa = (s) => [...svg.querySelectorAll(s)];
  const stops = [];
  const tls = [];
  const loop = (fn) => {
    let last = performance.now();
    const f = () => {
      const t = performance.now();
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      if (!motion.paused) fn(motion.reduced ? 0 : dt);
    };
    gsap.ticker.add(f);
    stops.push(() => gsap.ticker.remove(f));
  };
  const tl = (o) => { const t = gsap.timeline(o); tls.push(t); return t; };
  const btn = (name, fn) => { const b = root.querySelector(`[data-b=${name}]`); if (b) b.onclick = fn; return b; };
  const text = (sel, v) => { const e = q(sel); if (e) e.textContent = v; };
  const groups = (n, attr = 'k') => qa(`[data-${attr}]`).forEach((e) => {
    const ks = e.dataset[attr].split(',').map(Number);
    gsap.to(e, { opacity: ks.some((k) => k <= n && (attr !== 'only' || k === n)) ? 1 : 0, duration: dur(0.35), overwrite: 'auto' });
  });
  const only = (n) => groups(n, 'only');
  const dispose = () => { stops.forEach((s) => s()); tls.forEach((t) => t.kill()); gsap.killTweensOf(svg.querySelectorAll('*')); };
  return { svg, q, qa, loop, tl, btn, text, groups, only, dispose, root };
}

export const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 22}" text-anchor="${o.a || 'middle'}" class="${o.cls || ''}" fill="${o.fill || C.w}"${o.id ? ` id="${o.id}"` : ''}${o.w ? ` font-weight="${o.w}"` : ''}>${s}</text>`;
export const R = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.fill || C.bg2}" stroke="${o.stroke || C.s}" stroke-width="${o.sw ?? 4}"${o.id ? ` id="${o.id}"` : ''}/>`;
export const L = (x1, y1, x2, y2, o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.c || C.s}" stroke-width="${o.w || 4}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.id ? ` id="${o.id}"` : ''}${o.arrow ? ' marker-end="url(#ah)"' : ''}/>`;
export const defs = (c = C.w) => `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker></defs>`;
export const G = (k, inner, attr = 'k') => `<g data-${attr}="${k}">${inner}</g>`;

export function server(x, y, label, id = '', c = C.s) {
  return `<g${id ? ` id="${id}"` : ''} transform="translate(${x} ${y})">
<rect x="-55" y="-46" width="110" height="92" fill="${C.bg2}" stroke="${c}" stroke-width="5"/>
<rect x="-40" y="-32" width="80" height="12" fill="${c}"/><rect x="-40" y="-10" width="80" height="12" fill="${c}" opacity=".6"/>
<rect x="-40" y="12" width="18" height="12" fill="${C.y}"/>
${T(0, 74, label, { size: 20, cls: 'px2' })}</g>`;
}

export function db(x, y, label, id = '', c = C.cyan) {
  return `<g${id ? ` id="${id}"` : ''} transform="translate(${x} ${y})">
<rect x="-60" y="-50" width="120" height="100" fill="${C.bg2}" stroke="${c}" stroke-width="5"/>
<rect x="-60" y="-50" width="120" height="20" fill="${c}" opacity=".5"/><line x1="-60" y1="-5" x2="60" y2="-5" stroke="${c}" stroke-width="3"/><line x1="-60" y1="22" x2="60" y2="22" stroke="${c}" stroke-width="3"/>
${T(0, 76, label, { size: 20, cls: 'px2', fill: c })}</g>`;
}

// Jam analog pixel. Jarum detik dirotasi lewat setHand().
export function clockFace(cx, cy, r, color, id, label = '') {
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = i * Math.PI / 6;
    return L(cx + Math.sin(a) * (r - 20), cy - Math.cos(a) * (r - 20), cx + Math.sin(a) * (r - 6), cy - Math.cos(a) * (r - 6), { c: C.w, w: i % 3 ? 3 : 6 });
  }).join('');
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.bg}" stroke="${color}" stroke-width="8"/>${ticks}
<line id="${id}" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r + 26}" stroke="${color}" stroke-width="7"/><rect x="${cx - 8}" y="${cy - 8}" width="16" height="16" fill="${color}"/>${label ? T(cx, cy + r + 34, label, { size: 18, cls: 'px2', fill: color }) : ''}`;
}
export const setHand = (el, deg, cx, cy) => el.setAttribute('transform', `rotate(${deg} ${cx} ${cy})`);

export const fmtMs = (ms) => {
  const d = new Date(Math.round(ms));
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}:${String(d.getUTCSeconds()).padStart(2, '0')}.${String(d.getUTCMilliseconds()).padStart(3, '0')}`;
};
