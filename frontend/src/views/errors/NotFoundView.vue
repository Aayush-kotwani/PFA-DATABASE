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
    <main class="flex-1 flex flex-col items-center justify-center text-center w-full max-w-xl my-auto py-8">
      <!-- 404 Illustration Circle -->
      <div class="w-44 h-44 sm:w-56 sm:h-56 rounded-full bg-[var(--color-surface-subtle)] border border-[var(--color-border)]/50 flex items-center justify-center mb-8 relative">
        <span class="absolute inset-3.5 rounded-full border border-dashed border-[var(--color-border)]/80 pointer-events-none" aria-hidden="true" />
        <svg viewBox="0 0 180 140" class="w-32 h-24 sm:w-40 sm:h-32" fill="none" aria-hidden="true">
          <!-- Ground line -->
          <line x1="22" y1="118" x2="158" y2="118" stroke="var(--color-border-control)" stroke-width="2" stroke-linecap="round" />
          <!-- Map pin with ? -->
          <path
            d="M64 110C64 110 38 82 38 58C38 43.64 49.64 32 64 32C78.36 32 90 43.64 90 58C90 82 64 110 64 110Z"
            stroke="var(--color-primary)"
            stroke-width="3"
            stroke-linejoin="round"
          />
          <circle cx="64" cy="58" r="14" stroke="var(--color-primary)" stroke-width="2" stroke-dasharray="3 3" opacity="0.65" />
          <text x="64" y="65" text-anchor="middle" font-size="18" font-weight="700" fill="var(--color-primary)">?</text>
          <!-- Minimalist standing dog outline -->
          <g stroke="var(--color-text-muted)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M106 96H134L142 80L150 82L147 92L139 98V117" />
            <path d="M106 96L100 84" />
            <path d="M108 96V117" />
            <path d="M115 102V117" />
            <path d="M132 102V117" />
            <path d="M140 80L138 73" />
          </g>
        </svg>
      </div>

      <h1 class="m-0 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
        {{ $t('errors.notFoundTitle') }}
      </h1>
      <p class="mt-3 text-base sm:text-lg text-[var(--color-text-muted)] max-w-md leading-relaxed">
        {{ $t('errors.notFoundDesc') }}
      </p>

      <div class="mt-7 w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
        <template v-if="auth.isAuthenticated">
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
            @click="goBackOrLogin"
          >
            <ArrowLeft class="w-4 h-4" aria-hidden="true" />
            <span>{{ $t('errors.goBack') }}</span>
          </AppButton>
        </template>
        <template v-else>
          <AppButton
            variant="primary"
            class="w-full sm:w-auto sm:min-w-[210px] min-h-[48px] rounded-xl text-sm sm:text-base font-semibold"
            @click="router.push('/login')"
          >
            <User class="w-4 h-4" aria-hidden="true" />
            <span>{{ $t('errors.goToLogin') }}</span>
          </AppButton>
        </template>
      </div>
    </main>

    <!-- Bottom Footer -->
    <footer class="pb-2 text-xs font-medium text-[var(--color-text-muted)]">
      {{ $t('errors.footerBrand') }}
    </footer>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { ArrowLeft, Home, ShieldCheck, User } from 'lucide-vue-next';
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
