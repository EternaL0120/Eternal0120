/**
 * build-preview.mjs
 * Builds preview/index.html — a faithful local GitHub profile page preview
 * with Dark/Light mode toggle, <img> vs Inline SVG render toggle, and working links.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const ALIVE_DIR = resolve(ROOT, 'assets', 'alive');
const PROFILE_PATH = resolve(ROOT, 'profile.json');
const DATA_PATH = resolve(ROOT, 'data', 'github-data.json');
const PREVIEW_PATH = resolve(ROOT, 'preview', 'index.html');

function escHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function readSvg(name) {
  const p = resolve(ALIVE_DIR, name);
  return existsSync(p) ? readFileSync(p, 'utf8') : '';
}

function buildHtml(profile, data) {
  const s = data.stats;
  const links = profile.links || [];
  const repoByName = new Map((data.repos || []).map((r) => [r.name.toLowerCase(), r]));
  const featured = (profile.featuredRepos || [])
    .map((entry, idx) => ({
      idx: idx + 1,
      repo: repoByName.get(String(entry.name || '').toLowerCase()),
      file: `project-${idx + 1}.svg`,
    }))
    .filter((x) => x.repo && existsSync(resolve(ALIVE_DIR, x.file)));

  const inlineMap = {
    'hero.svg': readSvg('hero.svg'),
    'about.svg': readSvg('about.svg'),
    'featured-work.svg': readSvg('featured-work.svg'),
    'city.svg': readSvg('city.svg'),
    'fish-tank.svg': readSvg('fish-tank.svg'),
    'tools.svg': readSvg('tools.svg'),
    ...Object.fromEntries(featured.map((f) => [f.file, readSvg(f.file)])),
    ...Object.fromEntries(
      links.map((l) => [`link-${l.id}.svg`, readSvg(`link-${l.id}.svg`)])
    ),
  };

  // Encode SVGs safely as JSON for inline toggle without breaking script tags
  const inlineJson = JSON.stringify(inlineMap).replace(/<\//g, '<\\/');

  const fetchedDate = new Date(data.fetchedAt).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  });

  const socialButtonsHtml = links
    .map(
      (l) => `
      <a class="social-link-wrap" href="${escHtml(l.url)}" target="_blank" rel="noopener noreferrer" title="${escHtml(l.platform)}">
        <div class="svg-slot" data-svg="link-${escHtml(l.id)}.svg">
          <img src="../assets/alive/link-${escHtml(l.id)}.svg" alt="${escHtml(l.platform)} — ${escHtml(l.label)}" loading="eager"/>
        </div>
      </a>`
    )
    .join('');

  const projectCardsHtml = featured
    .map(
      (f) => `
      <a class="project-link-wrap" href="${escHtml(f.repo.url)}" target="_blank" rel="noopener noreferrer" title="Open ${escHtml(profile.username)}/${escHtml(f.repo.name)}">
        <div class="svg-slot" data-svg="${escHtml(f.file)}">
          <img src="../assets/alive/${escHtml(f.file)}" alt="${escHtml(profile.username)}/${escHtml(f.repo.name)}" loading="eager"/>
        </div>
      </a>`
    )
    .join('');

  const pinnedReposSidebar = (data.repos || [])
    .map(
      (r) => `
      <a class="pinned-mini" href="${escHtml(r.url)}" target="_blank" rel="noopener noreferrer">
        <div class="pinned-mini-name">${escHtml(r.name)}</div>
        <div class="pinned-mini-meta">${r.isEmpty ? 'Empty repo' : 'Profile repo'} · ★ ${r.stars}</div>
      </a>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${escHtml(profile.username)} (${escHtml(profile.displayName)}) — GitHub Profile Alive Preview</title>
  <style>
    :root {
      --bg: #0d1117;
      --bg-header: #010409;
      --surface: #0d1117;
      --surface-subtle: #161b22;
      --border: #30363d;
      --text: #e6edf3;
      --text-muted: #8b949e;
      --accent: #c8ff3c;
      --accent-bg: rgba(200, 255, 60, 0.14);
      --pill-bg: #1f2937;
      --banner-bg: #0f1629;
      --banner-border: rgba(200, 255, 60, 0.35);
    }
    html[data-theme="light"] {
      --bg: #ffffff;
      --bg-header: #f6f8fa;
      --surface: #ffffff;
      --surface-subtle: #f6f8fa;
      --border: #d0d7de;
      --text: #1f2328;
      --text-muted: #656d76;
      --accent: #4d7c0f;
      --accent-bg: rgba(132, 204, 22, 0.16);
      --pill-bg: #eaeef2;
      --banner-bg: #f7fee7;
      --banner-border: rgba(101, 163, 13, 0.4);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
      transition: background 0.2s ease, color 0.2s ease;
    }
    .topbar {
      background: var(--bg-header);
      border-bottom: 1px solid var(--border);
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      position: sticky;
      top: 0;
      z-index: 30;
    }
    .topbar-left {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }
    .gh-mark {
      width: 28px;
      height: 28px;
      fill: var(--text);
      flex-shrink: 0;
    }
    .crumb {
      font-size: 14px;
      font-weight: 600;
      white-space: nowrap;
    }
    .crumb span {
      color: var(--text-muted);
      font-weight: 400;
    }
    .controls {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .btn {
      appearance: none;
      border: 1px solid var(--border);
      background: var(--surface-subtle);
      color: var(--text);
      padding: 6px 12px;
      border-radius: 8px;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: border-color 0.15s, background 0.15s;
    }
    .btn:hover { border-color: var(--accent); }
    .btn.active {
      border-color: var(--accent);
      background: var(--accent-bg);
      color: var(--accent);
    }
    .notice-bar {
      max-width: 1240px;
      margin: 16px auto 0;
      padding: 0 24px;
    }
    .notice-inner {
      background: var(--banner-bg);
      border: 1px solid var(--banner-border);
      border-radius: 10px;
      padding: 10px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      font-size: 12.5px;
    }
    .notice-badge {
      display: inline-block;
      background: rgba(34, 211, 238, 0.18);
      color: var(--accent);
      font-weight: 700;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      padding: 2px 8px;
      border-radius: 999px;
      margin-right: 8px;
      font-size: 11px;
    }
    .layout {
      max-width: 1240px;
      margin: 22px auto 64px;
      padding: 0 24px;
      display: grid;
      grid-template-columns: 280px minmax(0, 1fr);
      gap: 28px;
      align-items: start;
    }
    .sidebar {
      position: sticky;
      top: 76px;
    }
    .avatar-wrap {
      width: 100%;
      aspect-ratio: 1;
      max-width: 240px;
      border-radius: 50%;
      border: 1px solid var(--border);
      overflow: hidden;
      background: var(--surface-subtle);
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 64px;
    }
    .avatar-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .profile-name {
      font-size: 24px;
      font-weight: 700;
      line-height: 1.25;
      margin: 0;
    }
    .profile-login {
      font-size: 18px;
      color: var(--text-muted);
      font-weight: 300;
      margin: 2px 0 14px;
    }
    .profile-bio {
      font-size: 14px;
      margin: 0 0 14px;
      color: var(--text);
    }
    .follow-stats {
      font-size: 13px;
      color: var(--text-muted);
      margin-bottom: 14px;
    }
    .follow-stats strong { color: var(--text); }
    .meta-list {
      list-style: none;
      padding: 0;
      margin: 0 0 18px;
      font-size: 13px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .meta-list a {
      color: var(--accent);
      text-decoration: none;
    }
    .meta-list a:hover { text-decoration: underline; }
    .sidebar-card {
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px;
      background: var(--surface-subtle);
      margin-top: 16px;
    }
    .sidebar-card h4 {
      margin: 0 0 8px;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-muted);
    }
    .pinned-mini {
      display: block;
      padding: 7px 9px;
      border-radius: 7px;
      text-decoration: none;
      color: inherit;
      border: 1px solid transparent;
    }
    .pinned-mini:hover {
      border-color: var(--border);
      background: var(--bg);
    }
    .pinned-mini-name { font-size: 13px; font-weight: 600; color: var(--accent); }
    .pinned-mini-meta { font-size: 11.5px; color: var(--text-muted); }

    /* Right README box matching GitHub profile card */
    .readme-box {
      border: 1px solid var(--border);
      border-radius: 12px;
      background: var(--surface);
      overflow: hidden;
    }
    .readme-header {
      padding: 12px 20px;
      border-bottom: 1px solid var(--border);
      font-size: 12.5px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      color: var(--text-muted);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .readme-body {
      padding: 24px 28px 30px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .svg-slot img,
    .svg-slot svg {
      width: 100%;
      height: auto;
      display: block;
      border-radius: 16px;
    }
    .social-row {
      display: flex;
      justify-content: center;
      gap: 16px;
      flex-wrap: wrap;
    }
    .social-link-wrap {
      display: block;
      width: min(286px, 100%);
      transition: transform 0.18s ease;
    }
    .social-link-wrap:hover { transform: translateY(-2px); }
    .section-title {
      text-align: center;
      font-size: 15px;
      font-weight: 700;
      margin: 6px 0 -4px;
      color: var(--text);
      letter-spacing: 0.02em;
    }
    .projects-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }
    .project-link-wrap {
      display: block;
      transition: transform 0.18s ease;
    }
    .project-link-wrap:hover { transform: translateY(-2px); }
    details.preserved {
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 10px 14px;
      background: var(--surface-subtle);
      font-size: 13px;
    }
    details.preserved summary {
      cursor: pointer;
      font-weight: 600;
      color: var(--text);
    }
    .preserved-note {
      margin: 10px 0 0;
      color: var(--text-muted);
      font-size: 12.5px;
      line-height: 1.6;
    }
    .preserved-note code {
      background: var(--pill-bg);
      padding: 1px 6px;
      border-radius: 5px;
      font-size: 11.5px;
    }
    .readme-footer {
      text-align: center;
      font-size: 12px;
      color: var(--text-muted);
      padding-top: 6px;
    }

    @media (max-width: 900px) {
      .layout {
        grid-template-columns: 1fr;
      }
      .sidebar {
        position: static;
        display: grid;
        grid-template-columns: 100px 1fr;
        gap: 16px;
        align-items: center;
      }
      .avatar-wrap { margin-bottom: 0; max-width: 100px; }
      .sidebar-card { grid-column: 1 / -1; margin-top: 4px; }
      .projects-grid { grid-template-columns: 1fr; }
      .readme-body { padding: 16px; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-left">
      <svg class="gh-mark" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/>
      </svg>
      <div class="crumb">${escHtml(profile.username)} <span>/ README.md · local preview</span></div>
    </div>
    <div class="controls">
      <button class="btn active" id="btn-mode-img" type="button" title="Matches GitHub README &lt;img&gt; rendering">&lt;img&gt; mode</button>
      <button class="btn" id="btn-mode-inline" type="button" title="Inline SVG DOM mode">Inline SVG</button>
      <button class="btn" id="btn-theme" type="button">Light mode</button>
    </div>
  </header>

  <div class="notice-bar">
    <div class="notice-inner">
      <div><span class="notice-badge">LOCAL PREVIEW</span> Nothing has been committed or pushed to GitHub. Review the design, then approve before publishing.</div>
      <div style="color:var(--text-muted)">Data snapshot: ${escHtml(fetchedDate)} IST · ${s.totalContributions} contributions · ${s.publicRepos} public repos</div>
    </div>
  </div>

  <main class="layout">
    <aside class="sidebar">
      <div class="avatar-wrap">
        ${
          data.user.avatarUrl
            ? `<img src="${escHtml(data.user.avatarUrl)}" alt="${escHtml(profile.username)} avatar" onerror="this.style.display='none';this.parentElement.textContent='🐥';"/>`
            : '🐥'
        }
      </div>
      <div>
        <h1 class="profile-name">${escHtml(profile.displayName)}</h1>
        <div class="profile-login">${escHtml(profile.username)}</div>
        <p class="profile-bio">${escHtml(profile.bio)}</p>
        <div class="follow-stats">
          <strong>${s.followers}</strong> followers · <strong>${s.following}</strong> following
        </div>
        <ul class="meta-list">
          ${links
            .map(
              (l) => `<li><a href="${escHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escHtml(l.platform)}: ${escHtml(l.label)}</a></li>`
            )
            .join('')}
        </ul>
      </div>
      <div class="sidebar-card">
        <h4>Public Repositories (${s.publicRepos})</h4>
        ${pinnedReposSidebar}
      </div>
    </aside>

    <section class="readme-box">
      <div class="readme-header">
        <span>${escHtml(profile.username)} / README.md</span>
        <span id="render-indicator">Rendering: GitHub &lt;img&gt; compatibility</span>
      </div>
      <div class="readme-body">
        <div class="svg-slot" data-svg="hero.svg">
          <img src="../assets/alive/hero.svg" alt="${escHtml(profile.displayName)} Hero"/>
        </div>

        <div class="svg-slot" data-svg="about.svg">
          <img src="../assets/alive/about.svg" alt="About ${escHtml(profile.displayName)}"/>
        </div>

        <div class="social-row">
          ${socialButtonsHtml}
        </div>

        <div class="svg-slot" data-svg="featured-work.svg">
          <img src="../assets/alive/featured-work.svg" alt="Featured Work"/>
        </div>

        <div class="projects-grid">
          ${projectCardsHtml}
        </div>

        <div class="svg-slot" data-svg="tools.svg">
          <img src="../assets/alive/tools.svg" alt="Tools &amp; Technologies"/>
        </div>

        <div class="svg-slot" data-svg="city.svg">
          <img src="../assets/alive/city.svg" alt="3D GitHub Contribution City"/>
        </div>

        <div class="svg-slot" data-svg="fish-tank.svg">
          <img src="../assets/alive/fish-tank.svg" alt="Animated Contribution Fish Tank"/>
        </div>

        <details class="preserved">
          <summary>Classic Assets &amp; Contribution Snake (Preserved on GitHub)</summary>
          <p class="preserved-note">
            None of your existing repository assets or workflows are modified or deleted:
            <code>.github/workflows/snake.yml</code>,
            <code>assets/icons/eternal-logo.svg</code>,
            <code>assets/icons/favicon.svg</code>,
            <code>assets/images/eternal-anime-philosophy.gif</code>,
            <code>assets/backgrounds/eternal-background.png</code>, and
            <code>assets/generated/eternal-artwork.png</code> remain intact and are linked inside the collapsible section of the new <code>README.md</code>.
          </p>
        </details>

        <div class="readme-footer">
          ٱلْحَمْدُ لِلَّٰهِ &nbsp;·&nbsp; City &amp; fish tank auto-update daily at 00:30 UTC (06:00 AM IST) via GitHub Actions &nbsp;·&nbsp; Zero external tracking
        </div>
      </div>
    </section>
  </main>

  <script>
    const INLINE_SVGS = ${inlineJson};
    const root = document.documentElement;
    const btnTheme = document.getElementById('btn-theme');
    const btnImg = document.getElementById('btn-mode-img');
    const btnInline = document.getElementById('btn-mode-inline');
    const indicator = document.getElementById('render-indicator');

    btnTheme.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      btnTheme.textContent = next === 'dark' ? 'Light mode' : 'Dark mode';
    });

    function setRenderMode(mode) {
      document.querySelectorAll('.svg-slot').forEach((slot) => {
        const file = slot.getAttribute('data-svg');
        if (mode === 'inline' && INLINE_SVGS[file]) {
          slot.innerHTML = INLINE_SVGS[file];
        } else {
          slot.innerHTML = '<img src="../assets/alive/' + file + '" alt="' + file + '"/>';
        }
      });
      btnImg.classList.toggle('active', mode === 'img');
      btnInline.classList.toggle('active', mode === 'inline');
      indicator.textContent = mode === 'img'
        ? 'Rendering: GitHub <img> compatibility'
        : 'Rendering: Inline SVG DOM';
    }

    btnImg.addEventListener('click', () => setRenderMode('img'));
    btnInline.addEventListener('click', () => setRenderMode('inline'));
  </script>
</body>
</html>
`;
}

function main() {
  const profile = JSON.parse(readFileSync(PROFILE_PATH, 'utf8'));
  const data = JSON.parse(readFileSync(DATA_PATH, 'utf8'));
  const html = buildHtml(profile, data);
  mkdirSync(dirname(PREVIEW_PATH), { recursive: true });
  writeFileSync(PREVIEW_PATH, html, 'utf8');
  console.log(`[build-preview] Wrote ${PREVIEW_PATH} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
}

main();
