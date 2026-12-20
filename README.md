# Luberto’s Bakery & Deli

GitHub Pages preview: https://peteroudolph.github.io/Lubertos-basic-package-200-upfront-50-monthly/

The GitHub Pages copy is a static preview. Online ordering, the staff page, and the SEO editor need the Cloudflare Worker.

## Static GitHub Pages build

```bash
npm ci
npm run build
node scripts/build-github-pages.mjs
```

The script writes the static site to `docs/`. GitHub Pages serves the site from the `main` branch, `docs` folder.