const MAPS = {
  clock: ['..####..', '.#....#.', '#..#...#', '#..#...#', '#..###.#', '#......#', '.#....#.', '..####..'],
  sync: ['..####o.', '.#....oo', '#.....o.', '........', '........', '.o.....#', 'oo....#.', '.o####..'],
  order: ['##......', '##......', '..##....', '..##....', '....##..', '....##..', '......##', '......##'],
  shield: ['########', '#oooooo#', '#oooooo#', '#oooooo#', '.#oooo#.', '..#oo#..', '...##...', '........'],
};

export function icon(name, main = '#FFE66D', alt = '#55E8F5') {
  const rects = [];
  MAPS[name].forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== '.') rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${c === '#' ? main : alt}"/>`);
  }));
  return `<svg viewBox="0 0 8 8" aria-hidden="true">${rects.join('')}</svg>`;
}

const PERSON = ['..####..', '.######.', '.#.##.#.', '.######.', '..####..', '.######.', '########', '#.####.#'];
const COLORS = ['#FF83D0', '#55E8F5', '#FFE66D', '#8B4DE8', '#7DFFB0', '#FFA45C', '#D9CBFF'];

export function avatar(i) {
  const c = COLORS[i % COLORS.length];
  const rects = [];
  PERSON.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '#') rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${y > 4 ? c : '#F5EEFF'}"/>`);
  }));
  return `<svg viewBox="0 0 8 8" aria-hidden="true">${rects.join('')}</svg>`;
}
