/**
 * panels-dynamic.mjs
 * Pixel-faithful recreation of the PDF p.3 & screen recording dynamic SVGs:
 *   - city.svg       (exact full-rainbow 3D city + yellow/white stats + donut)
 *   - fish-tank.svg  (exact lime/green active squares + orange clownfish eating empty dots)
 */

import {
  FONT_SANS,
  FONT_MONO,
  esc,
  fmtDate,
  fmtNum,
  samplePalette,
  adjustBrightness,
  wrapSvg,
} from './svg-utils.mjs';

/* =========================================================================
   1. 3D CONTRIBUTION CITY (city.svg) — exact match to PDF p.3 & video vf-3.8
   ========================================================================= */
export function buildCitySvg(profile, data) {
  const W = 900;
  const H = 500;
  const t = profile.theme;
  const s = data.stats;
  const weeks = data.weeks || [];
  const waveDur = profile.animation?.cityWaveSeconds ?? 6.5;

  const numWeeks = Math.max(1, weeks.length);
  const maxCount = Math.max(1, s.bestDay?.contributionCount || 0);

  // Isometric geometry matching the PDF/video framing
  const tileW = 8.0;
  const tileH = 4.0;
  const originX = 128;
  const originY = 202;
  const gapScale = 0.85;

  // EXACT rainbow city spectrum from PDF page 3 & video vf-3.8!
  const rainbowPalette = [
    '#4ade80', // spring green
    '#a3e635', // lime
    '#facc15', // yellow
    '#fb923c', // orange
    '#f43f5e', // coral-red
    '#ec4899', // hot pink
    '#c026d3', // magenta
    '#8b5cf6', // violet
    '#6366f1', // indigo
    '#3b82f6', // electric blue
  ];

  const maxBuildingH = s.bestDay && s.bestDay.contributionCount >= 10 ? 78 : 62;

  const cells = [];
  for (let w = 0; w < numWeeks; w++) {
    const days = weeks[w] || [];
    for (let d = 0; d < days.length; d++) {
      const day = days[d];
      const count = day.count || 0;
      const cx = originX + (w - d) * tileW;
      const cy = originY + (w + d) * tileH;
      let h;
      if (count === 0) {
        h = 3.2;
      } else {
        const ratio = Math.pow(count / maxCount, 0.72);
        h = Math.max(20, ratio * maxBuildingH);
      }
      cells.push({ w, d, date: day.date, count, cx, cy, h });
    }
  }

  cells.sort((a, b) => a.w + a.d - (b.w + b.d) || a.w - b.w);
  const bestCell = s.bestDay ? cells.find((c) => c.date === s.bestDay.date) : null;

  const dx = tileW * gapScale;
  const dy = tileH * gapScale;

  const pTop = [originX, originY - tileH - 6];
  const pRight = [originX + (numWeeks - 1) * tileW + tileW + 8, originY + (numWeeks - 1) * tileH + tileH];
  const pBottom = [
    originX + (numWeeks - 1 - 6) * tileW,
    originY + (numWeeks - 1 + 6) * tileH + tileH + 10,
  ];
  const pLeft = [originX - 6 * tileW - tileW - 8, originY + 6 * tileH + tileH];
  const platformPoints = [pTop, pRight, pBottom, pLeft].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

  let barsSvg = '';
  for (let i = 0; i < cells.length; i++) {
    const c = cells[i];
    const norm = c.w / Math.max(1, numWeeks - 1);
    const waveDelay = (norm * (waveDur * 0.72) + c.d * 0.08).toFixed(2);
    const riseDelay = (norm * 0.6 + c.d * 0.03).toFixed(2);
    const x = c.cx;
    const y = c.cy;
    const h = c.h;
    const baseColor = samplePalette(rainbowPalette, norm);

    if (c.count === 0) {
      const topPts = `${x.toFixed(1)},${(y - h - dy).toFixed(1)} ${(x + dx).toFixed(1)},${(y - h).toFixed(1)} ${x.toFixed(1)},${(y - h + dy).toFixed(1)} ${(x - dx).toFixed(1)},${(y - h).toFixed(1)}`;
      const leftPts = `${(x - dx).toFixed(1)},${(y - h).toFixed(1)} ${x.toFixed(1)},${(y - h + dy).toFixed(1)} ${x.toFixed(1)},${(y + dy).toFixed(1)} ${(x - dx).toFixed(1)},${y.toFixed(1)}`;
      const rightPts = `${(x + dx).toFixed(1)},${(y - h).toFixed(1)} ${x.toFixed(1)},${(y - h + dy).toFixed(1)} ${x.toFixed(1)},${(y + dy).toFixed(1)} ${(x + dx).toFixed(1)},${y.toFixed(1)}`;

      barsSvg += `<g>
        <polygon points="${leftPts}" fill="#0c1222"/>
        <polygon points="${rightPts}" fill="#080c18"/>
        <polygon points="${topPts}" fill="#141c33" fill-opacity="0.88">
          <animate attributeName="fill" values="#141c33;${baseColor};#141c33;#141c33" keyTimes="0;0.08;0.22;1" dur="${waveDur}s" begin="${waveDelay}s" repeatCount="indefinite"/>
        </polygon>
      </g>`;
    } else {
      const topColor = adjustBrightness(baseColor, 1.2);
      const leftColor = adjustBrightness(baseColor, 0.9);
      const rightColor = adjustBrightness(baseColor, 0.56);

      const topPts = `${x.toFixed(1)},${(y - h - dy).toFixed(1)} ${(x + dx).toFixed(1)},${(y - h).toFixed(1)} ${x.toFixed(1)},${(y - h + dy).toFixed(1)} ${(x - dx).toFixed(1)},${(y - h).toFixed(1)}`;
      const leftPts = `${(x - dx).toFixed(1)},${(y - h).toFixed(1)} ${x.toFixed(1)},${(y - h + dy).toFixed(1)} ${x.toFixed(1)},${(y + dy).toFixed(1)} ${(x - dx).toFixed(1)},${y.toFixed(1)}`;
      const rightPts = `${(x + dx).toFixed(1)},${(y - h).toFixed(1)} ${x.toFixed(1)},${(y - h + dy).toFixed(1)} ${x.toFixed(1)},${(y + dy).toFixed(1)} ${(x + dx).toFixed(1)},${y.toFixed(1)}`;
      const topFlat = `${x.toFixed(1)},${(y - 2 - dy).toFixed(1)} ${(x + dx).toFixed(1)},${(y - 2).toFixed(1)} ${x.toFixed(1)},${(y - 2 + dy).toFixed(1)} ${(x - dx).toFixed(1)},${(y - 2).toFixed(1)}`;
      const leftFlat = `${(x - dx).toFixed(1)},${(y - 2).toFixed(1)} ${x.toFixed(1)},${(y - 2 + dy).toFixed(1)} ${x.toFixed(1)},${(y + dy).toFixed(1)} ${(x - dx).toFixed(1)},${y.toFixed(1)}`;
      const rightFlat = `${(x + dx).toFixed(1)},${(y - 2).toFixed(1)} ${x.toFixed(1)},${(y - 2 + dy).toFixed(1)} ${x.toFixed(1)},${(y + dy).toFixed(1)} ${(x + dx).toFixed(1)},${y.toFixed(1)}`;

      barsSvg += `<g>
        <ellipse cx="${x.toFixed(1)}" cy="${(y + 2).toFixed(1)}" rx="${(dx + 4).toFixed(1)}" ry="${(dy + 3).toFixed(1)}" fill="${baseColor}" fill-opacity="0.26" filter="url(#city-soft-blur)"/>
        <polygon points="${leftPts}" fill="${leftColor}">
          <animate attributeName="points" from="${leftFlat}" to="${leftPts}" dur="0.9s" begin="${riseDelay}s" fill="freeze"/>
        </polygon>
        <polygon points="${rightPts}" fill="${rightColor}">
          <animate attributeName="points" from="${rightFlat}" to="${rightPts}" dur="0.9s" begin="${riseDelay}s" fill="freeze"/>
        </polygon>
        <polygon points="${topPts}" fill="${topColor}" stroke="#fff" stroke-opacity="0.35" stroke-width="0.4">
          <animate attributeName="points" from="${topFlat}" to="${topPts}" dur="0.9s" begin="${riseDelay}s" fill="freeze"/>
          <animate attributeName="fill" values="${topColor};#fef9c3;${topColor}" keyTimes="0;0.5;1" dur="2.8s" begin="${waveDelay}s" repeatCount="indefinite"/>
        </polygon>
      </g>`;
    }
  }

  // Best contribution day lime halo callout (exact match to PDF page 3!)
  let bestCallout = '';
  if (bestCell) {
    const bx = bestCell.cx;
    const by = bestCell.cy - bestCell.h - dy;
    const tipX = Math.min(418, Math.max(210, bx - 165));
    const tipY = Math.max(126, Math.min(206, by - 122));
    const label1 = `best day · ${fmtDate(bestCell.date)}`;
    const label2 = `${fmtNum(bestCell.count)} ${bestCell.count === 1 ? 'contribution' : 'contributions'}`;
    bestCallout = `
      <g>
        <line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${(tipY + 44).toFixed(1)}" stroke="${t.accent}" stroke-width="1.2" stroke-opacity="0.72" stroke-dasharray="3 3"/>
        <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="4" fill="${t.accent}" opacity="0.35">
          <animate attributeName="r" values="4;14;4" dur="2.4s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0.85;0;0.85" dur="2.4s" repeatCount="indefinite"/>
        </circle>
        <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="3.2" fill="${t.accent}" filter="url(#city-soft-blur)"/>
        <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="2.6" fill="#fef08a"/>
        <g transform="translate(${tipX.toFixed(1)}, ${tipY.toFixed(1)})">
          <rect width="174" height="44" rx="10" fill="#090c18" fill-opacity="0.95" stroke="${t.accent}" stroke-opacity="0.52" stroke-width="1"/>
          <text x="12" y="18" font-family="${FONT_MONO}" font-size="10" fill="${t.accent}">${esc(label1)}</text>
          <text x="12" y="34" font-family="${FONT_SANS}" font-size="12.5" font-weight="800" fill="#f8fafc">${esc(label2)}</text>
        </g>
      </g>`;
  }

  // Exact PDF p.3 / video vf-3.8 right-hand 2x3 stat cards (lime-yellow for commits/PRs, crisp white for rest!)
  const statCards = [
    { label: 'commits', value: fmtNum(s.commits), sub: '12 months', valColor: t.accent },
    { label: 'pull requests', value: fmtNum(s.pullRequests), sub: '12 months', valColor: t.accent },
    { label: 'stars earned', value: fmtNum(s.stars), sub: 'all repos', valColor: '#f8fafc' },
    { label: 'forks', value: fmtNum(s.forks), sub: 'all repos', valColor: '#f8fafc' },
    { label: 'public repos', value: fmtNum(s.publicRepos), sub: 'owned', valColor: '#f8fafc' },
    { label: 'best streak', value: fmtNum(s.bestStreak), sub: s.bestStreak === 1 ? 'day in a row' : 'days in a row', valColor: '#f8fafc' },
  ];

  const statsSvg = statCards
    .map((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const sx = 636 + col * 118;
      const sy = 36 + row * 80;
      return `
        <g transform="translate(${sx}, ${sy})">
          <rect width="108" height="70" rx="12" fill="#0d1122" fill-opacity="0.88" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1"/>
          <text x="13" y="20" font-family="${FONT_SANS}" font-size="9.8" fill="#94a3b8">${esc(c.label)}</text>
          <text x="13" y="46" font-family="${FONT_SANS}" font-size="23" font-weight="800" fill="${c.valColor}">${esc(c.value)}</text>
          <text x="13" y="61" font-family="${FONT_MONO}" font-size="8.6" fill="#64748b">${esc(c.sub)}</text>
        </g>`;
    })
    .join('');

  // Top Languages Donut Chart
  const langs = (s.topLanguages || []).slice(0, 5);
  const donutCx = 688;
  const donutCy = 392;
  const donutR = 36;
  const circ = 2 * Math.PI * donutR;

  let donutSvg = '';
  if (langs.length > 0) {
    let offset = 0;
    const segments = langs
      .map((l) => {
        const dash = (l.percent / 100) * circ;
        const seg = `<circle cx="${donutCx}" cy="${donutCy}" r="${donutR}" fill="none" stroke="${l.color || '#38bdf8'}" stroke-width="11" stroke-dasharray="${dash.toFixed(2)} ${(circ - dash).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${donutCx} ${donutCy})"/>`;
        offset += dash;
        return seg;
      })
      .join('');
    const legend = langs
      .map((l, i) => {
        const ly = 360 + i * 17;
        return `
          <g transform="translate(744, ${ly})">
            <circle cx="4" cy="-3" r="3.4" fill="${l.color || '#38bdf8'}"/>
            <text x="13" y="0" font-family="${FONT_SANS}" font-size="10.5" fill="#cbd5e1">${esc(l.name)}</text>
            <text x="122" y="0" text-anchor="end" font-family="${FONT_MONO}" font-size="10" fill="#94a3b8">${l.percent.toFixed(1)}%</text>
          </g>`;
      })
      .join('');
    donutSvg = `
      <circle cx="${donutCx}" cy="${donutCy}" r="${donutR}" fill="none" stroke="#182036" stroke-width="11"/>
      ${segments}
      <text x="${donutCx}" y="${donutCy - 1}" text-anchor="middle" font-family="${FONT_SANS}" font-size="16" font-weight="800" fill="#f8fafc">${s.languageCount}</text>
      <text x="${donutCx}" y="${donutCy + 13}" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.5" fill="#64748b">${s.languageCount === 1 ? 'language' : 'languages'}</text>
      ${legend}
    `;
  } else {
    donutSvg = `
      <circle cx="${donutCx}" cy="${donutCy}" r="${donutR}" fill="none" stroke="#1f2940" stroke-width="10" stroke-dasharray="6 5"/>
      <text x="${donutCx}" y="${donutCy}" text-anchor="middle" font-family="${FONT_SANS}" font-size="18" font-weight="800" fill="#cbd5e1">0</text>
      <text x="${donutCx}" y="${donutCy + 14}" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.2" fill="#64748b">languages</text>
      <text x="742" y="384" font-family="${FONT_SANS}" font-size="11" font-weight="600" fill="#cbd5e1">No code repos yet</text>
      <text x="742" y="400" font-family="${FONT_MONO}" font-size="9.2" fill="#64748b">Auto-fills when you</text>
      <text x="742" y="413" font-family="${FONT_MONO}" font-size="9.2" fill="#64748b">push code repositories</text>
    `;
  }

  const updatedLabel = fmtDate(data.fetchedAt);
  const subParts = [
    `contributions in the last 12 months`,
    `${s.activeDays} active ${s.activeDays === 1 ? 'day' : 'days'}`,
  ];
  if (s.issues > 0) subParts.push(`${s.issues} ${s.issues === 1 ? 'issue' : 'issues'}`);

  const defs = `
    <linearGradient id="city-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#050814"/>
      <stop offset="55%" stop-color="#070918"/>
      <stop offset="100%" stop-color="#0b0f22"/>
    </linearGradient>
    <radialGradient id="city-glow-left" cx="0.34" cy="0.68" r="0.52">
      <stop offset="0%" stop-color="#6366f1" stop-opacity="0.16"/>
      <stop offset="50%" stop-color="#ec4899" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#050814" stop-opacity="0"/>
    </radialGradient>
    <filter id="city-soft-blur" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="3.4"/>
    </filter>
    <clipPath id="city-clip">
      <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16"/>
    </clipPath>
    <linearGradient id="city-shoot" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="100%" stop-color="#e2e8f0" stop-opacity="0.7"/>
    </linearGradient>
  `;

  // Subtle ambient stars + shooting star (visible in video vf-3.8!)
  const stars = [
    [52, 160], [118, 134], [244, 62], [358, 92], [448, 52], [534, 88], [588, 146],
    [76, 360], [160, 405], [312, 434], [520, 412], [566, 286], [280, 148],
  ];
  const starsSvg = stars
    .map(([sx, sy], i) => `<circle cx="${sx}" cy="${sy}" r="${i % 3 === 0 ? 1.2 : 0.85}" fill="#e2e8f0" fill-opacity="${i % 2 === 0 ? 0.38 : 0.2}"/>`)
    .join('');

  const body = `
    <g clip-path="url(#city-clip)">
      <rect width="${W}" height="${H}" fill="url(#city-bg)"/>
      <rect width="${W}" height="${H}" fill="url(#city-glow-left)"/>
      ${starsSvg}

      <!-- Subtle shooting star streak -->
      <line x1="360" y1="74" x2="468" y2="108" stroke="url(#city-shoot)" stroke-width="1" opacity="0">
        <animate attributeName="opacity" values="0;0.7;0;0" keyTimes="0;0.08;0.24;1" dur="8s" repeatCount="indefinite"/>
      </line>

      <!-- Header -->
      <text x="34" y="40" font-family="${FONT_MONO}" font-size="12" font-weight="600" fill="${t.accent}">~/year-in-code</text>
      <text x="34" y="84" font-family="${FONT_SANS}" font-size="44" font-weight="800" fill="#f8fafc" letter-spacing="-1">${esc(fmtNum(s.totalContributions))}</text>
      <text x="34" y="106" font-family="${FONT_MONO}" font-size="11.2" fill="#94a3b8">${esc(subParts.join(' · '))}</text>

      <!-- Isometric city base slab -->
      <polygon points="${platformPoints}" fill="#050814" stroke="#ffffff" stroke-opacity="0.06" stroke-width="1"/>

      <!-- 3D Rainbow Isometric City -->
      ${barsSvg}

      <!-- Best day glowing callout -->
      ${bestCallout}

      <!-- 2x3 Stats Grid -->
      ${statsSvg}

      <!-- Top Languages Card -->
      <g>
        <rect x="636" y="294" width="226" height="164" rx="14" fill="#0d1122" fill-opacity="0.88" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1"/>
        <text x="652" y="320" font-family="${FONT_SANS}" font-size="13" font-weight="700" fill="#f8fafc">Top languages</text>
        <text x="846" y="320" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="#64748b">by code size</text>
        ${donutSvg}
      </g>

      <!-- Footer -->
      <text x="34" y="476" font-family="${FONT_MONO}" font-size="10.2" fill="#64748b">one building per day · taller = more contributions · updated ${esc(updatedLabel)}</text>
    </g>

    <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1"/>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `${profile.displayName} — 3D Contribution City`,
    desc: `${fmtNum(s.totalContributions)} contributions across ${s.activeDays} active days in the last 12 months.`,
    defs,
    style: '',
    body,
    idPrefix: 'city',
  });
}

/* =========================================================================
   2. ANIMATED FISH TANK (fish-tank.svg) — exact match to PDF p.3 & video vf-3.8
   ========================================================================= */
export function buildFishTankSvg(profile, data) {
  const W = 900;
  const H = 236;
  const t = profile.theme;
  const s = data.stats;
  const weeks = data.weeks || [];
  const numCols = Math.max(1, weeks.length);
  const numRows = 7;

  const gridLeft = 36;
  const gridTop = 58;
  const cellStepX = (W - gridLeft * 2 - 12) / Math.max(1, numCols - 1);
  const cellStepY = 20.5;

  const cellPos = (col, row) => ({
    x: gridLeft + 6 + col * cellStepX,
    y: gridTop + 6 + row * cellStepY,
  });

  const isActive = Array.from({ length: numCols }, (_, c) =>
    Array.from({ length: numRows }, (_, r) => (weeks[c]?.[r]?.count || 0) > 0)
  );
  const maxCount = Math.max(1, s.bestDay?.contributionCount || 0);

  // Serpentine path ONLY through empty cells, detouring smoothly around active contribution squares!
  const swimPath = [];
  const eatTimeByCell = new Map();

  for (let row = 0; row < numRows; row++) {
    const ltr = row % 2 === 0;
    const cols = ltr
      ? Array.from({ length: numCols }, (_, i) => i)
      : Array.from({ length: numCols }, (_, i) => numCols - 1 - i);
    for (const col of cols) {
      const p = cellPos(col, row);
      if (!isActive[col][row]) {
        swimPath.push({ x: p.x, y: p.y, col, row, dir: ltr ? 1 : -1 });
      } else {
        const detourOffset = row < numRows - 1 ? 10.5 : -10.5;
        swimPath.push({ x: p.x, y: p.y + detourOffset, col: -1, row: -1, dir: ltr ? 1 : -1 });
      }
    }
  }

  if (swimPath.length < 2) {
    swimPath.push({ x: 60, y: 42, col: -1, row: -1, dir: 1 });
    swimPath.push({ x: W - 60, y: 42, col: -1, row: -1, dir: 1 });
  }

  const dur = profile.animation?.fishSpeedSeconds ?? 34;
  const dists = [0];
  let totalDist = 0;
  for (let i = 1; i < swimPath.length; i++) {
    totalDist += Math.hypot(swimPath[i].x - swimPath[i - 1].x, swimPath[i].y - swimPath[i - 1].y);
    dists.push(totalDist);
  }
  totalDist = Math.max(1, totalDist);

  swimPath.forEach((pt, idx) => {
    if (pt.col >= 0 && pt.row >= 0) {
      eatTimeByCell.set(`${pt.col},${pt.row}`, dists[idx] / totalDist);
    }
  });

  const stride = Math.max(1, Math.floor(swimPath.length / 120));
  const sampled = [];
  for (let i = 0; i < swimPath.length; i += stride) {
    sampled.push({ ...swimPath[i], kt: dists[i] / totalDist });
  }
  const lastPt = swimPath[swimPath.length - 1];
  if (sampled[sampled.length - 1].kt < 1) sampled.push({ ...lastPt, kt: 1 });

  const translateValues = sampled.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(';');
  const keyTimes = sampled.map((p) => p.kt.toFixed(4)).join(';');
  const rightOp = sampled.map((p) => (p.dir === 1 ? '1' : '0')).join(';');
  const leftOp = sampled.map((p) => (p.dir === -1 ? '1' : '0')).join(';');

  // EXACT PDF/video green → lime-yellow squares for active days + soft lime/cyan dots for empty days
  let gridSvg = '';
  for (let col = 0; col < numCols; col++) {
    const days = weeks[col] || [];
    for (let row = 0; row < days.length; row++) {
      const count = days[row]?.count || 0;
      const { x, y } = cellPos(col, row);
      if (count > 0) {
        const intensity = count / maxCount;
        const fill = intensity > 0.7 ? '#d9ff3c' : intensity > 0.35 ? '#a3e635' : '#22c55e';
        gridSvg += `<rect x="${(x - 7).toFixed(1)}" y="${(y - 7).toFixed(1)}" width="14" height="14" rx="3.4" fill="${fill}" fill-opacity="0.28" filter="url(#tk-glow)"/>`;
        gridSvg += `<rect x="${(x - 6).toFixed(1)}" y="${(y - 6).toFixed(1)}" width="12" height="12" rx="3" fill="${fill}"/>`;
      } else {
        const eatAt = eatTimeByCell.get(`${col},${row}`);
        const baseColor = (col + row) % 4 === 0 ? '#84cc16' : (col + row) % 3 === 0 ? '#38bdf8' : '#22c55e';
        const baseOp = (col + row) % 3 === 0 ? 0.45 : 0.3;
        if (eatAt !== undefined) {
          const tEat = Math.max(0.01, Math.min(0.95, eatAt));
          const tGone = Math.min(0.96, tEat + 0.008);
          const tRefill = Math.min(0.995, Math.max(tGone + 0.015, 0.975));
          gridSvg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2" fill="${baseColor}" fill-opacity="${baseOp}">
            <animate attributeName="fill-opacity" values="${baseOp};${baseOp};0.03;0.03;${baseOp}" keyTimes="0;${tEat.toFixed(3)};${tGone.toFixed(3)};${tRefill.toFixed(3)};1" dur="${dur}s" repeatCount="indefinite"/>
            <animate attributeName="r" values="2.2;2.2;0.45;0.45;2.2" keyTimes="0;${tEat.toFixed(3)};${tGone.toFixed(3)};${tRefill.toFixed(3)};1" dur="${dur}s" repeatCount="indefinite"/>
          </circle>`;
        } else {
          gridSvg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.1" fill="${baseColor}" fill-opacity="${baseOp}"/>`;
        }
      }
    }
  }

  const bubbles = [
    { x: 120, r: 2.8, d: 6.4, b: 0.2 },
    { x: 256, r: 2.2, d: 7.8, b: 1.9 },
    { x: 404, r: 3.4, d: 6.9, b: 3.1 },
    { x: 548, r: 2.2, d: 8.2, b: 0.8 },
    { x: 690, r: 3.0, d: 7.1, b: 2.6 },
    { x: 816, r: 2.0, d: 6.6, b: 4.0 },
  ];
  const bubblesSvg = bubbles
    .map(
      (b) => `
      <circle cx="${b.x}" cy="202" r="${b.r}" fill="none" stroke="#93c5fd" stroke-opacity="0.4" stroke-width="0.9">
        <animate attributeName="cy" values="202;42" dur="${b.d}s" begin="${b.b}s" repeatCount="indefinite"/>
        <animate attributeName="cx" values="${b.x};${b.x + 6};${b.x - 4};${b.x}" dur="${b.d}s" begin="${b.b}s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0;0.75;0.48;0" keyTimes="0;0.15;0.82;1" dur="${b.d}s" begin="${b.b}s" repeatCount="indefinite"/>
      </circle>`
    )
    .join('');

  // Exact cute coral-orange clownfish matching PDF page 3 & video vf-3.8
  const fishShape = `
    <g>
      <path d="M-9 0 L-19 -8 Q-15 0 -19 8 Z" fill="#f97316"/>
      <animateTransform attributeName="transform" type="rotate" values="-14 -9 0;14 -9 0;-14 -9 0" dur="0.46s" repeatCount="indefinite"/>
    </g>
    <path d="M-4 -6.5 Q2 -12.5 6.5 -6 Z" fill="#ea580c"/>
    <path d="M-3 6.5 Q1 10.5 4.5 6 Z" fill="#ea580c"/>
    <ellipse cx="0" cy="0" rx="12" ry="7.8" fill="url(#tk-fish-body)"/>
    <path d="M-2 -7.2 Q0 0 -2 7.2" fill="none" stroke="#f8fafc" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M4.5 -6 Q5.6 0 4.5 6" fill="none" stroke="#f8fafc" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.9"/>
    <circle cx="7.8" cy="-1.6" r="1.9" fill="#ffffff"/>
    <circle cx="8.3" cy="-1.6" r="1.05" fill="#060913"/>
    <circle cx="8.6" cy="-2" r="0.35" fill="#ffffff"/>
  `;

  const defs = `
    <linearGradient id="tk-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0b1530"/>
      <stop offset="52%" stop-color="#081226"/>
      <stop offset="100%" stop-color="#050b18"/>
    </linearGradient>
    <linearGradient id="tk-fish-body" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fb923c"/>
      <stop offset="65%" stop-color="#f97316"/>
      <stop offset="100%" stop-color="#ea580c"/>
    </linearGradient>
    <filter id="tk-glow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="2.6"/>
    </filter>
    <clipPath id="tk-clip">
      <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16"/>
    </clipPath>
  `;

  const body = `
    <g clip-path="url(#tk-clip)">
      <rect width="${W}" height="${H}" fill="url(#tk-bg)"/>

      <!-- Header -->
      <text x="34" y="30" font-family="${FONT_MONO}" font-size="12.5" font-weight="600" fill="${t.accent}">~/fish-tank</text>
      <text x="${W - 34}" y="30" text-anchor="end" font-family="${FONT_MONO}" font-size="11.2" fill="#93c5fd" fill-opacity="0.78">the fish only eats empty days. the commits stay.</text>

      <!-- Contribution grid -->
      ${gridSvg}

      <!-- Rising bubbles -->
      ${bubblesSvg}

      <!-- Animated orange clownfish -->
      <g>
        <animateTransform attributeName="transform" type="translate" values="${translateValues}" keyTimes="${keyTimes}" dur="${dur}s" repeatCount="indefinite"/>
        <g opacity="1">
          <animate attributeName="opacity" values="${rightOp}" keyTimes="${keyTimes}" calcMode="discrete" dur="${dur}s" repeatCount="indefinite"/>
          ${fishShape}
        </g>
        <g transform="scale(-1, 1)" opacity="0">
          <animate attributeName="opacity" values="${leftOp}" keyTimes="${keyTimes}" calcMode="discrete" dur="${dur}s" repeatCount="indefinite"/>
          ${fishShape}
        </g>
      </g>

      <!-- Footer -->
      <text x="34" y="220" font-family="${FONT_MONO}" font-size="10.8" fill="#cbd5e1">${s.activeDays} active ${s.activeDays === 1 ? 'day' : 'days'} · ${fmtNum(s.totalContributions)} contributions · ${s.emptyDays} empty days of fish food</text>
      <text x="${W - 34}" y="220" text-anchor="end" font-family="${FONT_MONO}" font-size="10.8" fill="#94a3b8">refilled daily</text>
    </g>

    <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" stroke="#38bdf8" stroke-opacity="0.22" stroke-width="1.2"/>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `${profile.displayName} — Contribution Fish Tank`,
    desc: `Aquarium visualization of ${fmtNum(s.totalContributions)} contributions and ${s.emptyDays} empty days.`,
    defs,
    style: '',
    body,
    idPrefix: 'tk',
  });
}
