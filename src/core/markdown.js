// Format: "## layout[:diagram] | judul", lalu baris blok. Baris menjorok (2 spasi) menjadi anak item sebelumnya.
const SEP = / ::(?: |$)/;

export function parse(src) {
  return src.split(/^## /m).filter((s) => s.trim()).map((block, i) => {
    const [head, ...lines] = block.split(/\r?\n/);
    const [spec, ...t] = head.split('|');
    const [layout, diagram = ''] = spec.trim().split(':');
    const s = { n: i + 1, layout, diagram, title: t.join('|').trim(), kicker: '', w: 0, start: false, blocks: [], notes: '', viz: '', steps: 0 };
    let item = null;
    let code = null;
    for (const raw of lines) {
      if (code) {
        if (raw.trim().startsWith('```')) { s.blocks.push(code); code = null; } else code.text.push(raw);
        continue;
      }
      const l = raw.trim();
      if (!l) continue;
      if (l.startsWith('```')) { code = { t: 'code', lang: l.slice(3).trim(), text: [] }; item = null; continue; }
      const child = /^\s{2,}/.test(raw) && item;
      if (!child) item = null;
      const target = child ? item.children : s.blocks;
      let m;
      if ((m = l.match(/^(kicker|w|start|note):\s*(.*)$/))) {
        if (m[1] === 'note') s.viz = m[2];
        else if (m[1] === 'w') s.w = +m[2];
        else if (m[1] === 'start') s.start = true;
        else s.kicker = m[2];
      } else if ((m = l.match(/^(p|big|tag|h|sub|card|chat):\s?(.*)$/))) {
        target.push({ t: m[1], text: m[2], parts: m[2].split(SEP).map((x) => x.trim()) });
      } else if (l.startsWith('- ')) {
        const [a, ...b] = l.slice(2).split(SEP);
        item = { t: 'item', title: a.trim(), desc: b.join(' :: ').trim(), children: [], s: ++s.steps };
        s.blocks.push(item);
      } else if (l.startsWith('* ')) {
        const last = target[target.length - 1];
        if (last?.t === 'list') last.items.push(l.slice(2));
        else target.push({ t: 'list', items: [l.slice(2)] });
      } else if (l.startsWith('$ ')) target.push({ t: 'formula', text: l.slice(2) });
      else if (l.startsWith('> ')) s.notes += (s.notes ? ' ' : '') + l.slice(2);
      else if (l.startsWith('|')) {
        if (/^\|[-\s|]+$/.test(l)) continue;
        const cells = l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        const last = s.blocks[s.blocks.length - 1];
        if (last?.t === 'table') last.rows.push({ cells, s: ++s.steps });
        else s.blocks.push({ t: 'table', head: cells, rows: [] });
      }
    }
    return s;
  });
}
