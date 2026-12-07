<script setup>
import { useI18n } from 'vue-i18n';
import { History, RotateCcw } from 'lucide-vue-next';
import { useAuditLogs } from '@/composables/useAuditLogs';
import { AUDIT_ACTIONS, AUDIT_TABLE_NAMES } from '@/utils/constants';
import AppButton from '@/components/base/AppButton.vue';
import AppSkeleton from '@/components/base/AppSkeleton.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import ErrorState from '@/components/base/ErrorState.vue';
import PaginationBar from '@/components/base/PaginationBar.vue';
import AuditLogList from '@/components/domain/admin/AuditLogList.vue';

const { t } = useI18n();
const {
  filters,
  page,
  perPage,
  hasInvalidDateRange,
  setFilter,
  setPage,
  clearFilters,
  auditQuery,
  items,
  total,
  users,
} = useAuditLogs();
</script>

<template>
  <div class="space-y-5">
    <header class="space-y-1">
      <div class="flex flex-wrap items-center gap-2.5">
        <h1 class="m-0 text-2xl font-bold text-[var(--color-text-primary)]">
          {{ t('adminAudit.title') }}
        </h1>
        <span
          v-if="!auditQuery.isPending.value && !auditQuery.isError.value"
          data-testid="audit-total-pill"
          class="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--color-text-secondary)] tabular-nums"
        >
          <History class="w-3.5 h-3.5" aria-hidden="true" />
          <span>{{ t('adminAudit.totalCount', { count: total }) }}</span>
        </span>
      </div>
      <p class="m-0 text-sm text-[var(--color-text-muted)]">
        {{ t('adminAudit.subtitle') }}
      </p>
    </header>

    <!-- Filter Bar -->
    <section class="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-xs)] space-y-3">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div>
          <label for="audit-action-filter" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
            {{ t('adminAudit.actionLabel') }}
          </label>
          <select
            id="audit-action-filter"
            data-testid="audit-action-filter"
            :value="filters.action"
            class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]"
            @change="setFilter('action', $event.target.value)"
          >
            <option value="">{{ t('adminAudit.allActions') }}</option>
            <option v-for="act in AUDIT_ACTIONS" :key="act" :value="act">{{ act }}</option>
          </select>
        </div>

        <div>
          <label for="audit-user-filter" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
            {{ t('adminAudit.userLabel') }}
          </label>
          <select
            id="audit-user-filter"
            data-testid="audit-user-filter"
            :value="filters.user_id"
            class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]"
            @change="setFilter('user_id', $event.target.value)"
          >
            <option value="">{{ t('adminAudit.allUsers') }}</option>
            <option v-for="u in users" :key="u.id" :value="String(u.id)">{{ u.name }}</option>
          </select>
        </div>

        <div>
          <label for="audit-table-filter" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
            {{ t('adminAudit.tableLabel') }}
          </label>
          <select
            id="audit-table-filter"
            data-testid="audit-table-filter"
            :value="filters.table_name"
            class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]"
            @change="setFilter('table_name', $event.target.value)"
          >
            <option value="">{{ t('adminAudit.allTables') }}</option>
            <option v-for="tbl in AUDIT_TABLE_NAMES" :key="tbl" :value="tbl">{{ tbl }}</option>
          </select>
        </div>

        <div>
          <label for="audit-record-id-filter" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
            {{ t('adminAudit.recordIdLabel') }}
          </label>
          <input
            id="audit-record-id-filter"
            data-testid="audit-record-id-filter"
            type="number"
            min="0"
            :value="filters.record_id"
            :placeholder="t('adminAudit.recordIdPlaceholder')"
            class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]"
            @input="setFilter('record_id', $event.target.value)"
          />
        </div>

        <div>
          <label for="audit-date-from" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
            {{ t('adminAudit.dateFromLabel') }}
          </label>
          <input
            id="audit-date-from"
            data-testid="audit-date-from"
            type="date"
            :value="filters.date_from"
            class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]"
            @input="setFilter('date_from', $event.target.value)"
          />
        </div>

        <div>
          <label for="audit-date-to" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
            {{ t('adminAudit.dateToLabel') }}
          </label>
          <input
            id="audit-date-to"
            data-testid="audit-date-to"
            type="date"
            :value="filters.date_to"
            class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]"
            @input="setFilter('date_to', $event.target.value)"
          />
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <p
          v-if="hasInvalidDateRange"
          data-testid="audit-date-range-error"
          role="alert"
          class="m-0 rounded-lg bg-[var(--color-danger-bg)] px-3 py-1.5 text-xs font-medium text-[var(--color-danger-text)]"
        >
          {{ t('adminAudit.dateRangeError') }}
        </p>
        <span v-else />

        <AppButton data-testid="audit-clear-filters" variant="secondary" @click="clearFilters">
          <RotateCcw class="w-3.5 h-3.5" aria-hidden="true" />
          <span>{{ t('adminAudit.clearFilters') }}</span>
        </AppButton>
      </div>
    </section>

    <div v-if="auditQuery.isPending.value && !hasInvalidDateRange" data-testid="audit-loading" class="space-y-3">
      <AppSkeleton height="52px" />
      <AppSkeleton height="240px" />
    </div>

    <ErrorState
      v-else-if="auditQuery.isError.value"
      data-testid="audit-error"
      :message="auditQuery.error.value?.message || t('errors.serverErrorDesc')"
      :loading="auditQuery.isFetching.value"
      @retry="auditQuery.refetch()"
    />

    <EmptyState
      v-else-if="items.length === 0 && !hasInvalidDateRange"
      data-testid="audit-empty"
      :title="t('adminAudit.emptyTitle')"
      :description="t('adminAudit.emptyDesc')"
    />

    <template v-else-if="!hasInvalidDateRange">
      <AuditLogList :items="items" />
      <PaginationBar v-if="total > perPage" :page="page" :per-page="perPage" :total="total" @update:page="setPage" />
    </template>
  </div>
</template>
