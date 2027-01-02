/**
 * svg-utils.mjs
 * Shared helpers + pure inline vector brand icons for GitHub Profile Alive SVGs.
 */

export const FONT_SANS =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', 'Noto Sans Arabic', 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif";

export const FONT_MONO =
  "'JetBrains Mono', 'Cascadia Code', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function fmtDate(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00Z` : isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function fmtNum(n) {
  return Number(n || 0).toLocaleString('en-US');
}

export function truncate(str, maxLen) {
  const s = String(str ?? '').trim();
  if (s.length <= maxLen) return s;
  return `${s.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
}

export function hexToRgb(hex) {
  const clean = String(hex || '#000000').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function lerpColor(hexA, hexB, t) {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const k = Math.max(0, Math.min(1, t));
  return rgbToHex(r1 + (r2 - r1) * k, g1 + (g2 - g1) * k, b1 + (b2 - b1) * k);
}

export function samplePalette(stops, t) {
  if (!stops.length) return '#c8ff3c';
  if (t <= 0) return stops[0];
  if (t >= 1) return stops[stops.length - 1];
  const scaled = t * (stops.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  return lerpColor(stops[idx], stops[idx + 1], frac);
}

export function adjustBrightness(hex, factor) {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r * factor, g * factor, b * factor);
}

export function dotGridPattern(id, color = '#94a3b8', opacity = 0.06, spacing = 24) {
  return `
    <pattern id="${id}" width="${spacing}" height="${spacing}" patternUnits="userSpaceOnUse">
      <circle cx="1.5" cy="1.5" r="1.05" fill="${color}" fill-opacity="${opacity}"/>
    </pattern>
  `;
}

export function wrapSvg({ width, height, title, desc, defs = '', style = '', body = '', idPrefix = 's' }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" role="img" aria-labelledby="${idPrefix}-title ${idPrefix}-desc">
  <title id="${idPrefix}-title">${esc(title)}</title>
  <desc id="${idPrefix}-desc">${esc(desc)}</desc>
  <defs>${defs}</defs>
  <style>${style}</style>
  ${body}
</svg>
`;
}

export function platformIconPath(icon, color = '#f1f5f9') {
  switch ((icon || '').toLowerCase()) {
    case 'github':
      return `<path fill="${color}" fill-rule="evenodd" clip-rule="evenodd" d="M10 1.6a8.4 8.4 0 0 0-2.66 16.37c.42.08.57-.18.57-.4v-1.4c-2.34.5-2.83-1.13-2.83-1.13-.38-.97-.93-1.23-.93-1.23-.76-.52.06-.51.06-.51.84.06 1.28.86 1.28.86.75 1.28 1.96.91 2.44.7.08-.54.29-.91.53-1.12-1.87-.21-3.83-.93-3.83-4.15 0-.92.33-1.67.86-2.26-.09-.21-.37-1.07.08-2.22 0 0 .7-.23 2.31.86a8.02 8.02 0 0 1 4.2 0c1.6-1.09 2.31-.86 2.31-.86.45 1.15.17 2.01.08 2.22.54.59.86 1.34.86 2.26 0 3.23-1.97 3.94-3.84 4.14.3.26.57.77.57 1.56v2.31c0 .22.15.49.58.4A8.4 8.4 0 0 0 10 1.6Z"/>`;
    case 'telegram':
      return `<path fill="${color}" d="M17.47 3.44c.24-.1.5-.02.63.16.12.16.14.38.07.58l-2.65 12.19c-.09.42-.38.75-.77.82-.32.06-.66-.04-.91-.24l-3.6-2.84-1.84 1.77c-.2.2-.48.27-.75.2a.72.72 0 0 1-.52-.53l-.78-3.03 6.72-6.11c.15-.13.1-.35-.08-.42-.14-.06-.3-.02-.41.07L6.7 11.4 3.41 10.3a.58.58 0 0 1-.06-1.08l14.12-5.78Z"/>`;
    case 'linkedin':
      return `<path fill="${color}" d="M4.98 3.5a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5ZM3.5 8.2h2.96v8.8H3.5V8.2Zm4.77 0h2.84v1.2h.04c.4-.75 1.36-1.54 2.8-1.54 3 0 3.55 1.97 3.55 4.53V17h-2.96v-4.08c0-.97-.02-2.22-1.35-2.22-1.36 0-1.56 1.06-1.56 2.15V17H8.27V8.2Z"/>`;
    case 'x':
    case 'twitter':
      return `<path fill="${color}" d="M14.9 2.5h2.46l-5.38 6.15 6.32 8.35h-4.95l-3.88-5.07-4.44 5.07H2.57l5.75-6.58L2.26 2.5h5.08l3.5 4.63 4.06-4.63Zm-.86 13.03h1.36L6.57 3.9H5.1l8.94 11.63Z"/>`;
    case 'youtube':
      return `<path fill="${color}" d="M17.8 6.3a2.2 2.2 0 0 0-1.55-1.56C14.88 4.38 10 4.38 10 4.38s-4.88 0-6.25.36A2.2 2.2 0 0 0 2.2 6.3 23 23 0 0 0 1.84 10c-.01 1.24.11 2.48.36 3.7a2.2 2.2 0 0 0 1.55 1.56c1.37.36 6.25.36 6.25.36s4.88 0 6.25-.36a2.2 2.2 0 0 0 1.55-1.56c.25-1.22.37-2.46.36-3.7.01-1.24-.11-2.48-.36-3.7ZM8.36 12.44V7.56L12.6 10l-4.24 2.44Z"/>`;
    case 'instagram':
      return `<path fill="none" stroke="${color}" stroke-width="1.6" d="M6.2 2.8h7.6a3.4 3.4 0 0 1 3.4 3.4v7.6a3.4 3.4 0 0 1-3.4 3.4H6.2a3.4 3.4 0 0 1-3.4-3.4V6.2a3.4 3.4 0 0 1 3.4-3.4Z"/><circle cx="10" cy="10" r="3.2" fill="none" stroke="${color}" stroke-width="1.6"/><circle cx="14.2" cy="5.8" r="1" fill="${color}"/>`;
    case 'website':
    case 'globe':
    default:
      return `<circle cx="10" cy="10" r="7.4" fill="none" stroke="${color}" stroke-width="1.5"/><ellipse cx="10" cy="10" rx="3.4" ry="7.4" fill="none" stroke="${color}" stroke-width="1.3"/><line x1="2.8" y1="10" x2="17.2" y2="10" stroke="${color}" stroke-width="1.3"/>`;
  }
}

/**
 * Pure inline SVG tech icon tiles (40x40 rounded square) — zero external dependencies,
 * styled directly after the colorful icon strip in the GitHub Profile Alive video.
 */
export function techIconTile(id, x, y, size = 38) {
  const s = size;
  const r = 9;
  const k = (id || '').toLowerCase();

  let bg = '#1e293b';
  let stroke = 'rgba(255,255,255,0.08)';
  let glyph = '';

  switch (k) {
    case 'c':
      bg = '#283593';
      glyph = `<polygon points="19,5 31,12 31,26 19,33 7,26 7,12" fill="#3949ab"/><path d="M24.5 14.5a7 7 0 1 0 0 9" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>`;
      break;
    case 'cpp':
    case 'c++':
      bg = '#004482';
      glyph = `<polygon points="19,4 32,11.5 32,26.5 19,34 6,26.5 6,11.5" fill="#00599c"/><text x="19" y="23.5" text-anchor="middle" font-family="${FONT_SANS}" font-size="13" font-weight="900" fill="#ffffff" letter-spacing="-0.6">C++</text>`;
      break;
    case 'python':
    case 'py':
      bg = '#1b2638';
      glyph = `<path d="M18.8 7c-5 0-4.7 2.2-4.7 2.2v2.4h4.8v1H12s-3.6-.4-3.6 4.8c0 5.1 3.1 4.9 3.1 4.9h1.9v-2.6s-.1-3.1 3-3.1h5s2.8 0 2.8-2.7V9.8S24.6 7 18.8 7Zm-2.5 1.8a.95.95 0 1 1 0 1.9.95.95 0 0 1 0-1.9Z" fill="#3776ab"/><path d="M19.2 31c5 0 4.7-2.2 4.7-2.2v-2.4h-4.8v-1H26s3.6.4 3.6-4.8c0-5.1-3.1-4.9-3.1-4.9h-1.9v2.6s.1 3.1-3 3.1h-5s-2.8 0-2.8 2.7v4.1S13.4 31 19.2 31Zm2.5-1.8a.95.95 0 1 1 0-1.9.95.95 0 0 1 0 1.9Z" fill="#ffd43b"/>`;
      break;
    case 'java':
      bg = '#1d2432';
      glyph = `<path d="M13 24c4 1.6 10 1.6 13-.2M14 27.2c3.5 1.2 8.2 1.2 11-.2" stroke="#5382a1" stroke-width="1.8" stroke-linecap="round"/><path d="M19.5 10c1.8 2.4-2.4 3.5-1 6.4M23.5 9c1.2 2.2-1.8 3.2-.8 5.6" stroke="#f89820" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M12.5 19.5h13c0 2.8-2.4 4.5-6.5 4.5s-6.5-1.7-6.5-4.5Z" fill="#5382a1"/>`;
      break;
    case 'js':
    case 'javascript':
      bg = '#f7df1e';
      glyph = `<text x="27" y="29" text-anchor="end" font-family="${FONT_SANS}" font-size="16" font-weight="900" fill="#1e1e1e">JS</text>`;
      break;
    case 'html':
      bg = '#e34f26';
      glyph = `<path d="M9.5 6.5h19l-1.7 19.8L19 29.8l-7.8-3.5L9.5 6.5Z" fill="#f16529" stroke="#ffffff" stroke-opacity="0.18" stroke-width="0.6"/><text x="19" y="23.5" text-anchor="middle" font-family="${FONT_SANS}" font-size="15.5" font-weight="900" fill="#ffffff">5</text>`;
      break;
    case 'css':
      bg = '#1572b6';
      glyph = `<path d="M9.5 6.5h19l-1.7 19.8L19 29.8l-7.8-3.5L9.5 6.5Z" fill="#2965f1" stroke="#ffffff" stroke-opacity="0.18" stroke-width="0.6"/><text x="19" y="23.5" text-anchor="middle" font-family="${FONT_SANS}" font-size="15.5" font-weight="900" fill="#ffffff">3</text>`;
      break;
    case 'react':
      bg = '#172230';
      glyph = `<g transform="translate(19,19)" stroke="#61dafb" stroke-width="1.3" fill="none"><ellipse rx="11" ry="4.4"/><ellipse rx="11" ry="4.4" transform="rotate(60)"/><ellipse rx="11" ry="4.4" transform="rotate(-60)"/></g><circle cx="19" cy="19" r="2.2" fill="#61dafb"/>`;
      break;
    case 'nodejs':
    case 'node':
      bg = '#1a2e1f';
      glyph = `<polygon points="19,6 30,12.5 30,25.5 19,32 8,25.5 8,12.5" fill="none" stroke="#68a063" stroke-width="2.2"/><text x="19" y="23" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="800" fill="#8cc84b">JS</text>`;
      break;
    case 'express':
      bg = '#f8fafc';
      glyph = `<text x="19" y="24" text-anchor="middle" font-family="${FONT_SANS}" font-size="14" font-weight="800" fill="#111827">ex</text>`;
      break;
    case 'mongodb':
    case 'mongo':
      bg = '#112921';
      glyph = `<path d="M19 7c3.6 4.4 5.5 8.8 5.5 12.2 0 4.3-2.6 7.5-5.5 9.2-2.9-1.7-5.5-4.9-5.5-9.2C13.5 15.8 15.4 11.4 19 7Z" fill="#47a248"/><path d="M19 7v23.5" stroke="#a6ed9e" stroke-width="1.2" stroke-linecap="round"/>`;
      break;
    case 'git':
      bg = '#f05032';
      glyph = `<path d="M19 7 31 19 19 31 7 19Z" fill="#f05032"/><path d="M15 15l8 8M15 15v8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="15" cy="15" r="2.2" fill="#fff"/><circle cx="15" cy="23" r="2.2" fill="#fff"/><circle cx="23" cy="23" r="2.2" fill="#fff"/>`;
      break;
    case 'github':
      bg = '#0f172a';
      stroke = 'rgba(255,255,255,0.22)';
      glyph = `<g transform="translate(9,9)">${platformIconPath('github', '#f8fafc')}</g>`;
      break;
    case 'vscode':
      bg = '#16273d';
      glyph = `<path d="M26 8l5 2.5v17L26 30l-12-10.5L26 8Z" fill="#007acc"/><path d="M26 8v22l-12-10.5L26 8Z" fill="#1f9cf0"/><path d="M8.5 14.5L13 19l-4.5 4.5-2-1.2v-6.6l2-1.2Z" fill="#38bdf8"/>`;
      break;
    case 'linux':
      bg = '#1f2430';
      glyph = `<ellipse cx="19" cy="23" rx="7.5" ry="7.8" fill="#111827"/><ellipse cx="19" cy="23.5" rx="4.8" ry="5.6" fill="#f8fafc"/><circle cx="19" cy="14" r="5" fill="#111827"/><circle cx="17.2" cy="13.2" r="1.2" fill="#fff"/><circle cx="20.8" cy="13.2" r="1.2" fill="#fff"/><polygon points="16.5,15.6 21.5,15.6 19,18.2" fill="#fbbf24"/><ellipse cx="15" cy="29.5" rx="3" ry="1.6" fill="#f59e0b"/><ellipse cx="23" cy="29.5" rx="3" ry="1.6" fill="#f59e0b"/>`;
      break;
    case 'bash':
    default:
      bg = '#272f38';
      glyph = `<rect x="7" y="10" width="24" height="18" rx="3" fill="#111827" stroke="#4ade80" stroke-width="1.3"/><path d="M12 16l4 3-4 3" fill="none" stroke="#4ade80" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="18.5" y1="22" x2="25" y2="22" stroke="#f8fafc" stroke-width="2" stroke-linecap="round"/>`;
      break;
  }

  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
      <title>${esc(id)}</title>
      <rect width="${s}" height="${s}" rx="${r}" fill="${bg}" stroke="${stroke}" stroke-width="1"/>
      ${glyph}
    </g>
  `;
}
