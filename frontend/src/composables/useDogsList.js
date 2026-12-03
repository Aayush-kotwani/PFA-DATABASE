import { computed, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuery } from '@tanstack/vue-query';
import { getDogs } from '@/api/dogs';
import { getAreas } from '@/api/areas';

const DEFAULT_PER_PAGE = 20;

function parsePositiveInt(value, fallback) {
  const num = Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(num) && num >= 1 ? num : fallback;
}

/**
 * URL-synced Vue Query composable for the Dog Directory (/dogs).
 */
export function useDogsList() {
  const route = useRoute();
  const router = useRouter();

  const searchInput = ref(typeof route.query.search === 'string' ? route.query.search : '');
  const debouncedSearch = ref(searchInput.value.trim());
  const areaId = ref(typeof route.query.area_id === 'string' ? route.query.area_id : '');
  const status = ref(typeof route.query.status === 'string' ? route.query.status : '');
  const sex = ref(typeof route.query.sex === 'string' ? route.query.sex : '');
  const createdFrom = ref(
    typeof route.query.created_from === 'string' ? route.query.created_from : '',
  );
  const createdTo = ref(typeof route.query.created_to === 'string' ? route.query.created_to : '');
  const page = ref(parsePositiveInt(route.query.page, 1));
  const perPage = ref(parsePositiveInt(route.query.per_page, DEFAULT_PER_PAGE));

  let searchTimer = null;

  function buildRouteQuery(overrides = {}) {
    const state = {
      search: debouncedSearch.value,
      area_id: areaId.value,
      status: status.value,
      sex: sex.value,
      created_from: createdFrom.value,
      created_to: createdTo.value,
      page: page.value,
      per_page: perPage.value,
      ...overrides,
    };

    const query = {};
    if (state.search) query.search = state.search;
    if (state.area_id) query.area_id = String(state.area_id);
    if (state.status) query.status = state.status;
    if (state.sex) query.sex = state.sex;
    if (state.created_from) query.created_from = state.created_from;
    if (state.created_to) query.created_to = state.created_to;
    if (state.page > 1) query.page = String(state.page);
    if (state.per_page !== DEFAULT_PER_PAGE) query.per_page = String(state.per_page);
    return query;
  }

  function syncUrl(overrides = {}) {
    router.replace({ query: buildRouteQuery(overrides) });
  }

  watch(
    () => route.query,
    (q) => {
      const nextSearch = typeof q.search === 'string' ? q.search : '';
      if (nextSearch !== debouncedSearch.value) {
        searchInput.value = nextSearch;
        debouncedSearch.value = nextSearch.trim();
      }
      areaId.value = typeof q.area_id === 'string' ? q.area_id : '';
      status.value = typeof q.status === 'string' ? q.status : '';
      sex.value = typeof q.sex === 'string' ? q.sex : '';
      createdFrom.value = typeof q.created_from === 'string' ? q.created_from : '';
      createdTo.value = typeof q.created_to === 'string' ? q.created_to : '';
      page.value = parsePositiveInt(q.page, 1);
      perPage.value = parsePositiveInt(q.per_page, DEFAULT_PER_PAGE);
    },
  );

  watch(searchInput, (val) => {
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      const trimmed = val.trim();
      if (trimmed !== debouncedSearch.value) {
        debouncedSearch.value = trimmed;
        page.value = 1;
        syncUrl({ search: trimmed, page: 1 });
      }
    }, 250);
  });

  onUnmounted(() => {
    if (searchTimer) clearTimeout(searchTimer);
  });

  function setFilter(field, value) {
    const strVal = value == null ? '' : String(value);
    if (field === 'area_id') areaId.value = strVal;
    if (field === 'status') status.value = strVal;
    if (field === 'sex') sex.value = strVal;
    if (field === 'created_from') createdFrom.value = strVal;
    if (field === 'created_to') createdTo.value = strVal;
    page.value = 1;
    syncUrl({ [field]: strVal, page: 1 });
  }

  function setPage(nextPage) {
    const safePage = Math.max(1, Number(nextPage) || 1);
    page.value = safePage;
    syncUrl({ page: safePage });
  }

  function clearFilters() {
    if (searchTimer) clearTimeout(searchTimer);
    searchInput.value = '';
    debouncedSearch.value = '';
    areaId.value = '';
    status.value = '';
    sex.value = '';
    createdFrom.value = '';
    createdTo.value = '';
    page.value = 1;
    router.replace({ query: {} });
  }

  const dateRangeInvalid = computed(
    () => Boolean(createdFrom.value && createdTo.value && createdFrom.value > createdTo.value),
  );

  const hasActiveFilters = computed(() =>
    Boolean(
      debouncedSearch.value ||
        areaId.value ||
        status.value ||
        sex.value ||
        createdFrom.value ||
        createdTo.value,
    ),
  );

  const queryParams = computed(() => ({
    search: debouncedSearch.value,
    area_id: areaId.value ? Number(areaId.value) : undefined,
    status: status.value,
    sex: sex.value,
    created_from: createdFrom.value,
    created_to: createdTo.value,
    page: page.value,
    per_page: perPage.value,
  }));

  const dogsQuery = useQuery({
    queryKey: ['dogs', 'list', queryParams],
    queryFn: () => getDogs(queryParams.value),
    enabled: computed(() => !dateRangeInvalid.value),
  });

  const areasQuery = useQuery({
    queryKey: ['areas', 'list', 100],
    queryFn: () => getAreas({ per_page: 100 }),
  });

  return {
    searchInput,
    areaId,
    status,
    sex,
    createdFrom,
    createdTo,
    page,
    perPage,
    dateRangeInvalid,
    hasActiveFilters,
    dogsQuery,
    areasQuery,
    setFilter,
    setPage,
    clearFilters,
  };
}
