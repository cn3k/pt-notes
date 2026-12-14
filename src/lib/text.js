export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const stripPrefix = (s) => s.replace(/^\d+[-_. ]+/, '');
export const asciiFold = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

export const slug = (s) =>
  asciiFold(stripPrefix(s)).toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'x';

export const headingSlug = (s) =>
  asciiFold(s).trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s+/g, '-');

export const titleCase = (s) => {
  const t = stripPrefix(s).replace(/[-_]+/g, ' ').trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export const cx = (...a) => a.filter(Boolean).join(' ');
