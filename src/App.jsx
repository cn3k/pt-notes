import { useEffect, useMemo, useState } from 'react';
import { useLocation } from './lib/router.jsx';
import { config, getPage, tree } from './lib/notes.js';
import { useThemeToggle } from './hooks/useTheme.js';
import Topbar from './components/Topbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import Doc from './components/Doc.jsx';
import NotFound from './components/NotFound.jsx';
import Search from './components/Search.jsx';

function normalize(pathname) {
  let p = pathname;
  try {
    p = decodeURIComponent(p);
  } catch {
    /* keep raw */
  }
  return p.length > 1 ? p.replace(/\/+$/, '') : p;
}

export default function App() {
  const { pathname } = useLocation();
  const page = useMemo(() => getPage(normalize(pathname)), [pathname]);
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const toggleTheme = useThemeToggle();

  useEffect(() => setNavOpen(false), [pathname]);

  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      } else if (e.key === '/' && !typing) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setNavOpen(false);
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <a
        href="#content"
        className="absolute top-2 -left-[999px] z-[100] rounded-md bg-accent px-3 py-1.5 text-white focus:left-2"
      >
        Skip to content
      </a>
      <Topbar onToggleNav={() => setNavOpen((o) => !o)} onSearch={() => setSearchOpen(true)} onToggleTheme={toggleTheme} />
      <div className="flex min-h-screen pt-14 print:pt-0">
        <Sidebar current={page} open={navOpen} onClose={() => setNavOpen(false)} />
        <main id="content" className="flex min-w-0 flex-1 justify-center gap-12 px-[1.1rem] pt-6 pb-16 nav:px-8 nav:pt-10 nav:pb-20">
          {page ? <Doc page={page} /> : <NotFound />}
        </main>
      </div>
      {searchOpen && <Search onClose={() => setSearchOpen(false)} />}
    </>
  );
}
