import { Link } from '../lib/router.jsx';
import { config } from '../lib/notes.js';

const iconBtn =
  'grid size-9 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent hover:border-line hover:bg-surface';

function Kbd({ children }) {
  return (
    <kbd className="rounded-[5px] border border-b-2 border-line bg-surface px-1.5 py-[0.2rem] font-mono text-[0.72rem] leading-none font-medium text-muted">
      {children}
    </kbd>
  );
}

export default function Topbar({ onToggleNav, onSearch, onToggleTheme }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-bg px-4 print:hidden">
      <button type="button" aria-label="Toggle navigation" aria-controls="sidebar" onClick={onToggleNav} className={`${iconBtn} nav:hidden`}>
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <Link to="/" className="flex min-w-0 items-center gap-[0.7rem] font-semibold text-fg no-underline">
        <span
          aria-hidden="true"
          className="grid size-8 flex-none place-items-center rounded-[7px] bg-accent font-mono text-base leading-none font-bold text-bg"
        >
          {config.title.trim().charAt(0).toUpperCase()}
        </span>
        <span className="truncate">{config.title}</span>
      </Link>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          aria-label="Search"
          onClick={onSearch}
          className="flex h-9 w-9 cursor-pointer items-center justify-center gap-2.5 rounded-[10px] border border-line bg-surface text-muted hover:border-muted nav:w-auto nav:min-w-64 nav:justify-start nav:px-2.5"
        >
          <svg viewBox="0 0 24 24" className="size-4 flex-none" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.5 4.5" />
          </svg>
          <span className="hidden flex-1 text-left nav:inline">Search</span>
          <span className="hidden nav:inline">
            <Kbd>Ctrl K</Kbd>
          </span>
        </button>

        <button type="button" aria-label="Toggle light and dark theme" onClick={onToggleTheme} className={iconBtn}>
          <svg viewBox="0 0 24 24" className="size-[1.15rem]" aria-hidden="true">
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </header>
  );
}
