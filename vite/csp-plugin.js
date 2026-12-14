// strict CSP meta tag for production builds only, HMR needs inline scripts in dev
// flip it with "csp" in site.config.json
import fs from 'node:fs';

const POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

export default function csp() {
  return {
    name: 'ptn-csp',
    apply: 'build',
    transformIndexHtml() {
      const cfg = JSON.parse(fs.readFileSync(new URL('../site.config.json', import.meta.url), 'utf8'));
      if (!cfg.csp) return;
      return [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: POLICY },
          injectTo: 'head-prepend',
        },
      ];
    },
  };
}
