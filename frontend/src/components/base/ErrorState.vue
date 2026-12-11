<template>
  <div
    role="alert"
    class="min-h-[420px] sm:min-h-[480px] w-full flex flex-col items-center justify-center px-6 py-12 text-center"
  >
    <!-- Soft-Tint Circular Illustration -->
    <div class="w-40 h-40 sm:w-48 sm:h-48 rounded-full bg-[var(--color-surface-subtle)] border border-[var(--color-border)]/50 flex items-center justify-center mb-7 relative">
      <span class="absolute inset-3.5 rounded-full border border-dashed border-[var(--color-border)]/80 pointer-events-none" aria-hidden="true" />
      <svg viewBox="0 0 140 140" class="w-28 h-28 sm:w-32 sm:h-32" fill="none" aria-hidden="true">
        <!-- Cloud / server outline -->
        <path
          d="M42 96H102C113.046 96 122 87.046 122 76C122 65.878 114.479 57.513 104.728 56.185C101.473 41.216 88.149 30 72.2 30C54.969 30 41 43.969 41 61.2C41 61.82 41.018 62.435 41.054 63.046C31.34 65.17 24 73.83 24 84.2C24 90.717 32.059 96 42 96Z"
          stroke="var(--color-primary)"
          stroke-width="3"
          stroke-linejoin="round"
        />
        <!-- Alert exclamation inside -->
        <line x1="72" y1="53" x2="72" y2="73" stroke="var(--color-danger-text)" stroke-width="3.25" stroke-linecap="round" />
        <circle cx="72" cy="83" r="2.75" fill="var(--color-danger-text)" />
        <!-- Ground line -->
        <line x1="26" y1="112" x2="114" y2="112" stroke="var(--color-border-control)" stroke-width="2" stroke-linecap="round" />
      </svg>
    </div>

    <h2 class="m-0 text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
      {{ title || $t('errors.serverErrorTitle') }}
    </h2>
    <p class="mt-3 mb-0 max-w-md text-base sm:text-lg text-[var(--color-text-muted)] leading-relaxed">
      {{ message || $t('errors.serverErrorDesc') }}
    </p>

    <div v-if="retryable" class="mt-7">
      <AppButton
        variant="primary"
        class="min-w-[190px] min-h-[48px] px-6 rounded-xl text-sm sm:text-base font-semibold"
        :loading="loading"
        :disabled="loading"
        @click="$emit('retry')"
      >
        <RotateCw v-if="!loading" class="w-4 h-4" aria-hidden="true" />
        <span>{{ loading ? $t('errors.retrying') : $t('errors.tryAgain') }}</span>
      </AppButton>
    </div>
  </div>
</template>

<script setup>
import { RotateCw } from 'lucide-vue-next';
import AppButton from './AppButton.vue';

defineProps({
  title: { type: String, default: '' },
  message: { type: String, default: '' },
  retryable: { type: Boolean, default: true },
  loading: { type: Boolean, default: false },
});

defineEmits(['retry']);
</script>
