import { computed } from 'vue';
import { useQuery } from '@tanstack/vue-query';
import { getDashboardStats } from '@/api/dashboard';
import { getDueVaccinations } from '@/api/vaccinations';
import { getRecentAuditLogs } from '@/api/audit';
import { usePermissions } from '@/composables/usePermissions';

/**
 * Vue Query data-fetching composable for the Dashboard view.
 * Gates `/api/audit-logs` strictly behind `usePermissions().isAdmin`.
 */
export function useDashboard() {
  const { isAdmin } = usePermissions();

  const statsQuery = useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: getDashboardStats,
  });

  const dueQuery = useQuery({
    queryKey: ['vaccinations', 'due', 30],
    queryFn: () => getDueVaccinations(30),
  });

  const auditQuery = useQuery({
    queryKey: ['audit-logs', 'recent', 5],
    queryFn: () => getRecentAuditLogs(5),
    enabled: isAdmin,
  });

  const isLoading = computed(
    () => statsQuery.isPending.value || dueQuery.isPending.value,
  );

  const isError = computed(
    () => statsQuery.isError.value || dueQuery.isError.value,
  );

  const errorMessage = computed(
    () =>
      statsQuery.error.value?.message ||
      dueQuery.error.value?.message ||
      '',
  );

  async function refetchAll() {
    const tasks = [statsQuery.refetch(), dueQuery.refetch()];
    if (isAdmin.value) {
      tasks.push(auditQuery.refetch());
    }
    await Promise.all(tasks);
  }

  return {
    isAdmin,
    statsQuery,
    dueQuery,
    auditQuery,
    isLoading,
    isError,
    errorMessage,
    refetchAll,
  };
}
