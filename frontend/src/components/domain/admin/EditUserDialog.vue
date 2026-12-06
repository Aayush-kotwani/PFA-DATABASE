<script setup>
import { computed, nextTick, onUnmounted, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { X } from 'lucide-vue-next';
import { validateUserUpdate } from '@/forms/userSchema';
import { USER_ROLES } from '@/utils/constants';
import AppButton from '@/components/base/AppButton.vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  user: { type: Object, default: null },
  currentUserId: { type: [Number, String], default: null },
  saving: { type: Boolean, default: false },
  serverError: { type: String, default: '' },
});

const emit = defineEmits(['close', 'submit']);
const { t } = useI18n();

const dialogRef = ref(null);
const errors = ref({});
let prevFocused = null;

const form = reactive({ name: '', role: 'volunteer', is_active: true });
const isEditingSelf = computed(() => Boolean(props.user && props.user.id === props.currentUserId));

function onKeydown(event) {
  if (!props.open) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    emit('close');
    return;
  }
  if (event.key === 'Tab' && dialogRef.value) {
    const els = Array.from(
      dialogRef.value.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled])'),
    );
    if (!els.length) return;
    if (event.shiftKey && document.activeElement === els[0]) {
      event.preventDefault();
      els[els.length - 1].focus();
    } else if (!event.shiftKey && document.activeElement === els[els.length - 1]) {
      event.preventDefault();
      els[0].focus();
    }
  }
}

watch(
  () => [props.open, props.user],
  async ([isOpen, user]) => {
    if (isOpen && user) {
      prevFocused = document.activeElement;
      form.name = user.name || '';
      form.role = user.role || 'volunteer';
      form.is_active = Boolean(user.is_active);
      errors.value = {};
      document.addEventListener('keydown', onKeydown);
      await nextTick();
      dialogRef.value?.querySelector('input')?.focus();
    } else if (!isOpen) {
      document.removeEventListener('keydown', onKeydown);
      prevFocused?.focus?.();
    }
  },
);

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown);
});

function handleSubmit() {
  const result = validateUserUpdate({ ...form });
  if (!result.valid) {
    errors.value = result.errors;
    return;
  }
  errors.value = {};
  emit('submit', result.data);
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-user-dialog-title"
      @click.self="emit('close')"
    >
      <div
        ref="dialogRef"
        data-testid="edit-user-dialog"
        class="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-lg)] space-y-4"
      >
        <div class="flex items-center justify-between gap-2">
          <h2 id="edit-user-dialog-title" class="m-0 text-lg font-semibold text-[var(--color-text-primary)]">
            {{ t('adminUsers.editUser') }}
          </h2>
          <button
            type="button"
            class="grid min-h-[44px] min-w-[44px] place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
            :aria-label="t('common.close')"
            @click="emit('close')"
          >
            <X class="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p
          v-if="serverError"
          data-testid="edit-user-error"
          role="alert"
          class="m-0 rounded-lg bg-[var(--color-danger-bg)] px-3 py-2 text-xs font-medium text-[var(--color-danger-text)]"
        >
          {{ serverError }}
        </p>

        <form class="space-y-3" novalidate @submit.prevent="handleSubmit">
          <div>
            <label for="edit-user-name" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
              {{ t('adminUsers.nameLabel') }}
            </label>
            <input
              id="edit-user-name"
              v-model="form.name"
              data-testid="edit-user-name"
              type="text"
              class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]"
            />
            <p v-if="errors.name" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">
              {{ errors.name }}
            </p>
          </div>

          <div>
            <label for="edit-user-role" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
              {{ t('adminUsers.roleLabel') }}
            </label>
            <select
              id="edit-user-role"
              v-model="form.role"
              data-testid="edit-user-role"
              :disabled="isEditingSelf"
              class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <option v-for="r in USER_ROLES" :key="r" :value="r">
                {{ r === 'admin' ? t('adminUsers.roleAdmin') : t('adminUsers.roleVolunteer') }}
              </option>
            </select>
          </div>

          <label
            for="edit-user-active"
            class="inline-flex items-center gap-2 min-h-[44px] text-sm text-[var(--color-text-primary)]"
            :class="isEditingSelf ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'"
          >
            <input
              id="edit-user-active"
              v-model="form.is_active"
              data-testid="edit-user-active"
              type="checkbox"
              :disabled="isEditingSelf"
              class="h-4 w-4 accent-[var(--color-primary)]"
            />
            <span>{{ t('adminUsers.activeLabel') }}</span>
          </label>

          <p
            v-if="isEditingSelf"
            data-testid="edit-user-self-note"
            class="m-0 rounded-lg bg-[var(--color-warning-bg)] px-3 py-2 text-xs font-medium text-[var(--color-warning-text)]"
          >
            {{ t('adminUsers.selfProtectionNote') }}
          </p>

          <div class="flex justify-end gap-2 pt-2">
            <AppButton type="button" variant="secondary" @click="emit('close')">
              {{ t('common.cancel') }}
            </AppButton>
            <AppButton type="submit" data-testid="edit-user-submit" :loading="saving">
              {{ t('adminUsers.saveChanges') }}
            </AppButton>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>
