// markdown-it setup, page and asset lookups are handed in by notes.js
import MarkdownIt from 'markdown-it';
import anchor from 'markdown-it-anchor';
import hljs from 'highlight.js/lib/common';
import { esc, headingSlug } from './text.js';

const highlight = (code, lang) => {
  const l = (lang || '').toLowerCase();
  if (l && hljs.getLanguage(l)) {
    try {
      return hljs.highlight(code, { language: l, ignoreIllegals: true }).value;
    } catch {
      /* fall through */
    }
  }
  return esc(code);
};

const CALLOUT_TITLES = {
  note: 'Note', info: 'Info', tip: 'Tip', important: 'Important', warning: 'Warning',
  caution: 'Caution', danger: 'Danger', finding: 'Finding', todo: 'To do', example: 'Example',
  quote: 'Quote', bug: 'Bug', success: 'Success', question: 'Question',
};
const CALLOUT_KIND = {
  note: 'note', info: 'note', todo: 'note', example: 'note', quote: 'note', question: 'note',
  tip: 'tip', success: 'tip', important: 'important', warning: 'warning', caution: 'warning',
  danger: 'danger', bug: 'danger', finding: 'finding',
};

const isExternal = (href) => /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//');

export const inlineText = (tok) =>
  (tok?.children || [])
    .filter((c) => c.type === 'text' || c.type === 'code_inline')
    .map((c) => c.content)
    .join('');

export function createMarkdown({ resolveLink, resolveWikilink, resolveAsset, warn }) {
  const md = new MarkdownIt({ html: true, linkify: true, typographer: false });
  md.use(anchor, { slugify: headingSlug, tabIndex: false });

  // code blocks, console ones get prompt handling
  md.renderer.rules.fence = (tokens, idx) => {
    const t = tokens[idx];
    const info = t.info.trim();
    const lang = info.split(/\s+/)[0].toLowerCase();
    const title = (info.match(/title="([^"]*)"/) || [])[1];
    const code = t.content.replace(/\n$/, '');
    const isConsole = ['console', 'shell-session', 'terminal'].includes(lang);
    let inner;
    if (isConsole) {
      inner = code
        .split('\n')
        .map((l) => {
          const m = l.match(/^\$ (.*)$/);
          return m
            ? `<span class="prompt">$ </span><span class="cmd">${highlight(m[1], 'bash')}</span>`
            : `<span class="out">${esc(l)}</span>`;
        })
        .join('\n');
    } else {
      inner = highlight(code, lang);
    }
    const label = isConsole ? 'console' : lang || 'text';
    return (
      `<div class="code"><div class="code-head"><span class="code-lang">${esc(label)}</span>` +
      (title ? `<span class="code-title">${esc(title)}</span>` : '') +
      `<button class="copy" type="button" aria-label="Copy code">Copy</button></div>` +
      `<pre${isConsole ? ' class="console"' : ''}><code class="hljs">${inner}</code></pre></div>\n`
    );
  };

  md.renderer.rules.table_open = () => '<div class="table-wrap"><table>\n';
  md.renderer.rules.table_close = () => '</table></div>\n';

  md.renderer.rules.heading_close = (tokens, idx) => {
    let id = '';
    for (let j = idx - 1; j >= 0; j--) {
      if (tokens[j].type === 'heading_open' && tokens[j].level === tokens[idx].level) {
        id = tokens[j].attrGet('id') || '';
        break;
      }
    }
    const a = id ? `<a class="anchor" href="#${esc(id)}" aria-label="Link to this section">#</a>` : '';
    return `${a}</${tokens[idx].tag}>\n`;
  };

  // local links navigate client side, external ones get hardened
  const defaultLinkOpen = md.renderer.rules.link_open || ((t, i, o, e, s) => s.renderToken(t, i, o));
  md.renderer.rules.link_open = (tokens, idx, opts, env, self) => {
    const t = tokens[idx];
    const href = t.attrGet('href') || '';
    if (isExternal(href)) {
      if (!href.startsWith('mailto:')) {
        t.attrSet('target', '_blank');
        t.attrSet('rel', 'noopener noreferrer');
        t.attrJoin('class', 'external');
      }
    } else if (href && !href.startsWith('#')) {
      const hit = resolveLink(href, env.page);
      if (hit) {
        t.attrSet('href', hit.href);
        if (hit.nav) t.attrSet('data-nav', '');
      }
    }
    return defaultLinkOpen(tokens, idx, opts, env, self);
  };

  const defaultImage = md.renderer.rules.image;
  md.renderer.rules.image = (tokens, idx, opts, env, self) => {
    const t = tokens[idx];
    const src = t.attrGet('src') || '';
    if (src && !isExternal(src)) {
      const hit = resolveLink(src, env.page);
      if (hit) t.attrSet('src', hit.href);
    }
    t.attrSet('loading', 'lazy');
    return defaultImage(tokens, idx, opts, env, self);
  };

  // obsidian style [[wikilinks]] and ![[image.png]]
  md.inline.ruler.before('link', 'wikilink', (state, silent) => {
    const src = state.src;
    const pos = state.pos;
    let start = pos;
    let embed = false;
    if (src.charCodeAt(pos) === 0x21) {
      embed = true;
      start = pos + 1;
    }
    if (src.slice(start, start + 2) !== '[[') return false;
    const end = src.indexOf(']]', start + 2);
    if (end < 0) return false;
    const inner = src.slice(start + 2, end);
    if (!inner || inner.includes('\n')) return false;
    if (!silent) {
      const t = state.push('wikilink', '', 0);
      t.content = inner;
      t.meta = { embed };
    }
    state.pos = end + 2;
    return true;
  });
  md.renderer.rules.wikilink = (tokens, idx, opts, env) => {
    const { content, meta } = tokens[idx];
    const [target, alias] = content.split('|');
    const [nameRaw, hashRaw] = target.split('#');
    const name = nameRaw.trim();
    const hash = hashRaw ? '#' + headingSlug(hashRaw) : '';
    if (meta.embed) {
      const url = resolveAsset(name);
      if (url) return `<img src="${esc(url)}" alt="${esc(alias || name)}" loading="lazy">`;
    }
    if (!name) return `<a href="${esc(hash || '#')}">${esc(alias || hashRaw || '')}</a>`;
    const hit = resolveWikilink(name);
    if (!hit) {
      warn(`${env.page.rel}: unresolved wikilink [[${content}]]`);
      return `<span class="broken-link" title="Unresolved link">${esc(alias || name)}</span>`;
    }
    return `<a href="${esc(hit.route + hash)}" data-nav>${esc(alias || name)}</a>`;
  };

  // callouts: > [!NOTE] optional title
  md.core.ruler.after('inline', 'callouts', (state) => {
    const tk = state.tokens;
    for (let i = 0; i < tk.length - 2; i++) {
      if (tk[i].type !== 'blockquote_open' || tk[i + 1].type !== 'paragraph_open' || tk[i + 2].type !== 'inline') continue;
      const inl = tk[i + 2];
      const first = inl.children && inl.children[0];
      if (!first || first.type !== 'text') continue;
      const m = first.content.match(/^\[!(\w+)\][+-]?[ \t]*(.*)$/);
      if (!m) continue;
      const type = m[1].toLowerCase();
      tk[i].meta = { callout: CALLOUT_KIND[type] || 'note', title: m[2].trim() || CALLOUT_TITLES[type] || m[1] };
      for (let j = i + 1; j < tk.length; j++) {
        if (tk[j].type === 'blockquote_close' && tk[j].level === tk[i].level) {
          tk[j].meta = { callout: true };
          break;
        }
      }
      inl.children.splice(0, inl.children[1] && inl.children[1].type === 'softbreak' ? 2 : 1);
      if (inl.children.length === 0) tk.splice(i + 1, 3);
    }
  });
  md.renderer.rules.blockquote_open = (tokens, idx) => {
    const t = tokens[idx];
    return t.meta && t.meta.callout
      ? `<div class="callout callout-${t.meta.callout}" role="note"><div class="callout-title">${esc(t.meta.title)}</div><div class="callout-body">\n`
      : '<blockquote>\n';
  };
  md.renderer.rules.blockquote_close = (tokens, idx) =>
    tokens[idx].meta && tokens[idx].meta.callout ? '</div></div>\n' : '</blockquote>\n';

  // task lists: - [ ] / - [x]
  md.core.ruler.after('inline', 'tasks', (state) => {
    const tk = state.tokens;
    const stack = [];
    for (let i = 0; i < tk.length; i++) {
      const t = tk[i];
      if (t.type === 'bullet_list_open' || t.type === 'ordered_list_open') {
        stack.push({ idx: i, tasks: 0 });
      } else if (t.type === 'bullet_list_close' || t.type === 'ordered_list_close') {
        const s = stack.pop();
        if (s && s.tasks > 0) tk[s.idx].attrJoin('class', 'task-list');
      } else if (t.type === 'list_item_open' && tk[i + 1]?.type === 'paragraph_open' && tk[i + 2]?.type === 'inline') {
        const inl = tk[i + 2];
        const c = inl.children[0];
        const m = c && c.type === 'text' && c.content.match(/^\[([ xX])\]\s+/);
        if (m) {
          c.content = c.content.slice(m[0].length);
          const cb = new state.Token('html_inline', '', 0);
          cb.content = `<input type="checkbox" class="task"${m[1] !== ' ' ? ' checked' : ''}> `;
          inl.children.unshift(cb);
          t.attrJoin('class', 'task');
          stack[stack.length - 1].tasks++;
        }
      }
    }
  });

  return md;
}
