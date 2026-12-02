<script setup>
import { useI18n } from 'vue-i18n';
import AppCard from '@/components/base/AppCard.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import AreaChip from '@/components/domain/AreaChip.vue';

defineProps({
  items: {
    type: Array,
    default: () => [],
  },
});

const { t } = useI18n();
</script>

<template>
  <AppCard data-testid="needs-attention-card" :title="t('dashboard.needsAttentionTitle')">
    <ul v-if="items.length > 0" class="divide-y divide-[var(--color-border)] m-0 p-0 list-none">
      <li
        v-for="item in items"
        :key="item.key"
        class="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
      >
        <div class="min-w-0 space-y-1">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="font-mono text-sm font-semibold text-[var(--color-text-primary)]">
              {{ item.dog_code }}
            </span>
            <AreaChip :name="item.area_name" :color-hex="item.area_color_hex" />
          </div>

          <div class="flex items-center gap-2 flex-wrap text-xs">
            <span
              class="inline-flex items-center rounded-full px-2 py-0.5 font-semibold"
              :class="
                item.kind === 'vaccination'
                  ? 'bg-[var(--color-danger-bg)] text-[var(--color-danger-text)]'
                  : 'bg-[var(--color-warning-bg)] text-[var(--color-warning-text)]'
              "
            >
              {{
                item.kind === 'vaccination'
                  ? t('dashboard.overdueDaysBadge', { days: item.days })
                  : t('dashboard.recoveryDaysBadge', { days: item.days })
              }}
            </span>
            <span class="text-[var(--color-text-muted)]">
              {{ item.detail || t('dashboard.recoveryReleaseNote') }}
            </span>
          </div>
        </div>

        <RouterLink
          :to="`/dogs/${item.dog_id}`"
          class="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 rounded-lg border border-[var(--color-border)] text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)] shrink-0"
        >
          {{ t('dashboard.viewDog') }}
        </RouterLink>
      </li>
    </ul>

    <EmptyState
      v-else
      :title="t('dashboard.needsAttentionEmpty')"
      :description="t('dashboard.needsAttentionEmptyDesc')"
    />
  </AppCard>
</template>
