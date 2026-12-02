<template>
  <div
    role="alert"
    class="flex flex-col items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-10 text-center shadow-[var(--shadow-xs)]"
  >
    <div
      class="mb-3 grid h-12 w-12 place-items-center rounded-full"
      :style="{
        backgroundColor: 'var(--color-danger-bg)',
        color: 'var(--color-danger-text)',
      }"
    >
      <WifiOff class="h-6 w-6" :stroke-width="1.5" aria-hidden="true" />
    </div>

    <h2 class="m-0 text-base font-semibold text-[var(--color-ink-dark)]">
      {{ title || $t('errors.serverErrorTitle') }}
    </h2>
    <p class="mt-1.5 mb-0 max-w-md text-sm text-[var(--color-text-muted)]">
      {{ message || $t('errors.serverErrorDesc') }}
    </p>

    <div v-if="retryable" class="mt-5">
      <AppButton
        variant="primary"
        :loading="loading"
        :disabled="loading"
        @click="$emit('retry')"
      >
        {{ loading ? $t('errors.retrying') : $t('errors.tryAgain') }}
      </AppButton>
    </div>
  </div>
</template>

<script setup>
import { WifiOff } from 'lucide-vue-next';
import AppButton from './AppButton.vue';

defineProps({
  title: { type: String, default: '' },
  message: { type: String, default: '' },
  retryable: { type: Boolean, default: true },
  loading: { type: Boolean, default: false },
});

defineEmits(['retry']);
</script>
