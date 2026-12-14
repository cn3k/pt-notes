// tiny history API router, no react-router (fewer deps, less supply chain worry)
import { useMemo, useSyncExternalStore } from 'react';

const listeners = new Set();
let lastNav = 'push';

const notify = () => listeners.forEach((l) => l());
const subscribe = (cb) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const snapshot = () => location.pathname + location.hash;

window.addEventListener('popstate', () => {
  lastNav = 'pop';
  notify();
});

export function navigate(to, { replace = false } = {}) {
  const url = new URL(to, location.href);
  if (url.origin !== location.origin) {
    location.href = url.href;
    return;
  }
  const next = url.pathname + url.search + url.hash;
  if (next !== location.pathname + location.search + location.hash) {
    history[replace ? 'replaceState' : 'pushState'](null, '', next);
  }
  lastNav = 'push';
  notify();
}

// 'pop' on back/forward so the browser can restore scroll
export const getNavType = () => lastNav;

export function useLocation() {
  const s = useSyncExternalStore(subscribe, snapshot, () => '/');
  return useMemo(() => {
    const i = s.indexOf('#');
    return i < 0 ? { pathname: s, hash: '' } : { pathname: s.slice(0, i), hash: s.slice(i) };
  }, [s]);
}

export function Link({ to, onClick, target, ...props }) {
  return (
    <a
      href={to}
      target={target}
      {...props}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || target === '_blank') return;
        e.preventDefault();
        navigate(to);
      }}
    />
  );
}
