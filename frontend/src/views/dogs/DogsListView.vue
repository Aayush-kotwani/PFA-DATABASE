<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Plus } from 'lucide-vue-next';
import { useDogsList } from '@/composables/useDogsList';
import AppButton from '@/components/base/AppButton.vue';
import AppSkeleton from '@/components/base/AppSkeleton.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import ErrorState from '@/components/base/ErrorState.vue';
import PaginationBar from '@/components/base/PaginationBar.vue';
import DogsFilterBar from '@/components/domain/DogsFilterBar.vue';
import DogTable from '@/components/domain/DogTable.vue';
import DogCard from '@/components/domain/DogCard.vue';

const { t } = useI18n();
const {
  searchInput,
  areaId,
  status,
  sex,
  createdFrom,
  createdTo,
  page,
  perPage,
  dateRangeInvalid,
  hasActiveFilters,
  dogsQuery,
  areasQuery,
  setFilter,
  setPage,
  clearFilters,
} = useDogsList();

const dogs = computed(() => dogsQuery.data.value?.items || []);
const total = computed(() => dogsQuery.data.value?.total || 0);
const areas = computed(() => areasQuery.data.value?.items || []);
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="space-y-1.5">
        <h2 class="m-0 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
          {{ t('dogs.title') }}
        </h2>
        <p class="m-0 text-base sm:text-lg text-[var(--color-text-muted)]">
          {{ t('dogs.subtitle') }}
        </p>
      </div>

      <RouterLink
        to="/dogs/new"
        class="inline-flex items-center justify-center gap-2.5 min-h-[54px] px-6 rounded-xl bg-[var(--color-primary)] text-white text-base font-semibold hover:bg-[var(--color-primary-hover)] transition-colors shrink-0"
      >
        <Plus class="w-5 h-5" aria-hidden="true" />
        <span>{{ t('nav.addDog') }}</span>
      </RouterLink>
    </div>

    <!-- Filters -->
    <DogsFilterBar
      :search="searchInput"
      :area-id="areaId"
      :status="status"
      :sex="sex"
      :created-from="createdFrom"
      :created-to="createdTo"
      :areas="areas"
      :date-range-invalid="dateRangeInvalid"
      :has-active-filters="hasActiveFilters"
      @update:search="searchInput = $event"
      @filter="setFilter"
      @clear="clearFilters"
    />

    <!-- Loading -->
    <div v-if="dogsQuery.isPending.value && !dateRangeInvalid" data-testid="dogs-loading" class="space-y-3">
      <AppSkeleton height="64px" />
      <AppSkeleton height="64px" />
      <AppSkeleton height="64px" />
      <AppSkeleton height="64px" />
    </div>

    <!-- Error -->
    <ErrorState
      v-else-if="dogsQuery.isError.value"
      data-testid="dogs-error"
      :message="dogsQuery.error.value?.message || ''"
      :loading="dogsQuery.isFetching.value"
      @retry="dogsQuery.refetch()"
    />

    <!-- Empty -->
    <EmptyState
      v-else-if="dogs.length === 0"
      data-testid="dogs-empty"
      :title="t('dogs.emptyTitle')"
      :description="hasActiveFilters ? t('dogs.emptyFilteredDesc') : t('dogs.emptyUnfilteredDesc')"
    >
      <template #action>
        <AppButton v-if="hasActiveFilters" variant="secondary" @click="clearFilters">
          {{ t('dogs.clearFilters') }}
        </AppButton>
        <RouterLink
          v-else
          to="/dogs/new"
          class="inline-flex items-center justify-center min-h-[44px] px-4 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold hover:bg-[var(--color-primary-hover)]"
        >
          {{ t('nav.addDog') }}
        </RouterLink>
      </template>
    </EmptyState>

    <!-- Results -->
    <template v-else>
      <DogTable :dogs="dogs" />

      <div data-testid="dogs-cards-wrapper" class="grid grid-cols-1 gap-3 lg:hidden">
        <DogCard v-for="dog in dogs" :key="dog.id" :dog="dog" />
      </div>

      <PaginationBar
        :page="page"
        :per-page="perPage"
        :total="total"
        @update:page="setPage"
      />
    </template>
  </div>
</template>
