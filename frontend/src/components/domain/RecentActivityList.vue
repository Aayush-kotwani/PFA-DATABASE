<script setup>
import { useI18n } from 'vue-i18n';
import AppCard from '@/components/base/AppCard.vue';
import AppSkeleton from '@/components/base/AppSkeleton.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import ErrorState from '@/components/base/ErrorState.vue';

defineProps({
  items: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  error: { type: Boolean, default: false },
});

const emit = defineEmits(['retry']);
const { t } = useI18n();

function actionClass(action) {
  const map = {
    create: 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]',
    delete: 'bg-[var(--color-danger-bg)] text-[var(--color-danger-text)]',
    update: 'bg-[var(--color-info-bg)] text-[var(--color-info-text)]',
  };
  return map[action] || 'bg-[var(--color-surface-subtle)] text-[var(--color-text-secondary)]';
}

function formatTimestamp(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString();
}
</script>

<template>
  <AppCard data-testid="recent-activity-card" :title="t('dashboard.recentActivityTitle')">
    <div v-if="loading" class="space-y-3">
      <AppSkeleton height="44px" />
      <AppSkeleton height="44px" />
      <AppSkeleton height="44px" />
    </div>

    <ErrorState v-else-if="error" @retry="emit('retry')" />

    <ul v-else-if="items.length > 0" class="divide-y divide-[var(--color-border)] m-0 p-0 list-none">
      <li
        v-for="entry in items"
        :key="entry.id"
        class="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-sm"
      >
        <div class="min-w-0 space-y-1">
          <div class="flex items-center gap-2 flex-wrap">
            <span
              class="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase"
              :class="actionClass(entry.action)"
            >
              {{ entry.action }}
            </span>
            <span class="font-mono text-xs font-medium text-[var(--color-text-primary)]">
              {{ entry.table_name }} #{{ entry.record_id }}
            </span>
          </div>
          <p class="m-0 text-xs text-[var(--color-text-muted)] truncate">
            {{ entry.user_name || t('dashboard.systemUser') }}
          </p>
        </div>

        <span class="text-xs text-[var(--color-text-muted)] shrink-0 text-right">
          {{ formatTimestamp(entry.created_at) }}
        </span>
      </li>
    </ul>

    <EmptyState v-else :title="t('dashboard.recentActivityEmpty')" />
  </AppCard>
</template>
