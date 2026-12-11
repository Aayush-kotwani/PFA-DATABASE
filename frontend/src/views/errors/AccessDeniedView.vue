<template>
  <div class="min-h-screen flex flex-col items-center justify-between bg-[var(--color-bg)] px-6 py-8">
    <!-- Top Brand Crest -->
    <div class="pt-2 flex flex-col items-center">
      <ShieldCheck class="w-10 h-10 text-[var(--color-primary)]" :stroke-width="1.75" aria-hidden="true" />
      <span class="mt-1.5 text-sm font-bold tracking-wider text-[var(--color-text-primary)]">
        PFA
      </span>
    </div>

    <!-- Center Content -->
    <main
      role="alert"
      class="flex-1 flex flex-col items-center justify-center text-center w-full max-w-xl my-auto py-8"
    >
      <!-- 403 Shield + Padlock Illustration Circle -->
      <div class="w-44 h-44 sm:w-56 sm:h-56 rounded-full bg-[var(--color-surface-subtle)] border border-[var(--color-border)]/50 flex items-center justify-center mb-8 relative">
        <span class="absolute inset-3.5 rounded-full border border-dashed border-[var(--color-border)]/80 pointer-events-none" aria-hidden="true" />
        <svg viewBox="0 0 140 140" class="w-28 h-28 sm:w-36 sm:h-36" fill="none" aria-hidden="true">
          <!-- Shield outline -->
          <path
            d="M70 18L114 36V68C114 96 94 114 70 124C46 114 26 96 26 68V36L70 18Z"
            stroke="var(--color-primary)"
            stroke-width="3"
            stroke-linejoin="round"
          />
          <!-- Padlock inside shield -->
          <rect
            x="53"
            y="64"
            width="34"
            height="28"
            rx="5"
            stroke="var(--color-primary)"
            stroke-width="2.75"
          />
          <path
            d="M60 64V55C60 49.48 64.48 45 70 45C75.52 45 80 49.48 80 55V64"
            stroke="var(--color-primary)"
            stroke-width="2.75"
            stroke-linecap="round"
          />
          <circle cx="70" cy="78" r="2.75" fill="var(--color-primary)" />
        </svg>
      </div>

      <h1 class="m-0 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
        {{ $t('errors.accessDeniedTitle') }}
      </h1>
      <p class="mt-3 text-base sm:text-lg text-[var(--color-text-muted)] max-w-md leading-relaxed">
        {{ $t('errors.accessDeniedDesc') }}
      </p>

      <div
        v-if="currentRoleLabel"
        class="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-1.5 text-xs sm:text-sm font-medium text-[var(--color-text-secondary)]"
      >
        <span>{{ $t('errors.signedInAs') }}</span>
        <strong class="font-semibold text-[var(--color-text-primary)]">{{ currentRoleLabel }}</strong>
      </div>

      <div class="mt-7 w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
        <AppButton
          variant="primary"
          class="w-full sm:w-auto sm:min-w-[190px] min-h-[48px] rounded-xl text-sm sm:text-base font-semibold"
          @click="router.push('/')"
        >
          <Home class="w-4 h-4" aria-hidden="true" />
          <span>{{ $t('errors.goToDashboard') }}</span>
        </AppButton>
        <AppButton
          variant="secondary"
          class="w-full sm:w-auto sm:min-w-[190px] min-h-[48px] rounded-xl text-sm sm:text-base font-semibold"
          @click="router.push('/profile')"
        >
          <User class="w-4 h-4" aria-hidden="true" />
          <span>{{ $t('errors.goToProfile') }}</span>
        </AppButton>
      </div>
    </main>

    <!-- Bottom Footer -->
    <footer class="pb-2 text-xs font-medium text-[var(--color-text-muted)]">
      {{ $t('errors.footerBrand') }}
    </footer>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { Home, ShieldCheck, User } from 'lucide-vue-next';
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
