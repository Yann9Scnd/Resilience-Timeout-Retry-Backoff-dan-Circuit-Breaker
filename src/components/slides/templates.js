import { icon, avatar } from '../pixel/icons.js';
import { createDiagram } from '../diagrams/index.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fm = (s) => esc(s).replace(/_([A-Za-z0-9]+)/g, '<sub>$1</sub>');
const pad2 = (n) => String(n).padStart(2, '0');

export const stepsOf = (s) => s.steps;

function block(b) {
  switch (b.t) {
    case 'p': return `<p class="tx">${esc(b.text)}</p>`;
    case 'big': return `<div class="big">${esc(b.text)}</div>`;
    case 'tag': return `<div class="tg">${esc(b.text)}</div>`;
    case 'list': return `<ul class="ls">${b.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    case 'formula': return `<div class="fm">${fm(b.text)}</div>`;
    case 'code': return `<pre class="code" data-lang="${esc(b.lang)}"><code>${esc(b.text.join('\n'))}</code></pre>`;
    case 'item': return `<div class="it" data-s="${b.s}"><h4>${esc(b.title)}</h4>${b.desc ? `<p>${esc(b.desc)}</p>` : ''}${b.children.map(block).join('')}</div>`;
    case 'table': return `<table class="tbl"><thead><tr>${b.head.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr data-s="${r.s}">${r.cells.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    case 'chat': return `<div class="msg"><b>${esc(b.parts[0])}</b> <i>${esc(b.parts[1])}</i><span>${esc(b.parts[2])}</span></div>`;
    default: return '';
  }
}

const header = (s) => `<header class="hd"><div class="kick"><b>${pad2(s.n)}</b>${esc(s.kicker)}</div><h2>${esc(s.title)}</h2></header>`;
const viz = (s) => (s.viz ? `<aside class="viz"><b>PENJELASAN VISUAL</b>${esc(s.viz)}</aside>` : '');
const diaCol = (s) => `<div class="dcol"><div class="dia" data-morph="dia"><div class="dia-in"></div></div>${viz(s)}</div>`;
const frame = (s, inner) => `<div class="pbg" data-morph="panel"></div><div class="sl-in">${header(s)}<div class="bd">${inner}</div></div>`;

const body = {
  hero: (s) => `<div class="pbg" data-morph="panel" style="left:150px;right:150px;top:150px;bottom:150px"></div>
<div class="hero">${s.blocks.map((b) => (b.t === 'h' ? `<h1>${esc(b.text)}</h1>` : b.t === 'tag' ? `<div class="badge">${esc(b.text)}</div>` : b.t === 'sub' ? `<div class="sub">${esc(b.text)}</div>` : `<p class="hint">${esc(b.text)}</p>`)).join('')}
${s.start ? '<button class="pbtn" data-act="start">START PRESENTATION</button>' : ''}</div>`,
  members: (s) => frame(s, `<div class="mem">${s.blocks[0].items.map((nm, i) => `<div class="card">${avatar(i)}<div class="nm">${esc(nm)}</div><div class="no">#${pad2(i + 1)}</div></div>`).join('')}</div>`),
  cards: (s) => frame(s, `<div class="cdwrap"><div class="col fitc">${s.blocks.filter((b) => b.t !== 'card').map(block).join('')}</div>
<div class="cds">${s.blocks.filter((b) => b.t === 'card').map((b, i) => `<div class="cd">${icon(b.parts[2])}<i>0${i + 1}</i><h4>${esc(b.parts[0])}</h4><p>${esc(b.parts[1])}</p></div>`).join('')}</div></div>`),
  concept: (s) => frame(s, `<div class="split" style="grid-template-columns:${s.w || 640}px 1fr"><div class="col fitc">${s.blocks.map(block).join('')}</div>${diaCol(s)}</div>`),
  wide: (s) => frame(s, `<div class="wide"><div class="col fitc">${s.blocks.map(block).join('')}</div>${diaCol(s)}</div>`),
};

// Perkecil font kolom teks sampai tidak overflow. Konten tidak pernah dipotong.
export function fitText(el) {
  el.querySelectorAll('.fitc').forEach((c) => {
    let fs = 26;
    c.style.fontSize = `${fs}px`;
    while (fs > 14 && (c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1)) c.style.fontSize = `${--fs}px`;
  });
}

export function buildSlide(data, { thumb = false } = {}) {
  const el = document.createElement('section');
  el.className = `slide l-${data.layout}`;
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
