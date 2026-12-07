import { apiClient } from '@/api/client';
import { AppApiError, normalizeApiError, parseRetryAfter } from '@/utils/errors';

/**
 * Extract download filename from Content-Disposition header or return fallback.
 * @param {Record<string, any>|undefined} headers
 * @param {string} fallback
 * @returns {string}
 */
export function extractFilename(headers, fallback) {
  const raw = headers?.['content-disposition'] ?? headers?.['Content-Disposition'];
  if (!raw) return fallback;
  const match = /filename="?([^";\n]+)"?/i.exec(String(raw));
  return match?.[1]?.trim() || fallback;
}

/**
 * Parse an Axios error whose response.data may be a JSON Blob into AppApiError.
 * @param {any} err
 * @returns {Promise<AppApiError>}
 */
export async function parseBlobError(err) {
  if (err instanceof AppApiError) return err;
  const data = err?.response?.data;
  if (data && typeof data.text === 'function') {
    try {
      const text = await data.text();
      const parsed = JSON.parse(text);
      const { status, headers } = err.response;
      const retryAfter = status === 429 ? parseRetryAfter(headers) ?? 60 : null;
      return new AppApiError({
        status,
        code: parsed?.error?.code || 'HTTP_ERROR',
        message: parsed?.error?.message || parsed?.message || 'Export failed.',
        retryAfter,
      });
    } catch {
      // Fall through to standard normalization
    }
  }
  return normalizeApiError(err);
}

/**
 * Trigger a browser file download from a Blob and immediately revoke the object URL.
 * @param {Blob} blob
 * @param {string} filename
 */
export function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Download the 3-sheet Excel workbook via GET /api/export/excel (Admin only).
 * @returns {Promise<{ blob: Blob, filename: string }>}
 */
export async function downloadExcelExport() {
  try {
    const response = await apiClient.get('/api/export/excel', { responseType: 'blob' });
    const filename = extractFilename(response.headers, 'dog_sterilization_export.xlsx');
    return { blob: response.data, filename };
  } catch (err) {
    throw await parseBlobError(err);
  }
}

/**
 * Download flat analytics export via GET /api/analytics/export (Admin only).
 * @param {{ format?: 'csv'|'json', include_personal?: boolean }} [opts]
 * @returns {Promise<{ blob: Blob, filename: string }>}
 */
export async function downloadAnalyticsExport({ format = 'csv', include_personal = false } = {}) {
  const fallback = format === 'json' ? 'dogs_analytics.json' : 'dogs_analytics.csv';
  try {
    const response = await apiClient.get('/api/analytics/export', {
      params: { format, include_personal },
      responseType: 'blob',
    });
    const filename = extractFilename(response.headers, fallback);
    return { blob: response.data, filename };
  } catch (err) {
    throw await parseBlobError(err);
  }
}
