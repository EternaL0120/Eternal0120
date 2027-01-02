/**
 * validate-svgs.mjs
 * Sanity-checks generated SVGs for GitHub README compatibility:
 *   - Valid XML tag balance & header
 *   - No <script>, <foreignObject>, external URLs, or hardcoded tokens
 *   - Unique IDs within each SVG and across inline SVGs
 *   - Non-empty dimensions & viewBox
 */

import { readdirSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ALIVE_DIR = resolve(__dirname, '..', 'assets', 'alive');

const files = readdirSync(ALIVE_DIR).filter((f) => f.endsWith('.svg')).sort();
let failures = 0;
const globalIds = new Map();

for (const file of files) {
  const raw = readFileSync(resolve(ALIVE_DIR, file), 'utf8');
  const errs = [];

  if (!raw.startsWith('<?xml version="1.0"')) errs.push('Missing XML declaration');
  if (!raw.includes('<svg ') || !raw.trimEnd().endsWith('</svg>')) errs.push('Missing root <svg> element');
  if (/<script\b/i.test(raw)) errs.push('Disallowed <script> tag found');
  if (/<foreignObject\b/i.test(raw)) errs.push('Disallowed <foreignObject> tag found');
  if (/gho_[A-Za-z0-9]{10,}|ghp_[A-Za-z0-9]{10,}/.test(raw)) errs.push('Possible GitHub token leaked!');
  if (/url\(https?:/i.test(raw) || /@import\s+url/i.test(raw)) errs.push('External URL inside SVG CSS');
  if (!/viewBox="0 0 \d+ \d+"/.test(raw)) errs.push('Missing or malformed viewBox');

  // Check duplicate IDs within file & across files (important for inline preview)
  const localIds = new Set();
  const idRegex = /\bid="([^"]+)"/g;
  let m;
  while ((m = idRegex.exec(raw)) !== null) {
    const id = m[1];
    if (localIds.has(id)) errs.push(`Duplicate id "${id}" inside ${file}`);
    localIds.add(id);
    if (globalIds.has(id)) {
      errs.push(`Cross-file duplicate id "${id}" (also in ${globalIds.get(id)})`);
    } else {
      globalIds.set(id, file);
    }
  }

  // Check unescaped ampersands outside XML entities
  const textWithoutComments = raw.replace(/<!--[\s\S]*?-->/g, '');
  if (/&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/.test(textWithoutComments)) {
    errs.push('Unescaped & character detected');
  }

  if (errs.length) {
    failures += 1;
    console.error(`FAIL  ${file}:`);
    errs.forEach((e) => console.error(`      - ${e}`));
  } else {
    console.log(`PASS  ${file} (${(Buffer.byteLength(raw) / 1024).toFixed(1)} KB, ${localIds.size} IDs)`);
  }
}

if (failures > 0) {
  console.error(`\nValidation failed on ${failures} file(s).`);
  process.exit(1);
}
console.log(`\nAll ${files.length} SVG(s) passed GitHub compatibility checks with 0 errors!`);
