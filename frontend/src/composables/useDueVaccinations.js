import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuery, useQueryClient } from '@tanstack/vue-query';
import { getDueVaccinations } from '@/api/vaccinations';

export const DUE_DAY_WINDOWS = [7, 14, 30, 60, 90];
export const DUE_TABS = ['overdue', 'upcoming'];
const DEFAULT_DAYS = 30;
const DEFAULT_TAB = 'overdue';

function parseDays(value) {
  const num = Number.parseInt(String(value ?? ''), 10);
  return DUE_DAY_WINDOWS.includes(num) ? num : DEFAULT_DAYS;
}

function parseTab(value) {
  const s = String(value ?? '');
  return DUE_TABS.includes(s) ? s : DEFAULT_TAB;
}

/**
 * URL-synced Vue Query composable for Vaccinations Due & Overdue (/vaccinations/due).
 */
export function useDueVaccinations() {
  const route = useRoute();
  const router = useRouter();
  const queryClient = useQueryClient();

  const days = ref(parseDays(route.query.days));
  const activeTab = ref(parseTab(route.query.tab));

  function buildRouteQuery(overrides = {}) {
    const nextDays = overrides.days ?? days.value;
    const nextTab = overrides.tab ?? activeTab.value;
    const query = {};
    if (nextDays !== DEFAULT_DAYS) query.days = String(nextDays);
    if (nextTab !== DEFAULT_TAB) query.tab = nextTab;
    return query;
  }

  function syncUrl(overrides = {}) {
    router.replace({ query: buildRouteQuery(overrides) });
  }

  watch(
    () => route.query,
    (q) => {
      days.value = parseDays(q.days);
      activeTab.value = parseTab(q.tab);
    },
  );

  function setDays(nextDays) {
    const valid = parseDays(nextDays);
    if (valid === days.value) return;
    days.value = valid;
    syncUrl({ days: valid });
  }

  function setTab(nextTab) {
    const valid = parseTab(nextTab);
    if (valid === activeTab.value) return;
    activeTab.value = valid;
    syncUrl({ tab: valid });
  }

  const dueQuery = useQuery({
    queryKey: computed(() => ['vaccinations-due', days.value]),
    queryFn: () => getDueVaccinations(days.value),
  });

  const asOf = computed(() => dueQuery.data.value?.as_of || '');
  const overdue = computed(() => dueQuery.data.value?.overdue || []);
  const upcoming = computed(() => dueQuery.data.value?.upcoming || []);
  const activeItems = computed(() =>
    activeTab.value === 'overdue' ? overdue.value : upcoming.value,
  );

  function invalidateAfterRecord(dogId) {
    queryClient.invalidateQueries({ queryKey: ['vaccinations-due'] });
    queryClient.invalidateQueries({ queryKey: ['vaccinations', 'due'] });
    if (dogId !== undefined && dogId !== null) {
      queryClient.invalidateQueries({ queryKey: ['dog-vaccinations', dogId] });
      queryClient.invalidateQueries({ queryKey: ['dogs', 'vaccinations', String(dogId)] });
      queryClient.invalidateQueries({ queryKey: ['dogs', 'vaccinations', dogId] });
    }
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  }

  return {
    days,
    activeTab,
    setDays,
    setTab,
    dueQuery,
    asOf,
    overdue,
    upcoming,
    activeItems,
    invalidateAfterRecord,
  };
}
