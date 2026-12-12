<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { ChevronDown, ChevronUp } from 'lucide-vue-next';
import AuditChangesViewer from '@/components/domain/admin/AuditChangesViewer.vue';

defineProps({
  items: { type: Array, required: true },
});

const { t } = useI18n();
const expandedIds = ref({});

function toggleExpand(id) {
  expandedIds.value[id] = !expandedIds.value[id];
}

function actionBadgeClass(action) {
  if (action === 'create') return 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]';
  if (action === 'update') return 'bg-[var(--color-info-bg)] text-[var(--color-info-text)]';
  if (action === 'delete') return 'bg-[var(--color-danger-bg)] text-[var(--color-danger-text)]';
  return 'bg-[var(--color-warning-bg)] text-[var(--color-warning-text)]';
}

function formatTimestamp(iso) {
  if (!iso) return '—';
  return String(iso).replace('T', ' ').slice(0, 19);
}
</script>

<template>
  <div>
    <!-- Desktop Table (>= 1024px) -->
    <div
      data-testid="audit-table-wrap"
      class="hidden lg:block overflow-x-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]"
    >
      <table class="w-full border-collapse text-left text-base lg:text-[17px]">
        <thead>
          <tr class="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-sm lg:text-[15px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
            <th scope="col" class="px-4 py-3">{{ t('adminAudit.colTimestamp') }}</th>
            <th scope="col" class="px-4 py-3">{{ t('adminAudit.colActor') }}</th>
            <th scope="col" class="px-4 py-3">{{ t('adminAudit.colAction') }}</th>
            <th scope="col" class="px-4 py-3">{{ t('adminAudit.colTarget') }}</th>
            <th scope="col" class="px-4 py-3 text-right">{{ t('adminAudit.colDetails') }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[var(--color-border)]">
          <template v-for="entry in items" :key="entry.id">
            <tr :data-testid="`audit-row-${entry.id}`" class="hover:bg-[var(--color-surface-subtle)] transition-colors">
              <td class="px-4 py-3 text-sm lg:text-base text-[var(--color-text-muted)] tabular-nums">
                {{ formatTimestamp(entry.created_at) }}
              </td>
              <td class="px-4 py-3 font-medium text-[var(--color-text-primary)]">
                {{ entry.user_name || t('adminAudit.systemActor') }}
              </td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center rounded-full px-3.5 py-1.5 text-sm font-semibold uppercase" :class="actionBadgeClass(entry.action)">
                  {{ entry.action }}
                </span>
              </td>
              <td class="px-4 py-3 font-mono text-sm lg:text-base text-[var(--color-text-secondary)]">
                {{ entry.table_name }} #{{ entry.record_id }}
              </td>
              <td class="px-4 py-3 text-right">
                <button
                  type="button"
                  :data-testid="`audit-toggle-${entry.id}`"
                  :aria-expanded="Boolean(expandedIds[entry.id])"
                  class="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)]"
                  @click="toggleExpand(entry.id)"
                >
                  <span>{{ expandedIds[entry.id] ? t('adminAudit.hideDetails') : t('adminAudit.showDetails') }}</span>
                  <ChevronUp v-if="expandedIds[entry.id]" class="w-4 h-4" aria-hidden="true" />
                  <ChevronDown v-else class="w-4 h-4" aria-hidden="true" />
                </button>
              </td>
            </tr>
            <tr v-if="expandedIds[entry.id]" :data-testid="`audit-details-row-${entry.id}`">
              <td colspan="5" class="px-4 py-3 bg-[var(--color-surface)]">
                <AuditChangesViewer :changes="entry.changes" />
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <!-- Mobile Cards (< 1024px) -->
    <div data-testid="audit-cards-list" class="grid grid-cols-1 gap-3 lg:hidden">
      <article
        v-for="entry in items"
        :key="`card-${entry.id}`"
        :data-testid="`audit-card-${entry.id}`"
        class="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-xs)] space-y-3"
      >
        <div class="flex items-start justify-between gap-2">
          <div>
            <p class="m-0 text-sm font-semibold text-[var(--color-text-primary)]">
              {{ entry.user_name || t('adminAudit.systemActor') }}
            </p>
            <p class="m-0 text-xs text-[var(--color-text-muted)] tabular-nums">
              {{ formatTimestamp(entry.created_at) }}
            </p>
          </div>
          <span class="shrink-0 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase" :class="actionBadgeClass(entry.action)">
            {{ entry.action }}
          </span>
        </div>

        <div class="flex items-center justify-between gap-2">
          <span class="font-mono text-xs text-[var(--color-text-secondary)]">
            {{ entry.table_name }} #{{ entry.record_id }}
          </span>
          <button
            type="button"
            :aria-expanded="Boolean(expandedIds[entry.id])"
            class="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-text-primary)]"
            @click="toggleExpand(entry.id)"
          >
            <span>{{ expandedIds[entry.id] ? t('adminAudit.hideDetails') : t('adminAudit.showDetails') }}</span>
            <ChevronUp v-if="expandedIds[entry.id]" class="w-3.5 h-3.5" aria-hidden="true" />
            <ChevronDown v-else class="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <AuditChangesViewer v-if="expandedIds[entry.id]" :changes="entry.changes" />
      </article>
    </div>
  </div>
</template>
