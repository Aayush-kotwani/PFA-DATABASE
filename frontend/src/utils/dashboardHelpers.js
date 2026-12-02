/**
 * Compute month-over-month delta without producing NaN or Infinity when previous is 0.
 * @param {number} current
 * @param {number} previous
 * @returns {{ diff: number, percent: number | null, direction: 'up' | 'down' | 'flat' }}
 */
export function computeMonthDelta(current = 0, previous = 0) {
  const curr = Number(current) || 0;
  const prev = Number(previous) || 0;
  const diff = curr - prev;
  const direction = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';

  if (prev <= 0) {
    return { diff, percent: null, direction };
  }

  return {
    diff,
    percent: Math.round((diff / prev) * 100),
    direction,
  };
}

/**
 * Merge overdue vaccinations and recovery-attention dogs into one urgency-sorted list.
 * Never copies personal contact fields such as guardian_phone.
 * @param {Array} overdueList
 * @param {Array} recoveryList
 * @returns {Array<{ key: string, kind: 'vaccination' | 'recovery', dog_id: number, dog_code: string, area_name: string, area_color_hex: string, detail: string, days: number }>}
 */
export function buildNeedsAttentionItems(overdueList = [], recoveryList = []) {
  const vaxItems = (Array.isArray(overdueList) ? overdueList : []).map((item) => ({
    key: `vax-${item.id}`,
    kind: 'vaccination',
    dog_id: item.dog_id,
    dog_code: item.dog_code,
    area_name: item.area_name,
    area_color_hex: item.area_color_hex,
    detail: item.vaccine_name || '',
    days: Math.abs(Number(item.days_until_due) || 0),
  }));

  const recoveryItems = (Array.isArray(recoveryList) ? recoveryList : []).map((item) => ({
    key: `rec-${item.dog_id}`,
    kind: 'recovery',
    dog_id: item.dog_id,
    dog_code: item.dog_code,
    area_name: item.area_name,
    area_color_hex: item.area_color_hex,
    detail: '',
    days: Number(item.days_in_recovery) || 0,
  }));

  return [...vaxItems, ...recoveryItems].sort((a, b) => b.days - a.days);
}
