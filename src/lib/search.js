const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const tokenize = (q) => q.trim().toLowerCase().split(/\s+/).filter(Boolean);

// one capture group, so split() puts the matches at the odd indexes
export const highlightRe = (tokens) => new RegExp(`(${tokens.map(escRe).join('|')})`, 'ig');

function snippet(text, tokens) {
  const low = text.toLowerCase();
  let at = -1;
  for (const t of tokens) {
    const i = low.indexOf(t);
    if (i >= 0 && (at < 0 || i < at)) at = i;
  }
  if (at < 0) return '';
  const start = Math.max(0, at - 45);
  return (start > 0 ? '\u2026' : '') + text.slice(start, start + 150) + '\u2026';
}

export function search(index, tokens) {
  const found = [];
  for (const d of index) {
    const title = d.t.toLowerCase();
    const body = d.x.toLowerCase();
    const heads = d.h.map((h) => h[0].toLowerCase());
    const hay = `${title} ${heads.join(' ')} ${body}`;
    if (!tokens.every((t) => hay.includes(t))) continue;
    let score = 0;
    for (const t of tokens) {
      if (title.includes(t)) score += 10;
      if (heads.some((h) => h.includes(t))) score += 4;
      if (body.includes(t)) score += 1 + Math.min(5, body.split(t).length - 1) * 0.2;
    }
    found.push({ score, url: d.u, title: d.t, sub: d.s, snip: snippet(d.x, tokens) });
    d.h.forEach(([ht, id], i) => {
      if (tokens.every((t) => heads[i].includes(t))) {
        found.push({ score: score + 3, url: `${d.u}#${id}`, title: ht, sub: [d.s, d.t].filter(Boolean).join(' / '), snip: '' });
      }
    });
  }
  found.sort((a, b) => b.score - a.score);
  return found.slice(0, 30);
}
