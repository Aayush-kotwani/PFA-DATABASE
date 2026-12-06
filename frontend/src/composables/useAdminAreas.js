import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
import { createArea, deactivateArea, getAreas, updateArea } from '@/api/areas';

export const ADMIN_AREA_FILTERS = ['all', 'active', 'inactive'];
const DEFAULT_PER_PAGE = 20;

function parseStatusFilter(value) {
  if (value === 'true' || value === 'active') return 'active';
  if (value === 'false' || value === 'inactive') return 'inactive';
  return 'all';
}

function parsePage(value) {
  const num = Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(num) && num >= 1 ? num : 1;
}

function toIsActiveParam(statusFilter) {
  if (statusFilter === 'active') return true;
  if (statusFilter === 'inactive') return false;
  return undefined;
}

/**
 * URL-synced Vue Query composable for Admin Area Setup & Colours (/admin/areas).
 */
export function useAdminAreas() {
  const route = useRoute();
  const router = useRouter();
  const queryClient = useQueryClient();

  const statusFilter = ref(parseStatusFilter(route.query.is_active));
  const page = ref(parsePage(route.query.page));
  const perPage = ref(DEFAULT_PER_PAGE);

  function syncUrl(nextStatus = statusFilter.value, nextPage = page.value) {
    const query = {};
    if (nextStatus === 'active') query.is_active = 'true';
    else if (nextStatus === 'inactive') query.is_active = 'false';
    if (nextPage > 1) query.page = String(nextPage);
    router.replace({ query });
  }

  watch(
    () => [route.query.is_active, route.query.page],
    ([nextActive, nextPage]) => {
      const parsedStatus = parseStatusFilter(nextActive);
      if (parsedStatus !== statusFilter.value) statusFilter.value = parsedStatus;
      const parsedPage = parsePage(nextPage);
      if (parsedPage !== page.value) page.value = parsedPage;
    },
  );

  function setStatusFilter(nextStatus) {
    if (!ADMIN_AREA_FILTERS.includes(nextStatus) || nextStatus === statusFilter.value) return;
    statusFilter.value = nextStatus;
    page.value = 1;
    syncUrl(nextStatus, 1);
  }

  function setPage(nextPage) {
    const safePage = Math.max(1, nextPage);
    page.value = safePage;
    syncUrl(statusFilter.value, safePage);
  }

  const areasQuery = useQuery({
    queryKey: computed(() => [
      'areas',
      'admin',
      { is_active: toIsActiveParam(statusFilter.value), page: page.value, per_page: perPage.value },
    ]),
    queryFn: () => {
      const params = { page: page.value, per_page: perPage.value };
      const isActive = toIsActiveParam(statusFilter.value);
      if (isActive !== undefined) params.is_active = isActive;
      return getAreas(params);
    },
  });

  const items = computed(() => areasQuery.data.value?.items || []);
  const total = computed(() => areasQuery.data.value?.total ?? 0);

  async function invalidateAreasAndDashboard() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['areas'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ]);
  }

  const createMutation = useMutation({
    mutationFn: (payload) => createArea(payload),
    onSuccess: invalidateAreasAndDashboard,
  });

  const updateMutation = useMutation({
    mutationFn: ({ areaId, payload }) => updateArea(areaId, payload),
    onSuccess: invalidateAreasAndDashboard,
  });

  const deactivateMutation = useMutation({
    mutationFn: (areaId) => deactivateArea(areaId),
    onSuccess: invalidateAreasAndDashboard,
  });

  return {
    statusFilter,
    page,
    perPage,
    setStatusFilter,
    setPage,
    areasQuery,
    items,
    total,
    createMutation,
    updateMutation,
    deactivateMutation,
  };
}
