import gsap from 'gsap';
import { motion } from '../../animations/motion.js';

export const dur = (d) => (motion.reduced ? 0 : d);

export function base(root, vb, inner, controls = '') {
  root.innerHTML = `<svg viewBox="${vb}" role="img">${inner}</svg>${controls ? `<div class="dctl">${controls}</div>` : ''}`;
  const svg = root.firstChild;
  svg.querySelectorAll('[data-k]').forEach((e) => { e.style.opacity = 0; });
  const q = (s) => svg.querySelector(s);
  const qa = (s) => [...svg.querySelectorAll(s)];
  const stops = [];
  const loop = (fn) => {
    let last = performance.now();
    const f = () => { const t = performance.now(); const dt = Math.min(0.1, (t - last) / 1000); last = t; fn(dt); };
    gsap.ticker.add(f);
    const stop = () => gsap.ticker.remove(f);
    stops.push(stop);
    return stop;
  };
  const every = (sec, fn) => {
    const id = setInterval(fn, sec * 1000);
    stops.push(() => clearInterval(id));
    return () => clearInterval(id);
  };
  const on = (sel, fn) => root.querySelectorAll(sel).forEach((b) => b.addEventListener('click', fn));
  const groups = (n) => qa('[data-k]').forEach((e) => gsap.to(e, { opacity: +e.dataset.k <= n ? 1 : 0, duration: dur(0.35), overwrite: 'auto' }));
  const dispose = () => { stops.forEach((s) => s()); gsap.killTweensOf(svg.querySelectorAll('*')); };
  return { svg, q, qa, loop, every, on, groups, dispose, root };
}

export const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 22}" text-anchor="${o.a || 'middle'}" class="${o.cls || ''}" fill="${o.fill || '#F5EEFF'}"${o.id ? ` id="${o.id}"` : ''}${o.w ? ` font-weight="${o.w}"` : ''}>${s}</text>`;
export const R = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.fill || '#1f1340'}" stroke="${o.stroke || '#8B4DE8'}" stroke-width="${o.sw ?? 4}"${o.id ? ` id="${o.id}"` : ''}/>`;
export const L = (x1, y1, x2, y2, o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.c || '#8B4DE8'}" stroke-width="${o.w || 4}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.id ? ` id="${o.id}"` : ''}${o.k ? ` data-k="${o.k}"` : ''}/>`;

export function server(x, y, label, id = '', c = '#8B4DE8') {
  return `<g${id ? ` id="${id}"` : ''} transform="translate(${x} ${y})">
<rect x="-55" y="-46" width="110" height="92" fill="#1f1340" stroke="${c}" stroke-width="5"/>
<rect x="-40" y="-32" width="80" height="12" fill="${c}"/><rect x="-40" y="-10" width="80" height="12" fill="${c}" opacity=".6"/>
<rect x="-40" y="12" width="18" height="12" fill="#FFE66D"/>
${T(0, 74, label, { size: 20, cls: 'px2' })}</g>`;
}
