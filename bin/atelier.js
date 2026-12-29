#!/usr/bin/env node
// Atelier CLI — generate a SillyTavern theme + HUD regex from a work JSON.
// Usage: npx atelier-beautifier <work.json> [--out dir]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyze } from '../src/design.js';
import { render } from '../src/render.js';
import { toSillyTavernTheme, toSillyTavernRegex } from '../src/export-st.js';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
if (!file) {
  console.error('Atelier — work → SillyTavern theme + HUD regex\n\nUsage://n  npx atelier-beautifier <work.json> [--out ./atelier-out] [--key <name>]\n\nwork.json: a single work or a {key: work} collection (use --key <name>)\nFields: title, genre, world, gameplay, tone, protagonist{name,title}, opening{place,time,lines[]}\nGenres: xianxia · wuxia · fantasy · horror · historical · sci-fi · cyberpunk · mystery · romance · modern');
  process.exit(1);
}
const outIdx = args.indexOf('--out');
const outDir = resolve(outIdx > -1 ? args[outIdx + 1] : './atelier-out');
let work = JSON.parse(readFileSync(file, 'utf8'));
// Accept either a single work or a {key: work} collection (pick with --key)
const keyIdx = args.indexOf('--key');
if (work && typeof work === 'object' && !work.title && !work.genre) {
  const keys = Object.keys(work);
  if (!keys.length) { console.error('Empty work JSON.'); process.exit(1); }
  const k = keyIdx > -1 ? args[keyIdx + 1] : keys[0];
  if (!work[k]) { console.error(`--key ${k} not found. Available: ${keys.join(', ')}`); process.exit(1); }
  work = work[k];
  console.error(`(using "${k}" from collection)`);
}
const spec = analyze(work);
mkdirSync(outDir, { recursive: true });
writeFileSync(resolve(outDir, `atelier-${spec.genre}.theme.json`), toSillyTavernTheme(spec));
writeFileSync(resolve(outDir, `atelier-${spec.genre}.hud.json`), toSillyTavernRegex(spec));
writeFileSync(resolve(outDir, 'preview.html'), render(spec));
console.log(`✓ ${spec.title} → 「${spec.themeName}」 (${spec.genreLabel} / ${spec.layout})`);
console.log(`  theme  → ${outDir}/atelier-${spec.genre}.theme.json   (User Settings → UI Theme → Import)`);
console.log(`  HUD    → ${outDir}/atelier-${spec.genre}.hud.json     (Extensions → Regex → Import)`);
console.log(`  marker → [状态|${spec.stats.map((s) => s.label + ':…').join('|')}]`);
console.log(`  preview→ ${outDir}/preview.html`);
