import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = path.join(root, 'dist');
const outDir = path.join(root, 'github-pages-site');

const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1];
const rawBase = process.env.GITHUB_PAGES_BASE || (repoName ? `/${repoName}/` : '/Lubertos-basic-package-200-upfront-50-monthly/');
const basePath = `/${rawBase.replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/$/, '/');

const cleanPages = new Map([
  ['', 'index.html'],
  ['index', 'index.html'],
  ['privacy', 'privacy.html'],
  ['terms', 'terms.html'],
  ['404', '404.html']
]);
const fourPageNames = new Set(['index', 'about', 'services', 'contact', 'privacy', 'terms']);

function mapRootPath(pathname) {
  const trimmed = pathname.replace(/^\/+/, '');
  if (!trimmed) return 'index.html';

  if (trimmed === 'four-page' || trimmed.startsWith('four-page/')) {
    const rest = trimmed.slice('four-page'.length).replace(/^\/+/, '');
    if (!rest) return 'four-page/index.html';
    const clean = rest.replace(/\/+$/, '');
    if (fourPageNames.has(clean)) return `four-page/${clean}.html`;
    const htmlMatch = clean.match(/^(index|about|services|contact|privacy|terms)\.html$/);
    if (htmlMatch) return `four-page/${htmlMatch[1]}.html`;
    return `four-page/${rest}`;
  }

  const clean = trimmed.replace(/\/+$/, '');
  if (cleanPages.has(clean)) return cleanPages.get(clean);
  return trimmed;
}

function splitSuffix(value) {
  const index = value.search(/[?#]/);
  return index === -1 ? [value, ''] : [value.slice(0, index), value.slice(index)];
}

function relativeUrl(fromFile, value) {
  if (!value.startsWith('/') || value.startsWith('//')) return value;
  const [pathname, suffix] = splitSuffix(value);
  const target = mapRootPath(pathname);
  const fromDir = path.posix.dirname(fromFile);
  let relative = path.posix.relative(fromDir, target);
  if (!relative || relative === '.') relative = './';
  return `${relative}${suffix}`;
}

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

await fs.rm(outDir, { recursive: true, force: true });
await fs.mkdir(outDir, { recursive: true });
await fs.cp(sourceDir, outDir, {
  recursive: true,
  filter(source) {
    const rel = path.relative(sourceDir, source).split(path.sep).join('/');
    if (!rel) return true;
    if (rel === 'staff' || rel.startsWith('staff/')) return false;
    if (rel === 'robots.txt' || rel === 'sitemap.xml') return false;
    return true;
  }
});

await fs.writeFile(path.join(outDir, '.nojekyll'), '');
await fs.writeFile(path.join(outDir, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
await fs.mkdir(path.join(outDir, 'api', 'orders'), { recursive: true });
await fs.writeFile(
  path.join(outDir, 'api', 'orders', 'config.json'),
  `${JSON.stringify({ captcha: { configured: false } })}\n`
);

const files = await walk(outDir);

for (const file of files) {
  const rel = path.relative(outDir, file).split(path.sep).join('/');

  if (file.endsWith('.html')) {
    let html = await fs.readFile(file, 'utf8');
    html = html.replace(
      /\b(href|src|poster|data-src)="(\/(?!\/)[^"]*)"/g,
      (match, attr, value) => `${attr}="${relativeUrl(rel, value)}"`
    );
    html = html.replace(
      /\b(href|src|poster|data-src)='(\/(?!\/)[^']*)'/g,
      (match, attr, value) => `${attr}='${relativeUrl(rel, value)}'`
    );
    html = html.replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      '<meta name="robots" content="noindex, nofollow" />'
    );
    if (!/<meta\s+name="robots"/i.test(html)) {
      html = html.replace(/<head(\s[^>]*)?>/i, (match) => `${match}\n    <meta name="robots" content="noindex, nofollow" />`);
    }
    if (rel === '404.html') {
      html = html.replace(/<head(\s[^>]*)?>/i, (match) => `${match}\n    <base href="${basePath}" />`);
    }
    await fs.writeFile(file, html);
    continue;
  }

  if (file.endsWith('.css')) {
    let css = await fs.readFile(file, 'utf8');
    css = css.replace(/url\((['"]?)(\/(?!\/)[^)'"\s]+)\1\)/g, (match, quote, value) => {
      const [pathname, suffix] = splitSuffix(value);
      const target = mapRootPath(pathname);
      let relative = path.posix.relative(path.posix.dirname(rel), target);
      if (!relative.startsWith('.')) relative = `./${relative}`;
      return `url(${quote}${relative}${suffix}${quote})`;
    });
    await fs.writeFile(file, css);
    continue;
  }

  if (rel.startsWith('assets/') && file.endsWith('.js')) {
    let js = await fs.readFile(file, 'utf8');
    js = js.replace(/(["'`])\/images\//g, '$1images/');
    js = js.replaceAll('/api/orders/config', 'api/orders/config.json');
    await fs.writeFile(file, js);
  }
}

console.log(`GitHub Pages site ready in ${path.relative(root, outDir)} (base ${basePath}).`);
