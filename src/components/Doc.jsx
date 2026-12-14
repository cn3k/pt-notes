import { useEffect } from 'react';
import { Link, getNavType, useLocation } from '../lib/router.jsx';
import { crumbsFor, renderHtml } from '../lib/notes.js';
import CopyButton from './CopyButton.jsx';
import Prose from './Prose.jsx';
import Toc from './Toc.jsx';

function Pager({ page }) {
  const card =
    'flex flex-col gap-[0.1rem] rounded-[10px] border border-line px-[1.1rem] py-[0.85rem] text-fg no-underline hover:border-accent';
  return (
    <nav aria-label="Previous and next page" className="grid gap-4 nav:grid-cols-2 print:hidden">
      {page.prev && (
        <Link to={page.prev.route} className={`${card} nav:col-start-1`}>
          <small className="text-[0.78rem] text-muted">Previous</small>
          <span className="font-medium">{page.prev.title}</span>
        </Link>
      )}
      {page.next && (
        <Link to={page.next.route} className={`${card} nav:col-start-2 nav:text-right`}>
          <small className="text-[0.78rem] text-muted">Next</small>
          <span className="font-medium">{page.next.title}</span>
        </Link>
      )}
    </nav>
  );
}

export default function Doc({ page }) {
  const { hash } = useLocation();
  const html = renderHtml(page);
  const crumbs = crumbsFor(page);

  // jump to the heading, or back to the top
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    if (getNavType() === 'push') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [page, hash]);

  return (
    <>
      <article className="w-[min(100%,46rem)] min-w-0">
        <div className="mb-3 flex min-h-8 items-center justify-between gap-4">
          <nav aria-label="Breadcrumb" className="flex flex-wrap gap-x-1.5 gap-y-0.5 text-[0.85rem] text-muted">
            {crumbs.map((c, i) => (
              <span key={c.rel} className="flex gap-1.5">
                {c.index ? (
                  <Link to={c.index.route} className="text-muted no-underline hover:text-fg">
                    {c.title}
                  </Link>
                ) : (
                  <span>{c.title}</span>
                )}
                {i < crumbs.length - 1 && <span className="text-line">/</span>}
              </span>
            ))}
          </nav>
          <span className="print:hidden">
            <CopyButton text={page.body} label="Copy page" />
          </span>
        </div>

        <h1 className="mb-3 text-[1.85rem] leading-[1.2] font-semibold tracking-[-0.02em] nav:text-[2.3rem]">{page.title}</h1>
        {page.data.description && <p className="mb-6 text-[1.12rem] text-muted">{page.data.description}</p>}

        <Prose html={html} route={page.route} />

        <footer className="mt-16">
          <div className="mb-4 text-[0.82rem] text-muted">Last updated {page.updated}</div>
          <Pager page={page} />
        </footer>
      </article>
      <Toc key={page.route} headings={page.headings} />
    </>
  );
}
