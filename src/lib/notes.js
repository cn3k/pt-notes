// builds the site (tree, routes, prev/next, search index) from virtual:notes, HTML is rendered lazily
import { files, assets } from 'virtual:notes';
import config from '../../site.config.json';
import { createMarkdown, inlineText } from './markdown.js';
import { slug, titleCase } from './text.js';

export { config };

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

const seenWarnings = new Set();
const warn = (msg) => {
  if (seenWarnings.has(msg)) return;
  seenWarnings.add(msg);
  console.warn('[pt-notes]', msg);
};

// "01-core/02-nmap.md" -> "/core/nmap", "01-core/index.md" -> "/core"
function routeFor(rel) {
  const parts = rel.split('/');
  const file = parts.pop();
  const stem = file.replace(/\.md$/i, '');
  const segs = parts.map(slug);
  if (stem.toLowerCase() !== 'index') segs.push(slug(stem));
  return '/' + segs.join('/');
}

function joinRel(fromRel, href) {
  const stack = href.startsWith('/') ? [] : fromRel.split('/').slice(0, -1);
  for (const seg of href.split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') stack.pop();
    else stack.push(seg);
  }
  return stack.join('/');
}

const basename = (p) => p.slice(p.lastIndexOf('/') + 1);

const root = { kind: 'dir', rel: '', parent: null, name: '', title: config.title, index: null, children: [] };
const dirs = new Map([['', root]]);

function ensureDir(rel) {
  if (dirs.has(rel)) return dirs.get(rel);
  const i = rel.lastIndexOf('/');
  const parent = ensureDir(i < 0 ? '' : rel.slice(0, i));
  const dir = { kind: 'dir', rel, parent, name: rel.slice(i + 1), title: '', index: null, children: [] };
  parent.children.push(dir);
  dirs.set(rel, dir);
  return dir;
}

const pages = [];
const sourceMap = new Map();
const assetFiles = new Map();
const byRoute = new Map();

for (const f of files) {
  const i = f.rel.lastIndexOf('/');
  const parent = ensureDir(i < 0 ? '' : f.rel.slice(0, i));
  const file = basename(f.rel);
  const page = {
    kind: 'page', rel: f.rel, file, route: routeFor(f.rel), parent, data: f.data, body: f.body,
    stem: file.replace(/\.md$/i, ''), updated: f.updated,
    title: '', headings: [], text: '', tokens: null, html: null, prev: null, next: null,
  };
  pages.push(page);
  const hit = { href: page.route, nav: true };
  sourceMap.set(f.rel, hit);
  sourceMap.set(f.rel.toLowerCase(), hit);
  if (/^index\.md$/i.test(file)) parent.index = page;
  else parent.children.push(page);
}

for (const [rel, url] of Object.entries(assets)) {
  const hit = { href: url, nav: false };
  sourceMap.set(rel, hit);
  sourceMap.set(rel.toLowerCase(), hit);
  assetFiles.set(rel.toLowerCase(), url);
  assetFiles.set(basename(rel).toLowerCase(), url);
}

const lookup = new Map();

const md = createMarkdown({
  warn,
  resolveAsset: (name) => assetFiles.get(name.toLowerCase()) || assetFiles.get(basename(name).toLowerCase()) || null,
  resolveWikilink: (name) => lookup.get(name.toLowerCase()) || lookup.get(slug(name)) || null,
  resolveLink: (href, page) => {
    const m = href.match(/^([^?#]*)([?#].*)?$/);
    let p = m[1];
    const tail = m[2] || '';
    if (!p) return null;
    try {
      p = decodeURIComponent(p);
    } catch {
      /* keep raw */
    }
    const target = joinRel(page.rel, p);
    const hit = sourceMap.get(target) || sourceMap.get(target.toLowerCase());
    if (!hit) {
      warn(`${page.rel}: broken link or image "${href}"`);
      return null;
    }
    return { href: hit.href + tail, nav: hit.nav };
  },
});

function analyze(page) {
  const tokens = md.parse(page.body, { page });
  const h1 = tokens.findIndex((t) => t.type === 'heading_open' && t.tag === 'h1');
  let h1Text = '';
  if (h1 >= 0) {
    h1Text = inlineText(tokens[h1 + 1]);
    tokens.splice(h1, 3);
  }
  const isIndex = /^index$/i.test(page.stem);
  const fallback = isIndex ? (page.parent.parent ? titleCase(page.parent.name) : 'Home') : titleCase(page.stem);
  page.title = page.data.title || h1Text || fallback;
  page.tokens = tokens;
  const text = [];
  tokens.forEach((t, i) => {
    if (t.type === 'heading_open' && (t.tag === 'h2' || t.tag === 'h3')) {
      page.headings.push({ level: Number(t.tag[1]), id: t.attrGet('id'), text: inlineText(tokens[i + 1]) });
    } else if (t.type === 'inline') text.push(inlineText(t));
    else if (t.type === 'fence' || t.type === 'code_block') text.push(t.content);
  });
  page.text = text.join(' ').replace(/\s+/g, ' ').trim();
}

pages.forEach(analyze);
for (const p of pages) {
  lookup.set(p.title.toLowerCase(), p);
  lookup.set(slug(p.stem), p);
  byRoute.set(p.route, p);
}

// folders take their index title (or folder name) and sort by number prefix
(function finish(dir) {
  if (dir.parent) dir.title = dir.index ? dir.index.title : titleCase(dir.name);
  dir.children.sort((a, b) => collator.compare(a.kind === 'dir' ? a.name : a.file, b.kind === 'dir' ? b.name : b.file));
  dir.children.filter((c) => c.kind === 'dir').forEach(finish);
})(root);

function* walk(dir) {
  if (dir.index) yield dir.index;
  for (const c of dir.children) {
    if (c.kind === 'page') yield c;
    else yield* walk(c);
  }
}

export const tree = root;
export const flat = [...walk(root)];
flat.forEach((p, i) => {
  p.prev = flat[i - 1] || null;
  p.next = flat[i + 1] || null;
});

export const getPage = (route) => byRoute.get(route);

export const isAncestor = (node, page) => {
  for (let p = page?.parent; p; p = p.parent) if (p === node) return true;
  return false;
};

export function crumbsFor(page) {
  const crumbs = [];
  let d = page.parent;
  if (d && page === d.index) d = d.parent;
  while (d && d.parent) {
    crumbs.unshift(d);
    d = d.parent;
  }
  return crumbs;
}

export function renderHtml(page) {
  if (page.html === null) page.html = md.renderer.render(page.tokens, md.options, { page });
  return page.html;
}

export const searchIndex = flat.map((p) => ({
  t: p.title,
  u: p.route,
  s: crumbsFor(p).map((c) => c.title).join(' / '),
  h: p.headings.map((h) => [h.text, h.id]),
  x: p.text.slice(0, 60000),
}));

// dev only: render every page once so broken links show up in the console
if (import.meta.env.DEV) setTimeout(() => flat.forEach(renderHtml), 0);
