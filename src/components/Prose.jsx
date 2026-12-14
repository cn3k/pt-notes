// renders the markdown HTML and wires up copy buttons, note links and checklists
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { navigate } from '../lib/router.jsx';
import { copyText } from '../lib/clipboard.js';
import { store } from '../lib/storage.js';

const hash = (s) => {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
};

function flash(btn, text, back) {
  btn.textContent = text;
  clearTimeout(btn._t);
  btn._t = setTimeout(() => {
    btn.textContent = back;
  }, 1500);
}

function TaskProgress({ list, refresh }) {
  const boxes = [...list.querySelectorAll('input.task')];
  const done = boxes.filter((b) => b.checked).length;
  const pct = boxes.length ? (done / boxes.length) * 100 : 0;

  const reset = () => {
    boxes.forEach((b) => {
      b.checked = b.defaultChecked;
      store.del(b.closest('li').dataset.key);
    });
    refresh();
  };

  return (
    <div className="mt-[1.2rem] mb-[0.4rem] flex items-center gap-3 text-[0.82rem] text-muted">
      <span>
        {done} of {boxes.length} done
      </span>
      <div className="h-1.5 max-w-56 flex-1 overflow-hidden rounded border border-line bg-surface">
        <div className="h-full bg-accent transition-[width] duration-200" style={{ width: `${pct}%` }} />
      </div>
      <button type="button" onClick={reset} className="cursor-pointer text-[0.8rem] underline hover:text-fg">
        Reset
      </button>
    </div>
  );
}

export default function Prose({ html, route }) {
  const ref = useRef(null);
  const [slots, setSlots] = useState([]);
  const [, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

  useEffect(() => {
    const root = ref.current;

    const seen = {};
    for (const li of root.querySelectorAll('li.task')) {
      const box = li.querySelector('input.task');
      const clone = li.cloneNode(true);
      clone.querySelectorAll('ul, ol').forEach((e) => e.remove());
      const h = hash(clone.textContent.trim());
      seen[h] = (seen[h] || 0) + 1;
      li.dataset.key = `ptn:${route}:${h}:${seen[h]}`;
      const saved = store.get(li.dataset.key);
      if (saved !== null) box.checked = saved === '1';
    }

    const found = [...root.querySelectorAll('ul.task-list, ol.task-list')]
      .filter((l) => !l.parentElement.closest('.task-list'))
      .map((list) => {
        const el = document.createElement('div');
        list.before(el);
        return { el, list };
      });
    setSlots(found);

    const onChange = (e) => {
      const t = e.target;
      if (!t.matches?.('input.task')) return;
      store.set(t.closest('li').dataset.key, t.checked ? '1' : '0');
      setTick((n) => n + 1);
    };

    const onClick = (e) => {
      const copy = e.target.closest('button.copy');
      if (copy) {
        const pre = copy.closest('.code').querySelector('pre');
        let text = pre.textContent;
        if (pre.classList.contains('console')) {
          // copy commands only, never prompts or output
          const cmds = [...pre.querySelectorAll('.cmd')].map((c) => c.textContent);
          if (cmds.length) text = cmds.join('\n');
        }
        copyText(text).then((ok) => flash(copy, ok ? 'Copied' : 'Failed', 'Copy'));
        return;
      }
      const a = e.target.closest('a[data-nav]');
      if (a && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        navigate(a.getAttribute('href'));
      }
    };

    root.addEventListener('change', onChange);
    root.addEventListener('click', onClick);
    return () => {
      root.removeEventListener('change', onChange);
      root.removeEventListener('click', onClick);
      found.forEach(({ el }) => el.remove());
      setSlots([]);
    };
  }, [html, route]);

  return (
    <>
      <div ref={ref} className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      {slots.map(({ el, list }, i) => createPortal(<TaskProgress list={list} refresh={refresh} />, el, i))}
    </>
  );
}
