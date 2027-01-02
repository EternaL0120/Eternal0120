/**
 * generate-panels.mjs
 * Orchestrates generating all SVG panels into assets/alive/.
 *
 * Flags:
 *   --dynamic-only   Regenerates only city.svg and fish-tank.svg (used by daily GitHub Action)
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildHeroSvg,
  buildAboutSvg,
  buildFeaturedHeaderSvg,
  buildToolsSvg,
  buildProjectCardSvg,
  buildLinkButtonSvg,
  buildSocialStripSvg,
} from './panels-static.mjs';
import { buildCitySvg, buildFishTankSvg } from './panels-dynamic.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const OUT_DIR = resolve(ROOT, 'assets', 'alive');
const PROFILE_PATH = resolve(ROOT, 'profile.json');
const DATA_PATH = resolve(ROOT, 'data', 'github-data.json');

function main() {
  const dynamicOnly = process.argv.includes('--dynamic-only');
  const profile = JSON.parse(readFileSync(PROFILE_PATH, 'utf8'));
  const data = JSON.parse(readFileSync(DATA_PATH, 'utf8'));

  mkdirSync(OUT_DIR, { recursive: true });
  const written = [];

  const save = (filename, content) => {
    const dest = resolve(OUT_DIR, filename);
    writeFileSync(dest, content, 'utf8');
    written.push({ filename, bytes: Buffer.byteLength(content, 'utf8') });
  };

  if (!dynamicOnly) {
    save('hero.svg', buildHeroSvg(profile));
    save('about.svg', buildAboutSvg(profile));
    save('featured-work.svg', buildFeaturedHeaderSvg(profile));
    save('tools.svg', buildToolsSvg(profile));

    const repoByName = new Map((data.repos || []).map((r) => [r.name.toLowerCase(), r]));
    const featured = (profile.featuredRepos || []).slice(0, 6);
    featured.forEach((entry, idx) => {
      const repo = repoByName.get(String(entry.name || '').toLowerCase());
      if (repo) {
        save(`project-${idx + 1}.svg`, buildProjectCardSvg(profile, repo, entry, idx));
      } else {
        console.warn(`[generate-panels] Skipping unknown repo in featuredRepos: ${entry.name}`);
      }
    });

    (profile.links || []).forEach((link, idx) => {
      save(`link-${link.id || idx + 1}.svg`, buildLinkButtonSvg(profile, link, idx));
    });
    save('social-links.svg', buildSocialStripSvg(profile));
  }

  save('city.svg', buildCitySvg(profile, data));
  save('fish-tank.svg', buildFishTankSvg(profile, data));

  console.log(`[generate-panels] Generated ${written.length} SVG(s) in ${OUT_DIR}:`);
  for (const f of written) {
    console.log(`  - ${f.filename} (${(f.bytes / 1024).toFixed(1)} KB)`);
  }
}

main();
