import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuery } from '@tanstack/vue-query';
import { getAreas } from '@/api/areas';

export const AREA_STATUS_FILTERS = ['all', 'active', 'inactive'];
const DEFAULT_STATUS = 'all';
const DEFAULT_PER_PAGE = 100;

function parseStatusFilter(value) {
  if (value === 'true' || value === 'active') return 'active';
  if (value === 'false' || value === 'inactive') return 'inactive';
  return DEFAULT_STATUS;
}

function toIsActiveParam(statusFilter) {
  if (statusFilter === 'active') return true;
  if (statusFilter === 'inactive') return false;
  return undefined;
}

/**
 * URL-synced Vue Query composable for the read-only Area Directory (/areas).
 * Filters active/inactive areas via GET /api/areas and supports local text search.
 */
export function useAreas() {
  const route = useRoute();
  const router = useRouter();

  const statusFilter = ref(parseStatusFilter(route.query.is_active));
  const search = ref(typeof route.query.q === 'string' ? route.query.q : '');
  const viewMode = ref('cards');

  function syncUrl(nextStatus = statusFilter.value, nextSearch = search.value) {
    const query = {};
    if (nextStatus === 'active') query.is_active = 'true';
    else if (nextStatus === 'inactive') query.is_active = 'false';
    const trimmed = nextSearch.trim();
    if (trimmed) query.q = trimmed;
    router.replace({ query });
  }

  watch(
    () => [route.query.is_active, route.query.q],
    ([nextActive, nextQ]) => {
      const parsedStatus = parseStatusFilter(nextActive);
      if (parsedStatus !== statusFilter.value) {
        statusFilter.value = parsedStatus;
      }
      const parsedQ = typeof nextQ === 'string' ? nextQ : '';
      if (parsedQ !== search.value) {
        search.value = parsedQ;
      }
    },
  );

  function setStatusFilter(nextStatus) {
    if (!AREA_STATUS_FILTERS.includes(nextStatus) || nextStatus === statusFilter.value) return;
    statusFilter.value = nextStatus;
    syncUrl(nextStatus, search.value);
  }

  function setSearch(nextSearch) {
    search.value = nextSearch;
    syncUrl(statusFilter.value, nextSearch);
  }

  const areasQuery = useQuery({
    queryKey: computed(() => [
      'areas',
      'directory',
      { is_active: toIsActiveParam(statusFilter.value), per_page: DEFAULT_PER_PAGE },
    ]),
    queryFn: () => {
      const isActive = toIsActiveParam(statusFilter.value);
      const params = { page: 1, per_page: DEFAULT_PER_PAGE };
      if (isActive !== undefined) params.is_active = isActive;
      return getAreas(params);
    },
  });

  const allItems = computed(() => areasQuery.data.value?.items || []);
  const total = computed(() => areasQuery.data.value?.total ?? allItems.value.length);

  const filteredItems = computed(() => {
    const q = search.value.trim().toLowerCase();
    if (!q) return allItems.value;
    return allItems.value.filter((area) =>
      [area.name, area.short_code, area.ward_no, area.color_name, area.landmark, area.animal_lover_name]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q)),
    );
  });

  return {
    statusFilter,
    search,
    viewMode,
    setStatusFilter,
    setSearch,
    areasQuery,
    allItems,
    filteredItems,
    total,
  };
}
