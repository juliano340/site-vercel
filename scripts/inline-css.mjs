// Pós-build: embute o CSS global direto no HTML de cada página estática.
// O Next (Pages Router) sempre emite um <link rel="stylesheet"> que bloqueia
// a renderização; inline remove essa ida à rede do caminho crítico.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const distDir = process.env.NEXT_DIST_DIR || '.next';
const pagesDir = path.join(distDir, 'server', 'pages');

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
    } else if (entry.name.endsWith('.html')) {
      files.push(full);
    }
  }
  return files;
}

const tagRe = /<link\b[^>]*>/g;
const hrefOf = (tag) => tag.match(/\bhref="([^"]+)"/)?.[1] || '';
const relOf = (tag) => tag.match(/\brel="([^"]+)"/)?.[1] || '';
const asOf = (tag) => tag.match(/\bas="([^"]+)"/)?.[1] || '';

const pages = await walk(pagesDir);
let pagesTouched = 0;
let stylesInlined = 0;

for (const page of pages) {
  let html = await readFile(page, 'utf8');

  const cssHrefs = new Set();
  for (const tag of html.match(tagRe) || []) {
    const href = hrefOf(tag);
    if (relOf(tag) === 'stylesheet' && href.startsWith('/_next/') && href.endsWith('.css')) {
      cssHrefs.add(href);
    }
  }
  if (!cssHrefs.size) continue;

  const cssByHref = new Map();
  for (const href of cssHrefs) {
    const file = path.join(distDir, href.replace(/^\/_next\//, ''));
    const css = await readFile(file, 'utf8').catch(() => null);
    if (css) cssByHref.set(href, css);
  }

  let touched = false;
  html = html.replace(tagRe, (tag) => {
    const href = hrefOf(tag);
    const rel = relOf(tag);
    const as = asOf(tag);

    if (rel === 'stylesheet' && cssByHref.has(href)) {
      touched = true;
      stylesInlined += 1;
      return `<style data-inlined-css>${cssByHref.get(href)}</style>`;
    }
    if (rel === 'preload' && as === 'style' && cssByHref.has(href)) {
      touched = true;
      return '';
    }
    return tag;
  });

  if (touched) {
    await writeFile(page, html);
    pagesTouched += 1;
  }
}

console.log(`[inline-css] ${stylesInlined} folha(s) embutida(s) em ${pagesTouched} de ${pages.length} HTML(s)`);
