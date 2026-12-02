/**
 * Validate post-login redirect paths to prevent open-redirect vulnerabilities.
 * Accepts ONLY internal relative paths starting with a single "/".
 *
 * @param {unknown} raw
 * @param {string} [fallback='/']
 * @returns {string}
 */
export function safeRedirect(raw, fallback = '/') {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/')) return fallback;
  if (trimmed.startsWith('//')) return fallback;
  if (trimmed.includes('\\')) return fallback;
  // Reject control characters or encoded scheme tricks
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return fallback;
  if (/^\/login(?:\?|#|$)/i.test(trimmed)) return fallback;
  return trimmed;
}
