import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuery } from '@tanstack/vue-query';
import { getAuditLogs } from '@/api/audit';
import { getUsers } from '@/api/users';
import { usePermissions } from '@/composables/usePermissions';
import { AUDIT_ACTIONS, AUDIT_TABLE_NAMES } from '@/utils/constants';

const DEFAULT_PER_PAGE = 20;

function parsePage(value) {
  const num = Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(num) && num >= 1 ? num : 1;
}

function readFiltersFromQuery(query) {
  const action = typeof query.action === 'string' && AUDIT_ACTIONS.includes(query.action) ? query.action : '';
  const table_name =
    typeof query.table_name === 'string' && AUDIT_TABLE_NAMES.includes(query.table_name) ? query.table_name : '';
  return {
    user_id: typeof query.user_id === 'string' ? query.user_id : '',
    action,
    table_name,
    record_id: typeof query.record_id === 'string' ? query.record_id : '',
    date_from: typeof query.date_from === 'string' ? query.date_from : '',
    date_to: typeof query.date_to === 'string' ? query.date_to : '',
  };
}

/**
 * URL-synced Vue Query composable for Admin Audit Log (/admin/audit).
 * Only issues API calls when usePermissions().canViewAuditLogs is true and date range is valid.
 */
export function useAuditLogs() {
  const route = useRoute();
  const router = useRouter();
  const { canViewAuditLogs } = usePermissions();

  const filters = reactive(readFiltersFromQuery(route.query));
  const page = ref(parsePage(route.query.page));
  const perPage = ref(DEFAULT_PER_PAGE);

  const hasInvalidDateRange = computed(
    () => Boolean(filters.date_from && filters.date_to && filters.date_from > filters.date_to),
  );

  function syncUrl(nextPage = page.value) {
    const query = {};
    for (const [key, val] of Object.entries(filters)) {
      if (String(val || '').trim() !== '') query[key] = String(val).trim();
    }
    if (nextPage > 1) query.page = String(nextPage);
    router.replace({ query });
  }

  watch(
    () => route.query,
    (nextQuery) => {
      const parsed = readFiltersFromQuery(nextQuery);
      for (const key of Object.keys(parsed)) {
        if (filters[key] !== parsed[key]) filters[key] = parsed[key];
      }
      const nextPage = parsePage(nextQuery.page);
      if (page.value !== nextPage) page.value = nextPage;
    },
  );

  function setFilter(key, value) {
    filters[key] = value;
    page.value = 1;
    syncUrl(1);
  }

  function setPage(nextPage) {
    const safePage = Math.max(1, nextPage);
    page.value = safePage;
    syncUrl(safePage);
  }

  function clearFilters() {
    filters.user_id = '';
    filters.action = '';
    filters.table_name = '';
    filters.record_id = '';
    filters.date_from = '';
    filters.date_to = '';
    page.value = 1;
    syncUrl(1);
  }

  const usersQuery = useQuery({
    queryKey: ['users', 'audit-filter'],
    queryFn: () => getUsers({ page: 1, per_page: 100 }),
    enabled: canViewAuditLogs,
  });

  const auditQuery = useQuery({
    queryKey: computed(() => [
      'audit-logs',
      {
        page: page.value,
        per_page: perPage.value,
        user_id: filters.user_id || undefined,
        action: filters.action || undefined,
        table_name: filters.table_name || undefined,
        record_id: filters.record_id || undefined,
        date_from: filters.date_from || undefined,
        date_to: filters.date_to || undefined,
      },
    ]),
    queryFn: () =>
      getAuditLogs({
        page: page.value,
        per_page: perPage.value,
        user_id: filters.user_id,
        action: filters.action,
        table_name: filters.table_name,
        record_id: filters.record_id,
        date_from: filters.date_from,
        date_to: filters.date_to,
      }),
    enabled: computed(() => canViewAuditLogs.value && !hasInvalidDateRange.value),
  });

  const items = computed(() => auditQuery.data.value?.items || []);
  const total = computed(() => auditQuery.data.value?.total ?? 0);
  const users = computed(() => usersQuery.data.value?.items || []);

  return {
    filters,
    page,
    perPage,
    hasInvalidDateRange,
    setFilter,
    setPage,
    clearFilters,
    auditQuery,
    items,
    total,
    users,
  };
}
