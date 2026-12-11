<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { MapPinned, Plus } from 'lucide-vue-next';
import { ADMIN_AREA_FILTERS, useAdminAreas } from '@/composables/useAdminAreas';
import { usePermissions } from '@/composables/usePermissions';
import { useUiStore } from '@/stores/ui';
import AppButton from '@/components/base/AppButton.vue';
import AppSkeleton from '@/components/base/AppSkeleton.vue';
import ConfirmDialog from '@/components/base/ConfirmDialog.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import ErrorState from '@/components/base/ErrorState.vue';
import PaginationBar from '@/components/base/PaginationBar.vue';
import AdminAreaList from '@/components/domain/admin/AdminAreaList.vue';
import AreaFormDialog from '@/components/domain/admin/AreaFormDialog.vue';

const { t } = useI18n();
const { canManageAreas } = usePermissions();
const uiStore = useUiStore();

const {
  statusFilter,
  page,
  perPage,
  setStatusFilter,
  setPage,
  areasQuery,
  items,
  total,
  createMutation,
  updateMutation,
  deactivateMutation,
} = useAdminAreas();

const formDialog = ref({ open: false, area: null, error: '' });
const deactivateState = ref({ open: false, area: null });

function openCreate() {
  formDialog.value = { open: true, area: null, error: '' };
}

function openEdit(area) {
  formDialog.value = { open: true, area, error: '' };
}

function openDeactivate(area) {
  deactivateState.value = { open: true, area };
}

async function handleFormSubmit(payload) {
  formDialog.value.error = '';
  try {
    if (formDialog.value.area) {
      const updated = await updateMutation.mutateAsync({
        areaId: formDialog.value.area.id,
        payload,
      });
      formDialog.value.open = false;
      uiStore.addToast({
        severity: 'success',
        title: t('adminAreas.editArea'),
        message: t('adminAreas.updateSuccess', { name: updated.name }),
      });
    } else {
      const created = await createMutation.mutateAsync(payload);
      formDialog.value.open = false;
      uiStore.addToast({
        severity: 'success',
        title: t('adminAreas.addArea'),
        message: t('adminAreas.createSuccess', { name: created.name }),
      });
    }
  } catch (err) {
    formDialog.value.error = err?.message || t('errors.serverErrorDesc');
  }
}

async function confirmDeactivate() {
  const area = deactivateState.value.area;
  if (!area) return;
  try {
    const updated = await deactivateMutation.mutateAsync(area.id);
    deactivateState.value = { open: false, area: null };
    uiStore.addToast({
      severity: 'success',
      title: t('adminAreas.deactivateTitle'),
      message: t('adminAreas.deactivateSuccess', { name: updated.name }),
    });
  } catch (err) {
    deactivateState.value = { open: false, area: null };
    uiStore.addToast({
      severity: 'error',
      title: t('adminAreas.deactivateTitle'),
      message: err?.message || t('errors.serverErrorDesc'),
    });
  }
}
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="space-y-2">
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="m-0 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
            {{ t('adminAreas.title') }}
          </h1>
          <span
            v-if="!areasQuery.isPending.value && !areasQuery.isError.value"
            data-testid="admin-areas-total-pill"
            class="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-2 text-sm sm:text-base font-semibold text-[var(--color-text-secondary)] tabular-nums"
          >
            <MapPinned class="w-5 h-5" aria-hidden="true" />
            <span>{{ t('areas.totalCount', { count: total }) }}</span>
          </span>
        </div>
        <p class="m-0 text-base sm:text-lg text-[var(--color-text-muted)]">
          {{ t('adminAreas.subtitle') }}
        </p>
      </div>

      <AppButton v-if="canManageAreas" data-testid="add-area-btn" class="shrink-0 min-h-[54px] px-6 text-base" @click="openCreate">
        <Plus class="w-5 h-5" aria-hidden="true" />
        <span>{{ t('adminAreas.addArea') }}</span>
      </AppButton>
    </header>

    <div
      role="group"
      :aria-label="t('areas.statusFilterLabel')"
      class="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-1.5"
    >
      <button
        v-for="key in ADMIN_AREA_FILTERS"
        :key="key"
        type="button"
        :data-testid="`admin-area-filter-${key}`"
        :aria-pressed="statusFilter === key"
        class="min-h-[50px] min-w-[50px] px-5 rounded-xl text-sm sm:text-base font-semibold transition-colors"
        :class="
          statusFilter === key
            ? 'bg-[var(--color-primary)] text-white shadow-[var(--shadow-xs)]'
            : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]'
        "
        @click="setStatusFilter(key)"
      >
        {{
          key === 'all'
            ? t('areas.filterAll')
            : key === 'active'
              ? t('areas.filterActive')
              : t('areas.filterInactive')
        }}
      </button>
    </div>

    <div v-if="areasQuery.isPending.value" data-testid="admin-areas-loading" class="space-y-3">
      <AppSkeleton height="52px" />
      <AppSkeleton height="240px" />
    </div>

    <ErrorState
      v-else-if="areasQuery.isError.value"
      data-testid="admin-areas-error"
      :message="areasQuery.error.value?.message || t('errors.serverErrorDesc')"
      :loading="areasQuery.isFetching.value"
      @retry="areasQuery.refetch()"
    />

    <EmptyState
      v-else-if="items.length === 0"
      data-testid="admin-areas-empty"
      :title="t('areas.emptyTitle')"
      :description="statusFilter !== 'all' ? t('areas.emptyFilteredDesc') : t('areas.emptyDesc')"
    />

    <template v-else>
      <AdminAreaList :items="items" :can-manage="canManageAreas" @edit="openEdit" @deactivate="openDeactivate" />
      <PaginationBar v-if="total > perPage" :page="page" :per-page="perPage" :total="total" @update:page="setPage" />
    </template>

    <AreaFormDialog
      :open="formDialog.open"
      :area="formDialog.area"
      :existing-short-codes="items.map((a) => a.short_code)"
      :saving="createMutation.isPending.value || updateMutation.isPending.value"
      :server-error="formDialog.error"
      @close="formDialog.open = false"
      @submit="handleFormSubmit"
    />

    <ConfirmDialog
      :open="deactivateState.open"
      :title="t('adminAreas.deactivateTitle')"
      :message="t('adminAreas.deactivateMessage', { name: deactivateState.area?.name || '', code: deactivateState.area?.short_code || '' })"
      :confirm-label="t('adminAreas.deactivate')"
      :loading="deactivateMutation.isPending.value"
      @cancel="deactivateState = { open: false, area: null }"
      @confirm="confirmDeactivate"
    />
  </div>
</template>
