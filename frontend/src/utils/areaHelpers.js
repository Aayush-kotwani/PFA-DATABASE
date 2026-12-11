const HUE_NAMES = [
  { max: 10, name: 'Crimson' },
  { max: 22, name: 'Scarlet' },
  { max: 34, name: 'Tangerine' },
  { max: 46, name: 'Amber' },
  { max: 58, name: 'Gold' },
  { max: 74, name: 'Chartreuse' },
  { max: 96, name: 'Lime' },
  { max: 132, name: 'Moss' },
  { max: 165, name: 'Emerald' },
  { max: 180, name: 'Teal' },
  { max: 195, name: 'Turquoise' },
  { max: 210, name: 'Cyan' },
  { max: 226, name: 'Azure' },
  { max: 242, name: 'Cobalt' },
  { max: 258, name: 'Indigo' },
  { max: 276, name: 'Violet' },
  { max: 294, name: 'Orchid' },
  { max: 314, name: 'Purple' },
  { max: 332, name: 'Magenta' },
  { max: 350, name: 'Rose' },
  { max: 360, name: 'Crimson' },
];

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;

  if (d === 0) return { h: 0, s: 0, l: l * 100 };

  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;

  return { h: h * 60, s: s * 100, l: l * 100 };
}

function getAchromaticName(l) {
  if (l <= 8) return 'Obsidian';
  if (l <= 20) return 'Charcoal';
  if (l <= 36) return 'Graphite';
  if (l <= 54) return 'Pewter';
  if (l <= 72) return 'Ash Gray';
  if (l <= 88) return 'Silver';
  return 'Pearl';
}

function getIntensityPrefix(s, l) {
  if (l < 22) return 'Dark';
  if (l < 36) return s >= 55 ? 'Deep' : 'Dusky';
  if (l < 52) return s >= 70 ? 'Vivid' : s >= 40 ? 'Rich' : 'Muted';
  if (l < 68) return s >= 70 ? 'Bright' : s >= 40 ? 'Soft' : 'Dusty';
  if (l < 82) return s >= 55 ? 'Pastel' : 'Light';
  return 'Pale';
}

/**
 * Generate a distinct, intensity-aware colour name (<= 30 chars) from a #RRGGBB hex string.
 * @param {string} hex
 * @returns {string}
 */
export function suggestColorName(hex) {
  const match = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
  if (!match) return '';
  const num = Number.parseInt(match[1], 16);
  const { h, s, l } = rgbToHsl((num >> 16) & 255, (num >> 8) & 255, num & 255);

  if (s < 10 || l <= 6 || l >= 96) {
    return getAchromaticName(l);
  }

  const hueName = HUE_NAMES.find((entry) => h <= entry.max)?.name || 'Teal';
  return `${getIntensityPrefix(s, l)} ${hueName}`.slice(0, 30);
}

/**
 * Build candidate short codes (1..10 chars) from tokenized area words.
 * Preserves full numeric tokens (e.g. "Sector 10" -> "SEC10") and provides
 * progressively more specific prefixes for disambiguation.
 * @param {string[]} words
 * @returns {string[]}
 */
function buildShortCodeCandidates(words) {
  const isDigits = (w) => /^\d+$/.test(w);
  const candidates = [];

  if (words.length === 1) {
    for (let len = 3; len <= Math.min(words[0].length, 10); len += 1) {
      candidates.push(words[0].slice(0, len));
    }
    if (candidates.length === 0) candidates.push(words[0].slice(0, 10));
    return candidates;
  }

  if (words.length === 2 && isDigits(words[1])) {
    for (let len = 3; len <= Math.min(words[0].length, 10 - words[1].length); len += 1) {
      candidates.push(`${words[0].slice(0, len)}${words[1]}`.slice(0, 10));
    }
    if (candidates.length === 0) {
      candidates.push(`${words[0].slice(0, 2)}${words[1]}`.slice(0, 10));
    }
    return candidates;
  }

  const base = words.map((w) => (isDigits(w) ? w : w[0])).join('').slice(0, 10);
  if (words.length === 2) {
    candidates.push(`${words[0].slice(0, 2)}${words[1][0]}`.slice(0, 10));
    candidates.push(`${words[0].slice(0, 3)}${words[1][0]}`.slice(0, 10));
    candidates.push(`${words[0].slice(0, 2)}${words[1].slice(0, 2)}`.slice(0, 10));
    candidates.push(`${words[0].slice(0, 3)}${words[1].slice(0, 2)}`.slice(0, 10));
    candidates.push(`${words[0].slice(0, 4)}${words[1].slice(0, 2)}`.slice(0, 10));
  } else {
    candidates.push(base);
    candidates.push(
      words.map((w, idx) => (isDigits(w) ? w : idx === 0 ? w.slice(0, 2) : w[0])).join('').slice(0, 10),
    );
    candidates.push(
      words.map((w) => (isDigits(w) ? w : w.slice(0, 2))).join('').slice(0, 10),
    );
  }
  return [...new Set(candidates.filter(Boolean))];
}

/**
 * Generate an uppercase short code (1..10 chars) from an area name,
 * disambiguating against existingCodes when provided.
 * @param {string} name
 * @param {string[]} [existingCodes=[]]
 * @param {string} [currentCode='']
 * @returns {string}
 */
export function suggestShortCode(name, existingCodes = [], currentCode = '') {
  const words = String(name || '')
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return '';

  const currentUpper = String(currentCode || '').trim().toUpperCase();
  const taken = new Set(
    (existingCodes || [])
      .map((c) => String(c || '').trim().toUpperCase())
      .filter((c) => c && c !== currentUpper),
  );

  const candidates = buildShortCodeCandidates(words);
  for (const cand of candidates) {
    if (!taken.has(cand)) return cand;
  }

  const base = candidates[0];
  for (let n = 2; n < 1000; n += 1) {
    const suffix = String(n);
    const next = `${base.slice(0, 10 - suffix.length)}${suffix}`;
    if (!taken.has(next)) return next;
  }
  return base;
}
