<template>
  <!-- TEMPORARY DEV LANDING — replaced in P3a/P3b -->
  <div class="flex min-h-screen items-center justify-center bg-[var(--color-bg)] p-4">
    <AppCard class="w-full max-w-md" :title="$t('common.appName')">
      <p class="mt-0 mb-4 text-sm text-[var(--color-text-muted)]">
        {{ $t('auth.tempLandingNotice') }}
      </p>

      <div class="mb-5 space-y-2 rounded-lg bg-[var(--color-surface-subtle)] p-3.5 text-sm">
        <div>
          <span class="text-[var(--color-text-muted)]">{{ $t('auth.signedInAs') }}: </span>
          <strong class="text-[var(--color-ink-dark)]">{{ auth.user?.name }}</strong>
        </div>
        <div>
          <span class="text-[var(--color-text-muted)]">{{ $t('auth.roleLabel') }}: </span>
          <span class="font-medium text-[var(--color-ink-dark)]">{{ auth.role }}</span>
        </div>
      </div>

      <AppButton variant="secondary" class="w-full" @click="handleLogout">
        {{ $t('auth.signOut') }}
      </AppButton>
    </AppCard>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import AppButton from '@/components/base/AppButton.vue';
import AppCard from '@/components/base/AppCard.vue';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();

async function handleLogout() {
  auth.logout();
  await router.replace('/login');
}
</script>
