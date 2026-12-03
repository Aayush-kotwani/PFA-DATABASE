<script setup>
import { useI18n } from 'vue-i18n';
import { CircleCheck, QrCode, Plus, Eye } from 'lucide-vue-next';

defineProps({
  dog: { type: Object, required: true },
});

const emit = defineEmits(['reset']);
const { t } = useI18n();
</script>

<template>
  <div
    data-testid="dog-saved-success"
    class="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center space-y-5 shadow-[var(--shadow-sm)]"
  >
    <div
      class="mx-auto w-14 h-14 rounded-full bg-[var(--color-success-bg)] text-[var(--color-success-text)] flex items-center justify-center"
    >
      <CircleCheck class="w-8 h-8" aria-hidden="true" />
    </div>

    <div class="space-y-1">
      <h3 class="m-0 text-xl font-bold text-[var(--color-text-primary)]">
        {{ t('addDog.savedTitle') }}
      </h3>
      <p class="m-0 text-sm text-[var(--color-text-muted)]">
        {{ t('addDog.savedDesc') }}
        <span data-testid="saved-dog-code" class="font-mono font-bold text-[var(--color-primary)]">
          {{ dog.dog_code }}
        </span>
      </p>
    </div>

    <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
      <RouterLink
        :to="`/dogs/${dog.id}`"
        class="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold hover:bg-[var(--color-primary-hover)]"
      >
        <Eye class="w-4 h-4" aria-hidden="true" />
        <span>{{ t('addDog.viewProfile') }}</span>
      </RouterLink>

      <RouterLink
        :to="`/dogs/${dog.id}/tag`"
        class="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg border border-[var(--color-border)] text-sm font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)]"
      >
        <QrCode class="w-4 h-4" aria-hidden="true" />
        <span>{{ t('addDog.printTag') }}</span>
      </RouterLink>

      <button
        type="button"
        data-testid="add-another-dog-btn"
        class="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg border border-[var(--color-border)] text-sm font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]"
        @click="emit('reset')"
      >
        <Plus class="w-4 h-4" aria-hidden="true" />
        <span>{{ t('addDog.addAnother') }}</span>
      </button>
    </div>
  </div>
</template>
