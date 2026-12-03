<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';

const props = defineProps({
  page: { type: Number, required: true },
  perPage: { type: Number, required: true },
  total: { type: Number, required: true },
});

const emit = defineEmits(['update:page']);
const { t } = useI18n();

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.perPage)));
const startItem = computed(() => (props.total === 0 ? 0 : (props.page - 1) * props.perPage + 1));
const endItem = computed(() => Math.min(props.total, props.page * props.perPage));
</script>

<template>
  <div
    data-testid="pagination-bar"
    class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2"
  >
    <p class="m-0 text-xs text-[var(--color-text-muted)]">
      {{ t('dogs.showingRange', { start: startItem, end: endItem, total }) }}
    </p>

    <div class="flex items-center gap-2">
      <button
        type="button"
        data-testid="pagination-prev"
        :disabled="page <= 1"
        class="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-xs font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-50 disabled:cursor-not-allowed"
        @click="emit('update:page', page - 1)"
      >
        <ChevronLeft class="w-4 h-4" aria-hidden="true" />
        <span>{{ t('dogs.prevPage') }}</span>
      </button>

      <span class="text-xs font-medium text-[var(--color-text-secondary)] px-2">
        {{ page }} / {{ totalPages }}
      </span>

      <button
        type="button"
        data-testid="pagination-next"
        :disabled="page >= totalPages"
        class="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-xs font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-50 disabled:cursor-not-allowed"
        @click="emit('update:page', page + 1)"
      >
        <span>{{ t('dogs.nextPage') }}</span>
        <ChevronRight class="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>
