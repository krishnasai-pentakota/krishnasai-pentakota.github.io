// Renders the Mermaid flow charts in diagrams/*.mmd to static SVG and places them
// inside apps/aditya-traders/index.html, so visitors never download Mermaid itself.
// Usage: node docs/aditya-traders/render-diagrams.mjs /path/to/mermaid.min.js
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const here = dirname(fileURLToPath(import.meta.url));
const site = join(here, '../../apps/aditya-traders');
const mermaidPath = process.argv[2];
if (!mermaidPath) { console.error('Pass the path to mermaid.min.js'); process.exit(1); }

const theme = {
  startOnLoad: false, securityLevel: 'strict', theme: 'base', look: 'classic', htmlLabels: false,
  flowchart: { htmlLabels: false, curve: 'basis', nodeSpacing: 34, rankSpacing: 44, padding: 14 },
  themeVariables: {
    fontFamily: 'Inter, system-ui, sans-serif', fontSize: '15px',
    primaryColor: '#fff8ec', primaryBorderColor: '#b85c14', primaryTextColor: '#2a1d12',
    lineColor: '#8a5a2b', secondaryColor: '#e9f2ec', tertiaryColor: '#fff',
    edgeLabelBackground: '#f6efe3',
  },
};

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<html><body></body></html>');
await page.addScriptTag({ path: mermaidPath });
await page.evaluate((cfg) => window.mermaid.initialize(cfg), theme);

let html = readFileSync(join(site, 'index.html'), 'utf8');
for (const file of readdirSync(join(here, 'diagrams')).filter((f) => f.endsWith('.mmd'))) {
  const name = basename(file, '.mmd');
  const src = readFileSync(join(here, 'diagrams', file), 'utf8');
  let svg = await page.evaluate(async ([id, code]) => (await window.mermaid.render(id, code)).svg, ['dg-' + name, src]);
  svg = svg.replace(/<svg /, '<svg focusable="false" ')
    .replace(/-?\d+\.\d{2,}/g, (n) => String(Math.round(parseFloat(n) * 10) / 10));
  writeFileSync(join(site, 'assets/diagrams', name + '.svg'), svg);
  const re = new RegExp(`(<!--diagram:${name}-->)[\\s\\S]*?(<!--/diagram-->)`);
  if (re.test(html)) html = html.replace(re, `$1${svg}$2`);
  console.log('rendered', name, svg.length, 'bytes');
}
writeFileSync(join(site, 'index.html'), html);
await browser.close();
