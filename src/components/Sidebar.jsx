import { useEffect, useRef, useState } from 'react';
import { Link } from '../lib/router.jsx';
import { isAncestor, tree } from '../lib/notes.js';
import { cx } from '../lib/text.js';

function NavLink({ page, current }) {
  const active = page === current;
  return (
    <Link
      to={page.route}
      aria-current={active ? 'page' : undefined}
      className={cx(
        'block rounded-lg px-2.5 py-1.5 text-[0.92rem] leading-[1.4] no-underline',
        active ? 'bg-accent-soft font-medium text-accent' : 'text-muted hover:bg-surface hover:text-fg',
      )}
    >
      {page.title}
    </Link>
  );
}

function NavDir({ dir, current }) {
  const inside = !!current && (dir.index === current || isAncestor(dir, current));
  const [open, setOpen] = useState(inside);
  // landing inside a folder always opens it
  useEffect(() => {
    if (inside) setOpen(true);
  }, [inside]);

  return (
    <li>
      <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="group">
        <summary className="flex cursor-pointer list-none items-center rounded-lg [&::-webkit-details-marker]:hidden">
          {dir.index ? (
            <span className="flex-1">
              <NavLink page={dir.index} current={current} />
            </span>
          ) : (
            <span className="flex-1 cursor-pointer px-2.5 py-1.5 text-[0.92rem] text-muted hover:text-fg">{dir.title}</span>
          )}
          <svg
            viewBox="0 0 24 24"
            className="size-[1.6rem] flex-none p-[0.4rem] text-muted transition-transform duration-150 group-open:rotate-90"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 5l7 7-7 7" />
          </svg>
        </summary>
        <ul className="mt-[0.1rem] mr-0 mb-[0.3rem] ml-[0.85rem] list-none border-l border-line p-0 pl-2">
          {dir.children.map((n) => (
            <NavNode key={n.rel} node={n} current={current} />
          ))}
        </ul>
      </details>
    </li>
  );
}

function NavNode({ node, current }) {
  if (node.kind === 'page') {
    return (
      <li>
        <NavLink page={node} current={current} />
      </li>
    );
  }
  return <NavDir dir={node} current={current} />;
}

function NavTree({ current }) {
  const blocks = [];
  let run = [];
  const flush = () => {
    if (run.length) {
      blocks.push(
        <ul key={`run-${blocks.length}`} className="m-0 list-none p-0">
          {run.map((n) => (
            <NavNode key={n.rel} node={n} current={current} />
          ))}
        </ul>,
      );
    }
    run = [];
  };

  if (tree.index) run.push(tree.index);
  for (const c of tree.children) {
    if (c.kind === 'page') {
      run.push(c);
      continue;
    }
    flush();
    const titleCls = 'mb-1 block px-2.5 py-1 text-[0.8rem] font-semibold tracking-[0.01em] no-underline';
    blocks.push(
      <div key={c.rel} className="mt-6">
        {c.index ? (
          <Link
            to={c.index.route}
            className={cx(titleCls, c.index === current ? 'text-fg' : 'text-muted hover:text-fg')}
          >
            {c.title}
          </Link>
        ) : (
          <div className={cx(titleCls, 'text-muted')}>{c.title}</div>
        )}
        <ul className="m-0 list-none p-0">
          {c.children.map((n) => (
            <NavNode key={n.rel} node={n} current={current} />
          ))}
        </ul>
      </div>,
    );
  }
  flush();
  return blocks;
}

export default function Sidebar({ current, open, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const a = el?.querySelector('a[aria-current="page"]');
    if (a) el.scrollTop = Math.max(0, a.offsetTop - el.clientHeight / 2);
  }, [current]);

  return (
    <>
      <aside
        id="sidebar"
        ref={ref}
        className={cx(
          'fixed top-14 left-0 z-40 h-[calc(100vh-3.5rem)] w-[min(85vw,20rem)] overflow-y-auto border-r border-line bg-bg pt-5 pr-3 pb-12 pl-4 [scrollbar-width:thin] transition-transform duration-[180ms]',
          open ? 'translate-x-0' : '-translate-x-full',
          'nav:sticky nav:z-auto nav:w-70 nav:flex-none nav:translate-x-0 nav:transition-none print:hidden',
        )}
      >
        <nav aria-label="Notes">
          <NavTree current={current} />
        </nav>
      </aside>
      {open && <div className="fixed inset-x-0 top-14 bottom-0 z-[35] bg-black/50 nav:hidden" onClick={onClose} />}
    </>
  );
}
