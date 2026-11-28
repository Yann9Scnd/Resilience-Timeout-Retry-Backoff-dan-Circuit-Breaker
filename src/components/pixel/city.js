function rng(seed) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

function layer(r, base, minH, maxH, fill, win, blink) {
  let out = '';
  let x = 0;
  while (x < 480) {
    const w = 18 + Math.floor(r() * 22);
    const h = minH + Math.floor(r() * (maxH - minH));
    const y = base - h;
    out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
    for (let wy = y + 4; wy < base - 4; wy += 6) {
      for (let wx = x + 3; wx < x + w - 3; wx += 5) {
        if (r() < 0.45) {
          const b = blink && r() < 0.15;
          out += `<rect class="${b ? 'win-b' : ''}" style="${b ? `animation-delay:${(r() * 4).toFixed(1)}s` : ''}" x="${wx}" y="${wy}" width="2" height="3" fill="${win}"/>`;
        }
      }
    }
    x += w + Math.floor(r() * 4);
  }
  return out;
}

export function buildCity(el) {
  const r = rng(7);
  const far = layer(r, 120, 30, 70, '#2a1660', '#8B4DE8', false);
  const near = layer(r, 135, 25, 60, '#1c0f45', '#FFE66D', true);
  let trees = '';
  for (let x = 6; x < 480; x += 40 + Math.floor(r() * 30)) {
    trees += `<rect x="${x + 3}" y="124" width="2" height="11" fill="#3b2108"/><rect x="${x}" y="116" width="8" height="4" fill="#2f8f5a"/><rect x="${x + 1}" y="112" width="6" height="4" fill="#3fb36f"/>`;
  }
  el.innerHTML = `<svg viewBox="0 0 480 135" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${far}${near}${trees}<rect x="0" y="132" width="480" height="3" fill="#0e0820"/></svg>`;
}

export function buildClouds(el) {
  const shape = '<svg class="cloud" width="150" height="48" viewBox="0 0 30 10"><g fill="#8B4DE8" opacity=".45"><rect x="4" y="5" width="22" height="4"/><rect x="8" y="3" width="10" height="2"/><rect x="12" y="1" width="6" height="2"/><rect x="20" y="4" width="6" height="1"/></g></svg>';
  [[10, 90], [24, 130], [38, 110]].forEach(([top, dur], i) => {
    const t = document.createElement('div');
    t.innerHTML = shape;
    const c = t.firstChild;
    c.style.top = `${top}%`;
    c.style.animationDuration = `${dur}s`;
    c.style.animationDelay = `${-i * 40}s`;
    el.appendChild(c);
  });
}
