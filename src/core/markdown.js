export function parse(src) {
  return src.split(/^## /m).filter((s) => s.trim()).map((block, i) => {
    const [head, ...lines] = block.split(/\r?\n/);
    const [spec, ...t] = head.split('|');
    const [layout, diagram = ''] = spec.trim().split(':');
    const s = { n: i + 1, layout, diagram, title: t.join('|').trim(), kicker: '', lead: '', status: '', items: [], formulas: [], notes: '', rows: [] };
    for (const raw of lines) {
      const l = raw.trim();
      if (!l) continue;
      let m;
      if ((m = l.match(/^(kicker|lead|status):\s*(.*)$/))) s[m[1]] = m[2];
      else if (l.startsWith('- ')) {
        const [a, ...b] = l.slice(2).split(' :: ');
        s.items.push({ title: a.trim(), desc: b.join(' :: ').trim() });
      } else if (l.startsWith('$ ')) s.formulas.push(l.slice(2));
      else if (l.startsWith('> ')) s.notes += (s.notes ? ' ' : '') + l.slice(2);
      else if (l.startsWith('|')) s.rows.push(l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
    }
    return s;
  });
}
