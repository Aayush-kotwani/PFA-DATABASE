<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-[var(--color-bg)] px-4 py-8">
    <div class="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 md:p-8 text-center shadow-[var(--shadow-sm)]">
      <!-- PFA Crest -->
      <div class="mb-5 flex flex-col items-center">
        <div
          class="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary)] text-white"
        >
          <ShieldCheck class="h-5 w-5" :stroke-width="1.75" aria-hidden="true" />
        </div>
        <span class="mt-1.5 text-xs font-semibold text-[var(--color-ink-dark)]">
          {{ $t('common.appName') }}
        </span>
      </div>

      <!-- Calm 404 SVG Illustration -->
      <div class="mx-auto mb-5 flex h-36 w-36 items-center justify-center rounded-full bg-[var(--color-primary-tint)]">
        <svg viewBox="0 0 120 120" class="h-24 w-24" fill="none" aria-hidden="true">
          <circle cx="60" cy="60" r="46" stroke="var(--color-primary-on-tint)" stroke-width="2" stroke-dasharray="6 6" opacity="0.45" />
          <text x="60" y="68" text-anchor="middle" font-size="28" font-weight="600" fill="var(--color-primary-on-tint)">404</text>
        </svg>
      </div>

      <h1 class="m-0 text-2xl font-semibold text-[var(--color-ink-dark)]">
        {{ $t('errors.notFoundTitle') }}
      </h1>
      <p class="mt-2 mb-6 text-sm text-[var(--color-text-muted)]">
        {{ $t('errors.notFoundDesc') }}
      </p>

      <div class="flex flex-col gap-3">
        <template v-if="auth.isAuthenticated">
          <AppButton variant="primary" class="w-full" @click="router.push('/')">
            {{ $t('errors.goToDashboard') }}
          </AppButton>
          <AppButton variant="secondary" class="w-full" @click="goBackOrLogin">
            {{ $t('errors.goBack') }}
          </AppButton>
        </template>
        <template v-else>
          <AppButton variant="primary" class="w-full" @click="router.push('/login')">
            {{ $t('errors.goToLogin') }}
          </AppButton>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { ShieldCheck } from 'lucide-vue-next';
import AppButton from '@/components/base/AppButton.vue';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const auth = useAuthStore();

function goBackOrLogin() {
  if (typeof window !== 'undefined' && window.history.length > 1) {
    router.back();
  } else {
    router.push('/login');
  }
}
</script>
