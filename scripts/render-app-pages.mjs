// Renders the real homepage and not found page (src/App.tsx) to HTML, so the
// text in the page code cannot drift from what visitors see. Used by
// prerender.mjs after `vite build`.
import { writeFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const ROOT = join(import.meta.dirname, '..');

export async function renderAppPages(dist) {
  const bundle = await build({
    stdin: {
      contents: `import { createElement as h } from 'react';
        import { renderToString } from 'react-dom/server';
        import { MemoryRouter } from 'react-router-dom';
        import { HomePage, NotFound } from './src/App';
        const page = (c) => renderToString(h(MemoryRouter, null, h(c)));
        export const home = page(HomePage);
        export const notFound = page(NotFound);`,
      resolveDir: ROOT, loader: 'tsx',
    },
    bundle: true, platform: 'node', format: 'esm', write: false, jsx: 'automatic',
    alias: { '@': join(ROOT, 'src') },
    packages: 'external',
    // The other pages load on demand and are not rendered here.
    external: ['./pages/*'],
    loader: { '.css': 'empty' },
    // App.tsx may read the address when it loads. There is no browser here, so
    // give it the homepage's.
    banner: { js: "globalThis.window ??= { location: { pathname: '/' } };" },
  });
  const file = join(dist, '.app-render.mjs');
  writeFileSync(file, bundle.outputFiles[0].text);
  try {
    const { home, notFound } = await import(pathToFileURL(file).href);
    return { home, notFound };
  } finally {
    delete globalThis.window;
    unlinkSync(file);
  }
}
