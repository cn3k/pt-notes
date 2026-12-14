import { useMemo, useRef, useState } from 'react';
import { Link, navigate } from '../lib/router.jsx';
import { searchIndex } from '../lib/notes.js';
import { highlightRe, search, tokenize } from '../lib/search.js';
import { cx } from '../lib/text.js';

function Hl({ text, re }) {
  if (!re) return text;
  return text.split(re).map((part, i) =>
    i % 2 ? (
      <mark key={i} className="rounded-[3px] bg-accent/30 text-inherit">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export default function Search({ onClose }) {
  const [query, setQuery] = useState('');
  const [sel, setSel] = useState(0);
  const listRef = useRef(null);

  const tokens = useMemo(() => tokenize(query), [query]);
  const items = useMemo(() => (tokens.length ? search(searchIndex, tokens) : []), [tokens]);
  const re = useMemo(() => (tokens.length ? highlightRe(tokens) : null), [tokens]);

  const move = (next) => {
    setSel(next);
    requestAnimationFrame(() => listRef.current?.querySelector('a[data-sel="true"]')?.scrollIntoView({ block: 'nearest' }));
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      move(Math.min(items.length - 1, sel + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      move(Math.max(0, sel - 1));
    } else if (e.key === 'Enter' && items[sel]) {
      navigate(items[sel].url);
      onClose();
    }
  };

  const empty = !tokens.length ? 'Type to search titles, headings and text.' : !items.length ? 'No matches.' : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-[12vh] pb-4 print:hidden"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search notes"
        className="w-[min(100%,38rem)] overflow-hidden rounded-xl border border-line bg-raised shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
      >
        <input
          autoFocus
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSel(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Search notes..."
          autoComplete="off"
          spellCheck={false}
          aria-label="Search query"
          className="w-full border-0 border-b border-line bg-transparent px-[1.1rem] py-4 text-[1.05rem] text-fg outline-none"
        />
        <ul ref={listRef} role="listbox" className="m-0 max-h-[52vh] list-none overflow-y-auto p-[0.4rem]">
          {empty && <li className="p-[1.2rem] text-center text-[0.9rem] text-muted">{empty}</li>}
          {items.map((it, i) => (
            <li key={it.url + i}>
              <Link
                to={it.url}
                data-sel={i === sel}
                onClick={onClose}
                onMouseMove={() => i !== sel && setSel(i)}
                className={cx('block rounded-lg px-3 py-[0.55rem] text-fg no-underline', i === sel && 'bg-accent-soft')}
              >
                <div className="font-medium">
                  <Hl text={it.title} re={re} />
                </div>
                {it.sub && <div className="text-[0.78rem] text-muted">{it.sub}</div>}
                {it.snip && (
                  <div className="mt-[0.15rem] text-[0.84rem] text-muted">
                    <Hl text={it.snip} re={re} />
                  </div>
                )}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex gap-4 border-t border-line px-4 py-[0.55rem] text-[0.78rem] text-muted">
          <span>Up / Down to move</span>
          <span>Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
