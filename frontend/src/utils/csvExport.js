import { getAuditLogs } from '@/api/audit';
import { triggerBlobDownload } from '@/api/exports';

const MAX_EXPORT_PAGES = 50;
const EXPORT_PAGE_SIZE = 100;
const AUDIT_CSV_HEADERS = [
  'id',
  'created_at',
  'user_name',
  'user_id',
  'action',
  'table_name',
  'record_id',
  'changes',
];

/**
 * Neutralize CSV formula injection and apply RFC-4180 quoting.
 * @param {unknown} value
 * @returns {string}
 */
export function sanitizeCsvCell(value) {
  if (value === null || value === undefined) return '';
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Fetch all matching audit log pages (up to 50 pages / 5,000 rows),
 * build an RFC-4180 UTF-8 BOM CSV, and trigger a browser download.
 * @param {Record<string, unknown>} [filters]
 * @returns {Promise<{ count: number, filename: string }>}
 */
export async function exportFilteredAuditLogs(filters = {}) {
  const rows = [];
  let page = 1;
  let total = Infinity;

  while (page <= MAX_EXPORT_PAGES && rows.length < total) {
    const res = await getAuditLogs({
      ...filters,
      page,
      per_page: EXPORT_PAGE_SIZE,
    });
    const batch = Array.isArray(res?.items) ? res.items : [];
    total = Number.isFinite(Number(res?.total)) ? Number(res.total) : batch.length;
    rows.push(...batch);
    if (batch.length === 0 || batch.length < EXPORT_PAGE_SIZE) {
      break;
    }
    page += 1;
  }

  const lines = [
    AUDIT_CSV_HEADERS.join(','),
    ...rows.map((row) =>
      [
        row.id,
        row.created_at,
        row.user_name ?? '',
        row.user_id ?? '',
        row.action,
        row.table_name,
        row.record_id ?? '',
        JSON.stringify(row.changes ?? ''),
      ]
        .map(sanitizeCsvCell)
        .join(','),
    ),
  ];

  const csvContent = `\uFEFF${lines.join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const dateStr = new Date().toISOString().slice(0, 10);
  const filename = `audit_logs_${dateStr}.csv`;
  triggerBlobDownload(blob, filename);
  return { count: rows.length, filename };
}
