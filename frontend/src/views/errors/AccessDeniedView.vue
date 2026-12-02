<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-[var(--color-bg)] px-4 py-8">
    <div
      role="alert"
      class="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 md:p-8 text-center shadow-[var(--shadow-sm)]"
    >
      <div
        class="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full"
        :style="{
          backgroundColor: 'var(--color-warning-bg)',
          color: 'var(--color-warning-text)',
        }"
      >
        <ShieldAlert class="h-7 w-7" :stroke-width="1.5" aria-hidden="true" />
      </div>

      <h1 class="m-0 text-2xl font-semibold text-[var(--color-ink-dark)]">
        {{ $t('errors.accessDeniedTitle') }}
      </h1>
      <p class="mt-2 mb-4 text-sm text-[var(--color-text-muted)]">
        {{ $t('errors.accessDeniedDesc') }}
      </p>

      <div
        v-if="currentRoleLabel"
        class="mb-6 inline-flex items-center gap-2 rounded-full bg-[var(--color-surface-subtle)] px-3 py-1 text-xs font-medium text-[var(--color-text-secondary)]"
      >
        <span>{{ $t('errors.currentRole') }}:</span>
        <strong class="text-[var(--color-ink-dark)]">{{ currentRoleLabel }}</strong>
      </div>

      <div class="flex flex-col gap-3">
        <AppButton variant="primary" class="w-full" @click="router.push('/')">
          {{ $t('errors.goToDashboard') }}
        </AppButton>
        <AppButton variant="secondary" class="w-full" @click="router.push('/profile')">
          {{ $t('errors.goToProfile') }}
        </AppButton>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { ShieldAlert } from 'lucide-vue-next';
import AppButton from '@/components/base/AppButton.vue';
import { usePermissions } from '@/composables/usePermissions';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const auth = useAuthStore();
const { isAdmin, isVolunteer } = usePermissions();

const currentRoleLabel = computed(() => {
  if (isAdmin.value) return 'admin';
  if (isVolunteer.value) return 'volunteer';
  return auth.user?.role || '';
});
</script>
