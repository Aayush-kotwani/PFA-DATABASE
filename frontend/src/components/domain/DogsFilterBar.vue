<script setup>
import { useI18n } from 'vue-i18n';
import { Search, X } from 'lucide-vue-next';
import { DOG_SEXES, DOG_STATUSES } from '@/utils/constants';

defineProps({
  search: { type: String, default: '' },
  areaId: { type: String, default: '' },
  status: { type: String, default: '' },
  sex: { type: String, default: '' },
  createdFrom: { type: String, default: '' },
  createdTo: { type: String, default: '' },
  areas: { type: Array, default: () => [] },
  dateRangeInvalid: { type: Boolean, default: false },
  hasActiveFilters: { type: Boolean, default: false },
});

const emit = defineEmits([
  'update:search',
  'filter',
  'clear',
]);

const { t } = useI18n();
</script>

<template>
  <section
    aria-label="Dog filters"
    class="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-4"
  >
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
      <!-- Search -->
      <div class="sm:col-span-2">
        <label
          for="dogs-search"
          class="block text-sm font-semibold text-[var(--color-text-secondary)] mb-1.5"
        >
          {{ t('dogs.searchLabel') }}
        </label>
        <div class="relative">
          <Search
            class="w-5 h-5 text-[var(--color-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="dogs-search"
            data-testid="dogs-search-input"
            type="search"
            :value="search"
            :placeholder="t('dogs.searchPlaceholder')"
            class="w-full min-h-[44px] pl-11 pr-3.5 rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base text-[var(--color-text-primary)] placeholder:text-[var(--color-text-placeholder)]"
            @input="emit('update:search', $event.target.value)"
          />
        </div>
      </div>

      <!-- Area -->
      <div>
        <label
          for="dogs-area"
          class="block text-sm font-semibold text-[var(--color-text-secondary)] mb-1.5"
        >
          {{ t('dogs.areaLabel') }}
        </label>
        <select
          id="dogs-area"
          data-testid="dogs-area-select"
          :value="areaId"
          class="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base text-[var(--color-text-primary)]"
          @change="emit('filter', 'area_id', $event.target.value)"
        >
          <option value="">{{ t('dogs.allAreas') }}</option>
          <option v-for="area in areas" :key="area.id" :value="String(area.id)">
            {{ area.name }} ({{ area.short_code }})
          </option>
        </select>
      </div>

      <!-- Status -->
      <div>
        <label
          for="dogs-status"
          class="block text-sm font-semibold text-[var(--color-text-secondary)] mb-1.5"
        >
          {{ t('dogs.statusLabel') }}
        </label>
        <select
          id="dogs-status"
          data-testid="dogs-status-select"
          :value="status"
          class="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base text-[var(--color-text-primary)]"
          @change="emit('filter', 'status', $event.target.value)"
        >
          <option value="">{{ t('dogs.allStatuses') }}</option>
          <option v-for="s in DOG_STATUSES" :key="s" :value="s">
            {{ t(`status.${s}`) }}
          </option>
        </select>
      </div>

      <!-- Sex -->
      <div>
        <label
          for="dogs-sex"
          class="block text-sm font-semibold text-[var(--color-text-secondary)] mb-1.5"
        >
          {{ t('dogs.sexLabel') }}
        </label>
        <select
          id="dogs-sex"
          data-testid="dogs-sex-select"
          :value="sex"
          class="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base text-[var(--color-text-primary)]"
          @change="emit('filter', 'sex', $event.target.value)"
        >
          <option value="">{{ t('dogs.allSexes') }}</option>
          <option v-for="sx in DOG_SEXES" :key="sx" :value="sx">
            {{ t(`dogs.sex.${sx}`) }}
          </option>
        </select>
      </div>

      <!-- Clear Filters -->
      <div class="flex items-end">
        <button
          type="button"
          data-testid="dogs-clear-filters"
          :disabled="!hasActiveFilters"
          class="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-[var(--color-border)] text-sm font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-50 disabled:cursor-not-allowed"
          @click="emit('clear')"
        >
          <X class="w-4 h-4" aria-hidden="true" />
          <span>{{ t('dogs.clearFilters') }}</span>
        </button>
      </div>
    </div>

    <!-- Date Range Row -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 pt-1">
      <div>
        <label
          for="dogs-created-from"
          class="block text-sm font-semibold text-[var(--color-text-secondary)] mb-1.5"
        >
          {{ t('dogs.dateFrom') }}
        </label>
        <input
          id="dogs-created-from"
          data-testid="dogs-date-from"
          type="date"
          :value="createdFrom"
          class="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base text-[var(--color-text-primary)]"
          @change="emit('filter', 'created_from', $event.target.value)"
        />
      </div>

      <div>
        <label
          for="dogs-created-to"
          class="block text-sm font-semibold text-[var(--color-text-secondary)] mb-1.5"
        >
          {{ t('dogs.dateTo') }}
        </label>
        <input
          id="dogs-created-to"
          data-testid="dogs-date-to"
          type="date"
          :value="createdTo"
          class="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base text-[var(--color-text-primary)]"
          @change="emit('filter', 'created_to', $event.target.value)"
        />
      </div>

      <div v-if="dateRangeInvalid" class="sm:col-span-2 lg:col-span-4 flex items-end">
        <p
          role="alert"
          data-testid="dogs-date-error"
          class="m-0 py-2.5 px-3 rounded-lg bg-[var(--color-danger-bg)] text-[var(--color-danger-text)] text-xs font-medium"
        >
          {{ t('dogs.dateRangeInvalid') }}
        </p>
      </div>
    </div>
  </section>
</template>
