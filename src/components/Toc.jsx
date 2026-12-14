import { useEffect, useState } from 'react';
import { cx } from '../lib/text.js';

export default function Toc({ headings }) {
  const [active, setActive] = useState(headings[0]?.id);

  // scrollspy: last heading that passed the top bar
  useEffect(() => {
    const heads = headings.map((h) => ({ id: h.id, el: document.getElementById(h.id) })).filter((h) => h.el);
    let ticking = false;
    const spy = () => {
      ticking = false;
      let current = heads[0];
      for (const h of heads) if (h.el.getBoundingClientRect().top <= 110) current = h;
      setActive(current?.id);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(spy);
      }
    };
    addEventListener('scroll', onScroll, { passive: true });
    spy();
    return () => removeEventListener('scroll', onScroll);
  }, [headings]);

  if (!headings.length) return null;

  return (
    <nav
      aria-label="On this page"
      className="sticky top-[5.5rem] hidden max-h-[calc(100vh-7.5rem)] w-54 flex-none self-start overflow-y-auto text-[0.86rem] [scrollbar-width:thin] toc:block print:hidden"
    >
      <div className="mb-2 font-semibold text-fg">On this page</div>
      <ul className="m-0 list-none border-l border-line p-0">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className={cx(
                '-ml-px block border-l-2 py-1 pr-0 leading-[1.4] no-underline',
                h.level === 3 ? 'pl-[1.7rem]' : 'pl-[0.85rem]',
                active === h.id ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-fg',
              )}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
