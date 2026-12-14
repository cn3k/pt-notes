# pt-notes

pt-notes is a tiny self-hosted site for pentest notes, built with react, tailwind and vite. write markdown, get a searchable gitbook-style site. zero telemetry, zero cdns: fonts, search and syntax highlighting are all bundled locally.

## Preview
![preview](preview/preview.png)

> [!NOTE]
> the project is still light on notes right now. the site itself is ready to use, and i'm working on the notes every day, so expect more to show up over time.

## Installation

```bash
git clone https://github.com/cn3k/pt-notes.git
cd pt-notes
npm ci --ignore-scripts
```

## Usage

```bash
npm run dev       # http://localhost:4000,
npm run build     # prod build to ./dist
npm run preview   # serve ./dist
```

## Writing notes

drop markdown files into `notes/` (point obsidian at that folder if you like) and delete my starter notes whenever you want.

- top level folder = group heading in the sidebar
- nested folder = expandable page, `index.md` inside it is the landing page
- number prefixes (`01-`, `02-`) set the order and are removed from titles and urls
- files and folders starting with `_` or `.` are ignored (drafts, private stuff, `.obsidian`)
- `draft: true` in the frontmatter hides a single note
- title = frontmatter `title`, else the first `# heading`, else the file name
- `description:` in the frontmatter shows up as the lead paragraph
- images next to your notes just work (`![[image.png]]` or `![](image.png)`)

| Feature | Syntax |
| --- | --- |
| Callouts | `> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!DANGER]`, `[!FINDING]` (+ optional custom title) |
| Checklists | `- [ ] item` (clickable, remembered per browser, progress bar + reset) |
| Console blocks | ` ```console ` with lines starting `$ ` (copy button copies commands only) |
| Code titles | ` ```bash title="Capabilities" ` |
| Wikilinks | `[[Page title]]`, `[[Page title\|alias]]`, `[[Page title#Heading]]` |
| Search | `Ctrl+K` or `/` |
| Copy page | copies the raw markdown of the page |

broken links and unresolved wikilinks show up as `[pt-notes]` warnings in the browser console.

`site.config.json` holds the site title, description and the csp toggle.

## Privacy

- production builds ship a strict content security policy (no external anything), `no-referrer` and `noindex`. the csp is build only, because vite's dev server needs inline scripts and a websocket
- the dev and preview servers bind to localhost only
- vite's dev server also serves the project folder itself, so `notes/_private/...` is reachable on localhost in dev. it never ends up in `dist/`
- ignored and draft notes are never read into the bundle, and `.gitignore` keeps them out of git as well
- checklist progress and the theme live in your browser's localStorage and never leave it
- findings can contain client data: don't put `dist/` anywhere public, or keep it behind a vpn or auth

## License
[MIT](LICENSE)
