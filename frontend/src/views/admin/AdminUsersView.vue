<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { UserPlus, Users } from 'lucide-vue-next';
import { useUsers } from '@/composables/useUsers';
import { usePermissions } from '@/composables/usePermissions';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import AppButton from '@/components/base/AppButton.vue';
import AppSkeleton from '@/components/base/AppSkeleton.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import ErrorState from '@/components/base/ErrorState.vue';
import PaginationBar from '@/components/base/PaginationBar.vue';
import UserDirectoryList from '@/components/domain/admin/UserDirectoryList.vue';
import CreateUserDialog from '@/components/domain/admin/CreateUserDialog.vue';
import EditUserDialog from '@/components/domain/admin/EditUserDialog.vue';
import ResetPasswordDialog from '@/components/domain/admin/ResetPasswordDialog.vue';

const { t } = useI18n();
const { canManageUsers } = usePermissions();
const authStore = useAuthStore();
const uiStore = useUiStore();

const {
  page,
  perPage,
  setPage,
  usersQuery,
  items,
  total,
  createMutation,
  updateMutation,
  resetPasswordMutation,
} = useUsers();

const createDialog = ref({ open: false, error: '' });
const editDialog = ref({ open: false, user: null, error: '' });
const resetDialog = ref({ open: false, user: null, error: '' });

function openCreate() {
  createDialog.value = { open: true, error: '' };
}

function openEdit(user) {
  editDialog.value = { open: true, user, error: '' };
}

function openReset(user) {
  resetDialog.value = { open: true, user, error: '' };
}

async function handleCreate(payload) {
  createDialog.value.error = '';
  try {
    const created = await createMutation.mutateAsync(payload);
    createDialog.value.open = false;
    uiStore.addToast({
      severity: 'success',
      title: t('adminUsers.addUser'),
      message: t('adminUsers.createSuccess', { name: created.name }),
    });
  } catch (err) {
    createDialog.value.error = err?.message || t('errors.serverErrorDesc');
  }
}

async function handleEdit(payload) {
  if (!editDialog.value.user) return;
  editDialog.value.error = '';
  try {
    const updated = await updateMutation.mutateAsync({
      userId: editDialog.value.user.id,
      payload,
    });
    editDialog.value.open = false;
    uiStore.addToast({
      severity: 'success',
      title: t('adminUsers.editUser'),
      message: t('adminUsers.updateSuccess', { name: updated.name }),
    });
  } catch (err) {
    editDialog.value.error = err?.message || t('errors.serverErrorDesc');
  }
}

async function handleReset(payload) {
  if (!resetDialog.value.user) return;
  resetDialog.value.error = '';
  const targetName = resetDialog.value.user.name;
  try {
    await resetPasswordMutation.mutateAsync({
      userId: resetDialog.value.user.id,
      payload,
    });
    resetDialog.value.open = false;
    uiStore.addToast({
      severity: 'success',
      title: t('adminUsers.resetPassword'),
      message: t('adminUsers.resetSuccess', { name: targetName }),
    });
  } catch (err) {
    resetDialog.value.error = err?.message || t('errors.serverErrorDesc');
  }
}
</script>

<template>
  <div class="space-y-5">
    <header class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="space-y-1">
        <div class="flex flex-wrap items-center gap-2.5">
          <h1 class="m-0 text-2xl font-bold text-[var(--color-text-primary)]">
            {{ t('adminUsers.title') }}
          </h1>
          <span
            v-if="!usersQuery.isPending.value && !usersQuery.isError.value"
            data-testid="users-total-pill"
            class="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--color-text-secondary)] tabular-nums"
          >
            <Users class="w-3.5 h-3.5" aria-hidden="true" />
            <span>{{ t('adminUsers.totalCount', { count: total }) }}</span>
          </span>
        </div>
        <p class="m-0 text-sm text-[var(--color-text-muted)]">
          {{ t('adminUsers.subtitle') }}
        </p>
      </div>

      <AppButton
        v-if="canManageUsers"
        data-testid="add-user-btn"
        class="shrink-0"
        @click="openCreate"
      >
        <UserPlus class="w-4 h-4" aria-hidden="true" />
        <span>{{ t('adminUsers.addUser') }}</span>
      </AppButton>
    </header>

    <div v-if="usersQuery.isPending.value" data-testid="users-loading" class="space-y-3">
      <AppSkeleton height="52px" />
      <AppSkeleton height="240px" />
    </div>

    <ErrorState
      v-else-if="usersQuery.isError.value"
      data-testid="users-error"
      :message="usersQuery.error.value?.message || t('errors.serverErrorDesc')"
      :loading="usersQuery.isFetching.value"
      @retry="usersQuery.refetch()"
    />

    <EmptyState
      v-else-if="items.length === 0"
      data-testid="users-empty"
      :title="t('adminUsers.emptyTitle')"
      :description="t('adminUsers.emptyDesc')"
    />

    <template v-else>
      <UserDirectoryList
        :items="items"
        :current-user-id="authStore.user?.id ?? null"
        :can-manage="canManageUsers"
        @edit="openEdit"
        @reset-password="openReset"
      />

      <PaginationBar
        v-if="total > perPage"
        :page="page"
        :per-page="perPage"
        :total="total"
        @update:page="setPage"
      />
    </template>

    <CreateUserDialog
      :open="createDialog.open"
      :saving="createMutation.isPending.value"
      :server-error="createDialog.error"
      @close="createDialog.open = false"
      @submit="handleCreate"
    />

    <EditUserDialog
      :open="editDialog.open"
      :user="editDialog.user"
      :current-user-id="authStore.user?.id ?? null"
      :saving="updateMutation.isPending.value"
      :server-error="editDialog.error"
      @close="editDialog.open = false"
      @submit="handleEdit"
    />

    <ResetPasswordDialog
      :open="resetDialog.open"
      :user="resetDialog.user"
      :saving="resetPasswordMutation.isPending.value"
      :server-error="resetDialog.error"
      @close="resetDialog.open = false"
      @submit="handleReset"
    />
  </div>
</template>
