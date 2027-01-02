/**
 * panels-static.mjs
 * Pixel-faithful recreation of the GitHub Profile Alive PDF + screen recording:
 *   - hero.svg          (lime/violet/teal mesh gradient, lime @handle pill, orbiting lime </>)
 *   - about.svg         (~/about, violet/teal glow, rotating headline, lime divider, Right now)
 *   - link-<id>.svg     (compact sleek dark social buttons)
 *   - social-links.svg  (combined strip)
 *   - featured-work.svg (sleek ~/featured-work section bar with sliding lime line)
 *   - project-*.svg     (dark cards with top-right tinted orb & sweeping top light)
 *   - tools.svg         (compact single-row colorful SVG icon bar, zero external URLs)
 */

import {
  FONT_SANS,
  FONT_MONO,
  esc,
  fmtNum,
  truncate,
  dotGridPattern,
  wrapSvg,
  platformIconPath,
  techIconTile,
} from './svg-utils.mjs';

/* =========================================================================
   1. HERO PANEL (hero.svg)
   ========================================================================= */
export function buildHeroSvg(profile) {
  const W = 900;
  const H = 286;
  const t = profile.theme;
  const shimmerDur = profile.animation?.shimmerSeconds ?? 5.5;
  const roles = profile.roles || [];

  let roleSpans = '';
  roles.forEach((role, i) => {
    if (i > 0) {
      roleSpans += `<tspan fill="${t.accent}" fill-opacity="0.8">  /  </tspan>`;
    }
    roleSpans += `<tspan fill="#e2e8f0">${esc(role)}</tspan>`;
  });

  const cx = 716;
  const cy = 148;

  const handleText = profile.handle || `@${profile.username}`;
  const handleW = Math.max(122, handleText.length * 8.1 + 32);
  const statusText = profile.status || 'always learning';
  const statusW = Math.max(142, statusText.length * 7.6 + 44);
  const statusX = 48 + handleW + 12;

  const defs = `
    <linearGradient id="hero-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b1029"/>
      <stop offset="50%" stop-color="#090f24"/>
      <stop offset="100%" stop-color="#081a2b"/>
    </linearGradient>
    <!-- Signature violet glow top-left-center (from video & PDF page 2) -->
    <radialGradient id="hero-glow-violet" cx="0.22" cy="0.16" r="0.48">
      <stop offset="0%" stop-color="#7c5cf6" stop-opacity="0.52"/>
      <stop offset="48%" stop-color="#4c389b" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0"/>
    </radialGradient>
    <!-- Signature warm lime-olive glow rising from bottom-center -->
    <radialGradient id="hero-glow-lime" cx="0.44" cy="1.08" r="0.52">
      <stop offset="0%" stop-color="#a3e635" stop-opacity="0.56"/>
      <stop offset="42%" stop-color="#5c7c22" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#0b1029" stop-opacity="0"/>
    </radialGradient>
    <!-- Signature teal/cyan glow behind radar rings on right -->
    <radialGradient id="hero-glow-teal" cx="0.8" cy="0.62" r="0.45">
      <stop offset="0%" stop-color="#14b8a6" stop-opacity="0.34"/>
      <stop offset="50%" stop-color="#0e7490" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#081a2b" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="hero-border" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#6366f1" stop-opacity="0.35"/>
      <stop offset="50%" stop-color="#334155" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#22d3ee" stop-opacity="0.32"/>
    </linearGradient>
    <linearGradient id="hero-name-shimmer" x1="-1" y1="0" x2="2" y2="0">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="38%" stop-color="#ffffff"/>
      <stop offset="49%" stop-color="#d9ff70"/>
      <stop offset="56%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
      <animate attributeName="x1" values="-1.4;1.4;-1.4" dur="${shimmerDur}s" repeatCount="indefinite"/>
      <animate attributeName="x2" values="0.6;3.4;0.6" dur="${shimmerDur}s" repeatCount="indefinite"/>
    </linearGradient>
    <filter id="hero-blur-soft" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="3.5" result="b"/>
      <feMerge>
        <feMergeNode in="b"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <clipPath id="hero-card-clip">
      <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16"/>
    </clipPath>
    <clipPath id="hero-term-clip">
      <rect x="44" y="38" width="136" height="30">
        <animate attributeName="width" values="136;136;0;136" keyTimes="0;0.74;0.82;0.96" dur="6s" repeatCount="indefinite"/>
      </rect>
    </clipPath>
    ${dotGridPattern('hero-dots', '#e2e8f0', 0.055, 24)}
  `;

  const style = `
    .h-blink { animation: hBlink 1.0s steps(1) infinite; }
    .h-orbit-cw { transform-origin: ${cx}px ${cy}px; animation: hSpin 16s linear infinite; }
    .h-orbit-ccw { transform-origin: ${cx}px ${cy}px; animation: hSpinRev 22s linear infinite; }
    .h-pulse { animation: hPulse 2.8s ease-in-out infinite; }
    @keyframes hBlink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0.1; } }
    @keyframes hSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes hSpinRev { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
    @keyframes hPulse { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
  `;

  const body = `
    <g clip-path="url(#hero-card-clip)">
      <rect width="${W}" height="${H}" fill="url(#hero-bg)"/>
      <rect width="${W}" height="${H}" fill="url(#hero-glow-violet)"/>
      <rect width="${W}" height="${H}" fill="url(#hero-glow-lime)"/>
      <rect width="${W}" height="${H}" fill="url(#hero-glow-teal)"/>
      <rect width="${W}" height="${H}" fill="url(#hero-dots)"/>

      <!-- Concentric radar rings on right -->
      <circle cx="${cx}" cy="${cy}" r="118" stroke="#7dd3fc" stroke-opacity="0.11" stroke-width="1"/>
      <circle cx="${cx}" cy="${cy}" r="84" stroke="#7dd3fc" stroke-opacity="0.18" stroke-width="1"/>
      <circle cx="${cx}" cy="${cy}" r="50" stroke="#a3e635" stroke-opacity="0.22" stroke-width="1"/>

      <!-- Orbiting dots (exact PDF/video colors: lime, cyan, blue, coral) -->
      <g class="h-orbit-cw">
        <circle cx="${cx + 84}" cy="${cy}" r="4" fill="#38bdf8" filter="url(#hero-blur-soft)"/>
        <circle cx="${cx - 42}" cy="${cy + 72.7}" r="3.2" fill="#a855f7"/>
        <circle cx="${cx + 118}" cy="${cy}" r="2.2" fill="#f8fafc" fill-opacity="0.65"/>
      </g>
      <g class="h-orbit-ccw">
        <circle cx="${cx}" cy="${cy - 50}" r="3.8" fill="#c8ff3c" filter="url(#hero-blur-soft)"/>
        <circle cx="${cx - 84}" cy="${cy}" r="3" fill="#ff7a59"/>
        <circle cx="${cx + 59}" cy="${cy + 102}" r="2.6" fill="#22d3ee"/>
      </g>

      <!-- Central solid LIME </> pill badge (signature PDF element) -->
      <rect x="${cx - 24}" y="${cy - 18}" width="48" height="36" rx="18" fill="${t.accent}" filter="url(#hero-blur-soft)" opacity="0.28"/>
      <rect x="${cx - 21}" y="${cy - 16}" width="42" height="32" rx="16" fill="${t.accent}"/>
      <text x="${cx}" y="${cy + 5.5}" text-anchor="middle" font-family="${FONT_MONO}" font-size="14.5" font-weight="900" fill="#0b1021">&lt;/&gt;</text>

      <!-- Ambient micro particles -->
      <circle class="h-pulse" cx="626" cy="186" r="2.2" fill="#ff7a59"/>
      <circle class="h-pulse" cx="562" cy="70" r="1.4" fill="#e2e8f0" fill-opacity="0.5"/>
      <circle cx="842" cy="64" r="1.5" fill="#7dd3fc" fill-opacity="0.5"/>

      <!-- Terminal typing line -->
      <g>
        <text x="48" y="60" font-family="${FONT_MONO}" font-size="15.5" font-weight="600" clip-path="url(#hero-term-clip)">
          <tspan fill="#a5b4fc">~ $</tspan><tspan fill="#e2e8f0"> ${esc(profile.terminalPrompt || 'whoami')}</tspan>
        </text>
        <rect class="h-blink" x="154" y="45" width="9" height="19" rx="1.5" fill="${t.accent}">
          <animate attributeName="x" values="154;154;48;154" keyTimes="0;0.74;0.82;0.96" dur="6s" repeatCount="indefinite"/>
        </rect>
      </g>

      <!-- Big bold shimmering display name -->
      <text x="48" y="138" font-family="${FONT_SANS}" font-size="58" font-weight="800" letter-spacing="1.2" fill="url(#hero-name-shimmer)">${esc(profile.displayName)}</text>

      <!-- Roles line -->
      <text x="48" y="178" font-family="${FONT_SANS}" font-size="18.5" font-weight="500">${roleSpans}<tspan fill="#ff7a59">  ·</tspan></text>

      <!-- Bottom Pills (exact PDF style: solid lime @handle + dark outlined status pill) -->
      <g transform="translate(48, 214)">
        <rect width="${handleW}" height="32" rx="16" fill="${t.accent}"/>
        <text x="${handleW / 2}" y="20.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="12.5" font-weight="800" fill="#090d1a">${esc(handleText)}</text>
      </g>

      <g transform="translate(${statusX}, 214)">
        <rect width="${statusW}" height="32" rx="16" fill="#0b1328" fill-opacity="0.6" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1"/>
        <circle class="h-pulse" cx="18" cy="16" r="3.6" fill="#34d399"/>
        <text x="31" y="20.5" font-family="${FONT_MONO}" font-size="12" font-weight="500" fill="#e2e8f0">${esc(statusText)}</text>
      </g>
    </g>

    <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" stroke="url(#hero-border)" stroke-width="1.1"/>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `${profile.displayName} — GitHub Profile Hero`,
    desc: `${profile.displayName} (${handleText}) — ${roles.join(', ')}`,
    defs,
    style,
    body,
    idPrefix: 'hero',
  });
}

/* =========================================================================
   2. ABOUT ME PANEL (about.svg) — exact match to video vf-1.3 / vf-2.5
   ========================================================================= */
export function buildAboutSvg(profile) {
  const W = 900;
  const H = 228;
  const t = profile.theme;
  const headlines = profile.aboutHeadlines || ['Exploring Full-Stack Development.'];
  const paras = profile.aboutParagraphs || [profile.bio];
  const rightNow = profile.aboutRightNow || 'exploring Full-Stack, Android, Python & Open Source.';
  const totalDur = headlines.length * 3.4;

  const defs = `
    <linearGradient id="abt-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0a1026"/>
      <stop offset="60%" stop-color="#0c122b"/>
      <stop offset="100%" stop-color="#0d1836"/>
    </linearGradient>
    <!-- Distinct violet & teal gradient wash on right side (from video!) -->
    <radialGradient id="abt-violet" cx="0.88" cy="0.18" r="0.46">
      <stop offset="0%" stop-color="#7c3aed" stop-opacity="0.5"/>
      <stop offset="55%" stop-color="#4c1d95" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#0c122b" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="abt-teal" cx="0.95" cy="0.96" r="0.38">
      <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.36"/>
      <stop offset="55%" stop-color="#0e7490" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#0c122b" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="abt-line" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0.9"/>
      <stop offset="65%" stop-color="${t.accent}" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="abt-clip">
      <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16"/>
    </clipPath>
  `;

  const pctShow = (1 / headlines.length) * 100;
  const fadeOutStart = Math.max(pctShow - 3.5, pctShow * 0.8);
  const style = `
    .a-rot { opacity: 0; animation: aCycle ${totalDur}s ease-in-out infinite; }
    ${headlines.map((_, i) => `.a-rot-${i} { animation-delay: ${(i * 3.4 - 0.9).toFixed(2)}s; }`).join('\n    ')}
    @keyframes aCycle {
      0% { opacity: 0; transform: translateY(6px); }
      4% { opacity: 1; transform: translateY(0px); }
      ${fadeOutStart.toFixed(1)}% { opacity: 1; transform: translateY(0px); }
      ${pctShow.toFixed(1)}% { opacity: 0; transform: translateY(-6px); }
      100% { opacity: 0; transform: translateY(-6px); }
    }
    .a-dot { animation: aDot 2.6s ease-in-out infinite; }
    @keyframes aDot { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
  `;

  const rotatingTexts = headlines
    .map(
      (line, i) =>
        `<text class="a-rot a-rot-${i}" x="36" y="74" font-family="${FONT_SANS}" font-size="27" font-weight="800" fill="${t.textPrimary}" letter-spacing="-0.3">${esc(line)}</text>`
    )
    .join('\n      ');

  const bodyLines = paras
    .slice(0, 3)
    .map(
      (line, i) =>
        `<text x="36" y="${116 + i * 24}" font-family="${FONT_SANS}" font-size="14.5" fill="#d1d9e8">${esc(line)}</text>`
    )
    .join('\n      ');

  const body = `
    <g clip-path="url(#abt-clip)">
      <rect width="${W}" height="${H}" fill="url(#abt-bg)"/>
      <rect width="${W}" height="${H}" fill="url(#abt-violet)"/>
      <rect width="${W}" height="${H}" fill="url(#abt-teal)"/>

      <!-- ~/about label -->
      <text x="36" y="34" font-family="${FONT_MONO}" font-size="11.5" font-weight="600" fill="${t.accent}">~/about</text>

      <!-- Rotating headline -->
      ${rotatingTexts}

      <!-- Signature thin lime divider rule -->
      <rect x="36" y="88" width="460" height="1.8" rx="0.9" fill="url(#abt-line)"/>

      <!-- Bio paragraphs -->
      ${bodyLines}

      <!-- Bottom status line -->
      <circle class="a-dot" cx="42" cy="197" r="3.6" fill="#22d3ee"/>
      <text x="53" y="201" font-family="${FONT_SANS}" font-size="13.5" fill="#cbd5e1">
        <tspan font-weight="700" fill="#f8fafc">Right now:</tspan>
        <tspan fill="${t.accent}" font-weight="600"> ${esc(rightNow)}</tspan>
      </text>
    </g>

    <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" stroke="#ffffff" stroke-opacity="0.09" stroke-width="1.1"/>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `About ${profile.displayName}`,
    desc: profile.bio,
    defs,
    style,
    body,
    idPrefix: 'abt',
  });
}

/* =========================================================================
   3. SOCIAL LINK BUTTON (link-<id>.svg) — exact match to PDF p.5 & video
   ========================================================================= */
export function buildLinkButtonSvg(profile, link, index = 0) {
  const W = 286;
  const H = 68;
  const lid = `lk${index + 1}`;
  const accent = link.color || '#c8ff3c';
  const badgeBg = link.badgeBg || '#152036';
  const badgeIcon = link.badgeIcon || accent;

  const defs = `
    <linearGradient id="${lid}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#090e20"/>
      <stop offset="100%" stop-color="#0d152c"/>
    </linearGradient>
    <radialGradient id="${lid}-glow" cx="0.14" cy="0.5" r="0.45">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${lid}-sweep" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${accent}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${lid}-clip">
      <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="12"/>
    </clipPath>
  `;

  const style = `
    .${lid}-arrow { animation: ${lid}Nudge 2.4s ease-in-out ${(index * 0.4).toFixed(1)}s infinite; }
    @keyframes ${lid}Nudge { 0%, 100% { transform: translateX(0); opacity: 0.78; } 50% { transform: translateX(3.5px); opacity: 1; } }
    .${lid}-sweep { animation: ${lid}Sweep 6s ease-in-out ${(index * 1.4).toFixed(1)}s infinite; }
    @keyframes ${lid}Sweep { 0% { transform: translateX(-140px); opacity: 0; } 20% { opacity: 0.85; } 80% { opacity: 0.85; } 100% { transform: translateX(${W + 20}px); opacity: 0; } }
  `;

  const body = `
    <g clip-path="url(#${lid}-clip)">
      <rect width="${W}" height="${H}" fill="url(#${lid}-bg)"/>
      <rect width="${W}" height="${H}" fill="url(#${lid}-glow)"/>
      <rect class="${lid}-sweep" x="0" y="0" width="90" height="1.8" fill="url(#${lid}-sweep)"/>

      <!-- Rounded square icon badge -->
      <rect x="14" y="15" width="38" height="38" rx="10" fill="${badgeBg}" stroke="${badgeIcon}" stroke-opacity="0.22" stroke-width="1"/>
      <g transform="translate(23, 24)">
        ${platformIconPath(link.icon, badgeIcon)}
      </g>

      <!-- Labels -->
      <text x="64" y="29" font-family="${FONT_SANS}" font-size="11.5" font-weight="500" fill="#94a3b8">${esc(link.platform)}</text>
      <text x="64" y="48" font-family="${FONT_SANS}" font-size="15.5" font-weight="700" fill="#f8fafc">${esc(link.label)}</text>

      <!-- Right arrow -->
      <text class="${lid}-arrow" x="${W - 18}" y="40" text-anchor="end" font-family="${FONT_MONO}" font-size="14" font-weight="700" fill="${accent}">-&gt;</text>
    </g>
    <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="12" stroke="#334155" stroke-opacity="0.65" stroke-width="1.2"/>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `${link.platform} — ${link.label}`,
    desc: link.url,
    defs,
    style,
    body,
    idPrefix: lid,
  });
}

/* =========================================================================
   4. FEATURED WORK SECTION BAR (featured-work.svg) — from video vf-3.8
   ========================================================================= */
export function buildFeaturedHeaderSvg(profile) {
  const W = 900;
  const H = 48;
  const t = profile.theme;

  const defs = `
    <linearGradient id="fw-bg" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#090e20"/>
      <stop offset="50%" stop-color="#0b1228"/>
      <stop offset="100%" stop-color="#090e20"/>
    </linearGradient>
    <linearGradient id="fw-line" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accent}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="fw-clip">
      <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="12"/>
    </clipPath>
  `;

  const style = `
    .fw-bar { animation: fwSlide 6.5s ease-in-out infinite; }
    @keyframes fwSlide { 0% { transform: translateX(-220px); } 100% { transform: translateX(${W + 40}px); } }
  `;

  const body = `
    <g clip-path="url(#fw-clip)">
      <rect width="${W}" height="${H}" fill="url(#fw-bg)"/>
      <text x="24" y="29" font-family="${FONT_MONO}" font-size="12" font-weight="600" fill="${t.accent}">~/featured-work</text>
      <text x="${W - 24}" y="29" text-anchor="end" font-family="${FONT_SANS}" font-size="12" fill="#94a3b8">public repositories on GitHub</text>
      <rect class="fw-bar" x="0" y="${H - 2.2}" width="220" height="2" fill="url(#fw-line)"/>
    </g>
    <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="12" stroke="#1e2a47" stroke-width="1"/>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: 'Featured Work',
    desc: 'Featured GitHub repositories',
    defs,
    style,
    body,
    idPrefix: 'fw',
  });
}

/* =========================================================================
   5. FEATURED PROJECT CARD (project-*.svg) — exact match to PDF p.5 & video
   ========================================================================= */
export function buildProjectCardSvg(profile, repo, meta = {}, index = 0) {
  const W = 442;
  const H = 152;
  const t = profile.theme;
  const pid = `p${index + 1}`;
  const accent = meta.accent || (index % 2 === 0 ? t.accent : t.accentBlue);
  const orbColor = meta.orb || (index % 2 === 0 ? '#5c7224' : '#1b4973');

  const descRaw = meta.tagline?.trim()
    ? meta.tagline.trim()
    : repo.description?.trim()
      ? repo.description.trim()
      : meta.note || (repo.isEmpty ? 'Empty repository — no code or files pushed yet.' : 'No description set on GitHub yet.');

  const words = descRaw.split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > 46 && lines.length < 1) {
      lines.push(cur.trim());
      cur = w;
    } else {
      cur = (cur + ' ' + w).trim();
    }
  }
  if (cur) lines.push(truncate(cur, 48));

  const langName = repo.primaryLanguage?.name || (repo.isEmpty ? 'Empty repo' : 'Markdown / SVG');
  const langColor = repo.primaryLanguage?.color || (repo.isEmpty ? '#64748b' : '#3b82f6');
  const delay = (index * 1.9).toFixed(1);

  const defs = `
    <linearGradient id="${pid}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#090e20"/>
      <stop offset="100%" stop-color="#111b35"/>
    </linearGradient>
    <linearGradient id="${pid}-sweep" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${accent}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${pid}-clip">
      <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14"/>
    </clipPath>
  `;

  const style = `
    .${pid}-light { animation: ${pid}Run 5.2s ease-in-out ${delay}s infinite; }
    @keyframes ${pid}Run {
      0% { transform: translateX(-180px); opacity: 0; }
      18% { opacity: 1; }
      82% { opacity: 1; }
      100% { transform: translateX(${W + 40}px); opacity: 0; }
    }
  `;

  const body = `
    <g clip-path="url(#${pid}-clip)">
      <rect width="${W}" height="${H}" fill="url(#${pid}-bg)"/>
      <!-- Signature large muted orb clipped in top-right (PDF page 5!) -->
      <circle cx="${W - 44}" cy="24" r="78" fill="${orbColor}" fill-opacity="0.32"/>

      <!-- Animated top edge light sweep -->
      <rect class="${pid}-light" x="0" y="0" width="160" height="2.4" rx="1.2" fill="url(#${pid}-sweep)"/>

      <!-- Repo title & subtle star/empty label -->
      <text x="24" y="42" font-family="${FONT_SANS}" font-size="22" font-weight="800" fill="#f8fafc" letter-spacing="-0.2">${esc(repo.name)}</text>
      <text x="${W - 24}" y="39" text-anchor="end" font-family="${FONT_MONO}" font-size="11" font-weight="600" fill="${repo.isEmpty ? '#64748b' : '#cbd5e1'}">${repo.isEmpty ? 'EMPTY' : `★ ${fmtNum(repo.stars)}`}</text>

      <!-- Description -->
      <text x="24" y="72" font-family="${FONT_SANS}" font-size="13.8" fill="#cbd5e1">${esc(lines[0] || '')}</text>
      ${lines[1] ? `<text x="24" y="92" font-family="${FONT_SANS}" font-size="13.8" fill="#cbd5e1">${esc(lines[1])}</text>` : ''}

      <!-- Bottom metadata row -->
      <circle cx="30" cy="126" r="4.5" fill="${langColor}"/>
      <text x="42" y="130" font-family="${FONT_SANS}" font-size="12.5" font-weight="500" fill="#cbd5e1">${esc(langName)}</text>
      <text x="${W - 24}" y="130" text-anchor="end" font-family="${FONT_MONO}" font-size="12" font-weight="700" fill="${accent}">open repo -&gt;</text>
    </g>

    <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1"/>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `${profile.username}/${repo.name}`,
    desc: descRaw,
    defs,
    style,
    body,
    idPrefix: pid,
  });
}

/* =========================================================================
   6. COMPACT ICON TOOLS BAR (tools.svg) — exact match to video vf-3.8!
   ========================================================================= */
export function buildToolsSvg(profile) {
  const W = 900;
  const H = 122;
  const t = profile.theme;
  const items = profile.toolkit || [];
  const iconSize = 38;
  const gap = 11;
  const totalW = items.length * iconSize + Math.max(0, items.length - 1) * gap;
  const startX = (W - totalW) / 2;
  const iconY = 56;

  const tiles = items
    .map((item, i) => techIconTile(item.id || item.name, startX + i * (iconSize + gap), iconY, iconSize))
    .join('');

  const defs = `
    <linearGradient id="tl-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#090e20"/>
      <stop offset="100%" stop-color="#0d152c"/>
    </linearGradient>
    <clipPath id="tl-clip">
      <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14"/>
    </clipPath>
  `;

  const body = `
    <g clip-path="url(#tl-clip)">
      <rect width="${W}" height="${H}" fill="url(#tl-bg)"/>
      <text x="26" y="34" font-family="${FONT_MONO}" font-size="12" font-weight="600" fill="${t.accent}">~/tools</text>
      <text x="${W - 26}" y="34" text-anchor="end" font-family="${FONT_SANS}" font-size="12" fill="#94a3b8">technologies listed in profile</text>
      ${tiles}
    </g>
    <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14" stroke="#ffffff" stroke-opacity="0.09" stroke-width="1"/>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `${profile.displayName} — Tools`,
    desc: items.map((i) => i.name).join(', '),
    defs,
    style: '',
    body,
    idPrefix: 'tools',
  });
}

/* =========================================================================
   7. COMBINED SOCIAL STRIP (social-links.svg)
   ========================================================================= */
export function buildSocialStripSvg(profile) {
  const W = 900;
  const H = 96;
  const links = profile.links || [];
  const cardW = 286;
  const gap = 18;
  const totalW = links.length * cardW + Math.max(0, links.length - 1) * gap;
  const startX = (W - totalW) / 2;

  const cards = links
    .map((l, i) => {
      const x = startX + i * (cardW + gap);
      const accent = l.color || '#c8ff3c';
      return `
        <g transform="translate(${x}, 14)">
          <rect width="${cardW}" height="68" rx="12" fill="#090e20" stroke="#334155" stroke-opacity="0.65" stroke-width="1.1"/>
          <rect x="14" y="15" width="38" height="38" rx="10" fill="${l.badgeBg || '#152036'}"/>
          <g transform="translate(23, 24)">
            ${platformIconPath(l.icon, l.badgeIcon || accent)}
          </g>
          <text x="64" y="29" font-family="${FONT_SANS}" font-size="11.5" fill="#94a3b8">${esc(l.platform)}</text>
          <text x="64" y="48" font-family="${FONT_SANS}" font-size="15.5" font-weight="700" fill="#f8fafc">${esc(l.label)}</text>
          <text x="${cardW - 18}" y="40" text-anchor="end" font-family="${FONT_MONO}" font-size="14" font-weight="700" fill="${accent}">-&gt;</text>
        </g>`;
    })
    .join('');

  const body = `${cards}`;
  return wrapSvg({
    width: W,
    height: H,
    title: `${profile.displayName} — Social Links`,
    desc: links.map((l) => `${l.platform}: ${l.url}`).join(', '),
    defs: '',
    style: '',
    body,
    idPrefix: 'sl',
  });
}
