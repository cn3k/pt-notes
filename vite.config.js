import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import notes from './vite/notes-plugin.js';
import csp from './vite/csp-plugin.js';

export default defineConfig({
  plugins: [react(), tailwindcss(), notes(), csp()],
  build: {
    // the search index is bundled, so the JS is a bit chunky on purpose
    chunkSizeWarningLimit: 1000,
  },
  server: {
    // pt-notes.test needs a line in /etc/hosts, localhost and 127.0.0.1 just work
    host: 'localhost',
    port: 4000,
    allowedHosts: ['pt-notes.test'],
  },
  preview: {
    host: 'localhost',
    port: 4000,
    allowedHosts: ['pt-notes.test'],
  },
});
