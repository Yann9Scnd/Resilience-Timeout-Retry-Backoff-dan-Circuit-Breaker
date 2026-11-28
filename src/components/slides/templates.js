import { icon, avatar } from '../pixel/icons.js';
import { createDiagram } from '../diagrams/index.js';

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const fm = (s) => esc(s).replace(/_([A-Za-z0-9]+)/g, '<sub>$1</sub>');
const pad2 = (n) => String(n).padStart(2, '0');

export function stepsOf(s) {
  if (s.layout === 'concept') return s.items.length + (s.formulas.length ? 1 : 0);
  if (s.layout === 'compare' && !s.status) return Math.max(0, s.rows.length - 1);
  return 0;
}

const header = (s) => `<div class="pbg" data-morph="panel"></div>
<header class="hd"><div class="kick"><b>${pad2(s.n)}</b>${esc(s.kicker)}</div><h2>${esc(s.title)}</h2></header>`;

const dia = (s) => (s.diagram ? `<div class="dia" data-morph="dia"><div class="dia-in"></div></div>` : '');

const items = (s) => s.items.map((it, i) => `<div class="it" data-s="${i + 1}"><h4>${esc(it.title)}</h4>${it.desc ? `<p>${esc(it.desc)}</p>` : ''}</div>`).join('');
const formulas = (s) => (s.formulas.length ? `<div class="fm" data-s="${s.items.length + 1}">${s.formulas.map((f) => `<div>${fm(f)}</div>`).join('')}</div>` : '');

function table(s) {
  const [head, ...rows] = s.rows;
  const all = !stepsOf(s);
  return `<table class="tbl"><tr>${head.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>${rows.map((r, i) => `<tr data-s="${i + 1}"${all ? ' class="on"' : ''}>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
}

const body = {
  opening: (s) => `<div class="open"><div class="pbg" data-morph="panel" style="left:150px;right:150px;top:260px;bottom:180px"></div>
<div class="hero"><div class="badge">${esc(s.kicker.toUpperCase())}</div><h1>${esc(s.title)}</h1><div class="sub">${esc(s.lead)}</div>
<button class="pbtn" data-act="start">START PRESENTATION</button><div class="hint">Gunakan tombol panah atau Spasi</div></div></div>`,
  members: (s) => `${header(s)}<div class="bd"><div class="mem">${s.items.map((it, i) => `<div class="card">${avatar(i)}<div class="nm">${esc(it.title)}</div><div class="no">#${pad2(i + 1)}</div></div>`).join('')}</div></div>`,
  cards: (s) => `${header(s)}<div class="bd"><div class="cds">${s.items.map((it, i) => `<div class="cd">${icon(it.desc)}<i>0${i + 1}</i><h4>${esc(it.title)}</h4></div>`).join('')}</div></div>`,
  concept: (s) => `${header(s)}<div class="bd"><div class="split"><div class="col">${s.lead ? `<p class="lead">${esc(s.lead)}</p>` : ''}${items(s)}${formulas(s)}</div>${dia(s)}</div></div>`,
  compare: (s) => `${header(s)}<div class="bd"><div class="cmp${s.diagram ? '' : ' solo'}"><div class="col">${s.status ? `<p class="lead">${esc(s.status)}</p>` : ''}${table(s)}</div>${dia(s)}</div></div>`,
  placeholder: (s) => `${header(s)}<div class="bd"><div class="ph"><div class="tag">MENUNGGU KONFIRMASI MATERI</div><p>${esc(s.status)}</p></div></div>`,
};

export function buildSlide(data, { thumb = false } = {}) {
  const el = document.createElement('section');
  el.className = 'slide';
  el.setAttribute('aria-label', `Slide ${data.n}: ${data.title}`);
  el.innerHTML = body[data.layout](data);
  return {
    el,
    mount() {
      const root = el.querySelector('.dia-in');
      return root && !thumb ? createDiagram(data.diagram, root) : null;
    },
  };
}
