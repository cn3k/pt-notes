import { Link } from '../lib/router.jsx';

export default function NotFound() {
  return (
    <article className="w-[min(100%,46rem)] min-w-0">
      <h1 className="mb-3 text-[1.85rem] leading-[1.2] font-semibold tracking-[-0.02em] nav:text-[2.3rem]">Page not found</h1>
      <p className="text-muted">
        There is no note at this address. Try the search (<kbd className="font-mono text-[0.8rem]">Ctrl K</kbd>) or go back to the{' '}
        <Link to="/" className="text-link underline underline-offset-[0.18em]">
          start page
        </Link>
        .
      </p>
    </article>
  );
}
