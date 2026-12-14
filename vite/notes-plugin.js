// turns ./notes into the virtual:notes module (markdown files + assets)
// anything starting with . or _ and notes with draft: true are skipped, so they never reach the bundle
import fs from 'node:fs';
import path from 'node:path';

const VIRTUAL = 'virtual:notes';
const RESOLVED = '\0' + VIRTUAL;
const NOTES_DIR = 'notes';
const MIME = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
  '.avif': 'image/avif', '.svg': 'image/svg+xml', '.pdf': 'application/pdf',
};

function parseFrontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: src };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const k = line.match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (k) data[k[1].toLowerCase()] = k[2].replace(/^["']|["']$/g, '');
  }
  return { data, body: src.slice(m[0].length) };
}

export default function notesPlugin() {
  let notesAbs = '';
  let base = '/';
  let command = 'serve';

  function collect() {
    const files = [];
    const assets = [];
    const walk = (abs, rel) => {
      for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
        if (e.name.startsWith('.') || e.name.startsWith('_')) continue;
        const childAbs = path.join(abs, e.name);
        const childRel = rel ? `${rel}/${e.name}` : e.name;
        if (e.isDirectory()) {
          walk(childAbs, childRel);
        } else if (/\.md$/i.test(e.name)) {
          const { data, body } = parseFrontmatter(fs.readFileSync(childAbs, 'utf8'));
          if (/^(true|yes)$/i.test(data.draft || '')) continue;
          const updated = fs.statSync(childAbs).mtime.toISOString().slice(0, 10);
          files.push({ rel: childRel, data, body, updated });
        } else {
          assets.push(childRel);
        }
      }
    };
    walk(notesAbs, '');
    return { files, assets };
  }

  return {
    name: 'ptn-notes',

    configResolved(config) {
      notesAbs = path.resolve(config.root, NOTES_DIR);
      base = config.base;
      command = config.command;
    },

    resolveId(id) {
      return id === VIRTUAL ? RESOLVED : null;
    },

    load(id) {
      if (id !== RESOLVED) return null;
      if (!fs.existsSync(notesAbs)) this.error(`notes folder not found: ${notesAbs}`);
      const { files, assets } = collect();
      if (!files.length) this.error(`no markdown files found in ${notesAbs}`);
      if (command === 'build') for (const f of files) this.addWatchFile(path.join(notesAbs, f.rel));

      // assets skip vite's import resolution, it chokes on %, unicode and friends
      const urls = assets.map((a) => {
        if (command === 'serve') return `${base}__notes/${a.split('/').map(encodeURIComponent).join('/')}`;
        const ref = this.emitFile({ type: 'asset', name: path.basename(a), source: fs.readFileSync(path.join(notesAbs, a)) });
        return base + this.getFileName(ref);
      });
      const map = assets.map((a, i) => `${JSON.stringify(a)}: ${JSON.stringify(urls[i])}`).join(', ');
      return `export const files = ${JSON.stringify(files)};\nexport const assets = { ${map} };\n`;
    },

    // dev: reload on note changes and serve images from notes/
    configureServer(server) {
      server.middlewares.use(`${base}__notes`, (req, res, next) => {
        let rel;
        try {
          rel = decodeURIComponent(req.url.split('?')[0]);
        } catch {
          return next();
        }
        const hidden = rel.split('/').some((seg) => seg.startsWith('.') || seg.startsWith('_'));
        const file = path.resolve(notesAbs, '.' + rel);
        if (hidden || !file.startsWith(notesAbs + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
        res.setHeader('Content-Type', MIME[path.extname(file).toLowerCase()] || 'application/octet-stream');
        res.setHeader('Cache-Control', 'no-store');
        fs.createReadStream(file).pipe(res);
      });

      server.watcher.add(notesAbs);
      const onChange = (file) => {
        if (!path.resolve(file).startsWith(notesAbs + path.sep)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', onChange).on('change', onChange).on('unlink', onChange);
    },
  };
}
