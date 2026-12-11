<script setup>
import { computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useQuery } from '@tanstack/vue-query';
import { Calendar, LogOut, Mail, ShieldCheck, UserRound } from 'lucide-vue-next';
import { getMe } from '@/api/auth';
import { useAuthStore } from '@/stores/auth';
import AppButton from '@/components/base/AppButton.vue';
import AppSkeleton from '@/components/base/AppSkeleton.vue';
import ErrorState from '@/components/base/ErrorState.vue';
import AppearanceSettings from '@/components/domain/AppearanceSettings.vue';
import ChangePasswordCard from '@/components/domain/ChangePasswordCard.vue';

const { t, locale } = useI18n();
const router = useRouter();
const authStore = useAuthStore();

const meQuery = useQuery({
  queryKey: ['auth', 'me'],
  queryFn: getMe,
});

watch(
  () => meQuery.data.value,
  (fresh) => {
    if (fresh && authStore.token) {
      authStore.setAuth(authStore.token, fresh);
    }
  },
);

const profile = computed(() => meQuery.data.value || authStore.user || null);

const createdDate = computed(() => {
  const raw = profile.value?.created_at;
  if (!raw) return '—';
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return String(raw);
  return dt.toLocaleDateString(locale.value === 'hi' ? 'hi-IN' : 'en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
});

async function handleSignOut() {
  authStore.logout();
  await router.replace('/login');
}
</script>

<template>
  <div class="space-y-5">
    <header class="space-y-1.5">
      <h1 class="m-0 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-ink-dark)]">
        {{ t('profile.title') }}
      </h1>
      <p class="m-0 text-base sm:text-lg text-[var(--color-text-muted)]">
        {{ t('profile.subtitle') }}
      </p>
    </header>

    <div v-if="meQuery.isPending.value && !profile" data-testid="profile-loading" class="space-y-4">
      <AppSkeleton height="140px" />
      <AppSkeleton height="260px" />
    </div>

    <ErrorState
      v-else-if="meQuery.isError.value && !profile"
      data-testid="profile-error"
      :message="meQuery.error.value?.message || t('errors.serverErrorDesc')"
      :loading="meQuery.isFetching.value"
      @retry="meQuery.refetch()"
    />

    <template v-else-if="profile">
      <!-- User Info Card -->
      <section
        data-testid="profile-info-card"
        class="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div class="flex items-start gap-3.5 min-w-0">
          <div class="w-12 h-12 rounded-xl bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)] flex items-center justify-center shrink-0">
            <UserRound class="w-6 h-6" aria-hidden="true" />
          </div>
          <div class="min-w-0 space-y-1.5">
            <div class="flex flex-wrap items-center gap-2">
              <h2 data-testid="profile-name" class="m-0 text-lg font-bold text-[var(--color-ink-dark)]">
                {{ profile.name }}
              </h2>
              <span
                data-testid="profile-role-badge"
                class="inline-flex items-center gap-1 rounded-full bg-[var(--color-primary-tint)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-primary-on-tint)] capitalize"
              >
                <ShieldCheck class="w-3.5 h-3.5" aria-hidden="true" />
                <span>{{ profile.role }}</span>
              </span>
              <span
                data-testid="profile-active-badge"
                class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
                :class="
                  profile.is_active
                    ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                    : 'bg-[var(--color-danger-bg)] text-[var(--color-danger-text)]'
                "
              >
                {{ profile.is_active ? t('areas.activeBadge') : t('areas.inactiveBadge') }}
              </span>
            </div>

            <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--color-text-secondary)]">
              <span data-testid="profile-email" class="inline-flex items-center gap-1.5">
                <Mail class="w-3.5 h-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
                <span>{{ profile.email }}</span>
              </span>
              <span data-testid="profile-created-at" class="inline-flex items-center gap-1.5">
                <Calendar class="w-3.5 h-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
                <span>{{ t('profile.memberSince', { date: createdDate }) }}</span>
              </span>
            </div>
          </div>
        </div>

        <AppButton
          variant="secondary"
          data-testid="profile-signout-btn"
          class="shrink-0"
          @click="handleSignOut"
        >
          <LogOut class="w-4 h-4" aria-hidden="true" />
          <span>{{ t('auth.signOut') }}</span>
        </AppButton>
      </section>

      <!-- Change Password + Appearance Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <ChangePasswordCard />
        <AppearanceSettings />
      </div>
    </template>
  </div>
</template>
