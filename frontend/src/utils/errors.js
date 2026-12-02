/**
 * Normalized application error class & parser for Flask API responses.
 * Backend error shape: { error: { code: string, message: string } }
 */
export class AppApiError extends Error {
  /**
   * @param {object} opts
   * @param {number} opts.status
   * @param {string} opts.code
   * @param {string} opts.message
   * @param {number|null} [opts.retryAfter]
   */
  constructor({ status, code, message, retryAfter = null }) {
    super(message);
    this.name = 'AppApiError';
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

/**
 * Parse Retry-After header (integer seconds) safely.
 * @param {Record<string, any>|undefined} headers
 * @returns {number|null}
 */
export function parseRetryAfter(headers) {
  if (!headers) return null;
  const raw = headers['retry-after'] ?? headers['Retry-After'];
  if (raw == null) return null;
  const parsed = Number.parseInt(String(raw), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

/**
 * Convert an Axios error or unknown failure into AppApiError without leaking sensitive data.
 * @param {any} err
 * @returns {AppApiError}
 */
export function normalizeApiError(err) {
  if (err instanceof AppApiError) return err;

  if (!err?.response) {
    return new AppApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the server. Check your connection and try again.',
    });
  }

  const { status, data, headers } = err.response;
  const apiErr = data?.error;
  const retryAfter = status === 429 ? parseRetryAfter(headers) ?? 60 : null;

  const fallbackByStatus = {
    401: { code: 'UNAUTHORIZED', message: 'Your session has expired. Please sign in again.' },
    403: { code: 'FORBIDDEN', message: 'You do not have permission to perform this action.' },
    404: { code: 'NOT_FOUND', message: 'The requested record was not found.' },
    429: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: `Too many requests. Try again in ${retryAfter} seconds.`,
    },
    500: { code: 'INTERNAL_ERROR', message: 'Server error. Please try again shortly.' },
  };

  const fallback = fallbackByStatus[status] || {
    code: 'HTTP_ERROR',
    message: 'Request failed. Please try again.',
  };

  return new AppApiError({
    status,
    code: apiErr?.code || fallback.code,
    message: apiErr?.message || data?.message || fallback.message,
    retryAfter,
  });
}
