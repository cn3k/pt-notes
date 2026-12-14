import { useEffect, useRef, useState } from 'react';
import { copyText } from '../lib/clipboard.js';

export default function CopyButton({ text, label = 'Copy' }) {
  const [state, setState] = useState(label);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function onClick() {
    const ok = await copyText(text);
    setState(ok ? 'Copied' : 'Failed');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState(label), 1500);
  }

  return (
    <button type="button" className="copy" onClick={onClick}>
      {state}
    </button>
  );
}
