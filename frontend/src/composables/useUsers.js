import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
import { createUser, getUsers, resetUserPassword, updateUser } from '@/api/users';

const DEFAULT_PER_PAGE = 20;

function parsePage(value) {
  const num = Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(num) && num >= 1 ? num : 1;
}

/**
 * URL-synced Vue Query composable for Admin User Management (/admin/users).
 */
export function useUsers() {
  const route = useRoute();
  const router = useRouter();
  const queryClient = useQueryClient();

  const page = ref(parsePage(route.query.page));
  const perPage = ref(DEFAULT_PER_PAGE);

  watch(
    () => route.query.page,
    (nextVal) => {
      const parsed = parsePage(nextVal);
      if (parsed !== page.value) {
        page.value = parsed;
      }
    },
  );

  function setPage(nextPage) {
    const safePage = Math.max(1, nextPage);
    page.value = safePage;
    const query = safePage > 1 ? { page: String(safePage) } : {};
    router.replace({ query });
  }

  const usersQuery = useQuery({
    queryKey: computed(() => ['users', { page: page.value, per_page: perPage.value }]),
    queryFn: () => getUsers({ page: page.value, per_page: perPage.value }),
  });

  const items = computed(() => usersQuery.data.value?.items || []);
  const total = computed(() => usersQuery.data.value?.total ?? 0);

  function invalidateUsers() {
    return queryClient.invalidateQueries({ queryKey: ['users'] });
  }

  const createMutation = useMutation({
    mutationFn: (payload) => createUser(payload),
    onSuccess: () => invalidateUsers(),
  });

  const updateMutation = useMutation({
    mutationFn: ({ userId, payload }) => updateUser(userId, payload),
    onSuccess: () => invalidateUsers(),
  });

  const resetPasswordMutation = useMutation({
    mutationFn: ({ userId, payload }) => resetUserPassword(userId, payload),
  });

  return {
    page,
    perPage,
    setPage,
    usersQuery,
    items,
    total,
    invalidateUsers,
    createMutation,
    updateMutation,
    resetPasswordMutation,
  };
}
