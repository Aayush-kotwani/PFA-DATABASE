<script setup>
import { nextTick, onUnmounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { AlertTriangle, Eye, EyeOff, X } from 'lucide-vue-next';
import { validateResetPassword } from '@/forms/userSchema';
import AppButton from '@/components/base/AppButton.vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  user: { type: Object, default: null },
  saving: { type: Boolean, default: false },
  serverError: { type: String, default: '' },
});

const emit = defineEmits(['close', 'submit']);
const { t } = useI18n();

const dialogRef = ref(null);
const newPassword = ref('');
const showPassword = ref(false);
const errorText = ref('');
let prevFocused = null;

function onKeydown(event) {
  if (!props.open) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    emit('close');
    return;
  }
  if (event.key === 'Tab' && dialogRef.value) {
    const els = Array.from(dialogRef.value.querySelectorAll('button:not([disabled]), input:not([disabled])'));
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
  () => props.open,
  async (isOpen) => {
    newPassword.value = '';
    showPassword.value = false;
    errorText.value = '';
    if (isOpen) {
      prevFocused = document.activeElement;
      document.addEventListener('keydown', onKeydown);
      await nextTick();
      dialogRef.value?.querySelector('input')?.focus();
    } else {
      document.removeEventListener('keydown', onKeydown);
      prevFocused?.focus?.();
    }
  },
);

onUnmounted(() => {
  newPassword.value = '';
  document.removeEventListener('keydown', onKeydown);
});

function handleSubmit() {
  const result = validateResetPassword({ new_password: newPassword.value });
  if (!result.valid) {
    errorText.value = result.errors.new_password || 'Invalid password';
    return;
  }
  errorText.value = '';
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
      aria-labelledby="reset-password-dialog-title"
      @click.self="emit('close')"
    >
      <div
        ref="dialogRef"
        data-testid="reset-password-dialog"
        class="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-lg)] space-y-4"
      >
        <div class="flex items-center justify-between gap-2">
          <h2 id="reset-password-dialog-title" class="m-0 text-lg font-semibold text-[var(--color-text-primary)]">
            {{ t('adminUsers.resetPassword') }}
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

        <div
          data-testid="reset-password-warning"
          class="flex items-start gap-2 rounded-xl bg-[var(--color-warning-bg)] px-3 py-2.5 text-xs font-medium text-[var(--color-warning-text)]"
        >
          <AlertTriangle class="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{{ t('adminUsers.resetWarning', { name: user?.name || '' }) }}</span>
        </div>

        <p
          v-if="serverError"
          data-testid="reset-password-error"
          role="alert"
          class="m-0 rounded-lg bg-[var(--color-danger-bg)] px-3 py-2 text-xs font-medium text-[var(--color-danger-text)]"
        >
          {{ serverError }}
        </p>

        <form class="space-y-3" novalidate @submit.prevent="handleSubmit">
          <div>
            <label for="reset-user-new-password" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
              {{ t('adminUsers.newPasswordLabel') }}
            </label>
            <div class="relative">
              <input
                id="reset-user-new-password"
                v-model="newPassword"
                data-testid="reset-user-new-password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
                class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] pl-3 pr-11 text-sm text-[var(--color-text-primary)]"
              />
              <button
                type="button"
                data-testid="reset-user-toggle-password"
                class="absolute right-0 top-0 grid min-h-[44px] min-w-[44px] place-items-center text-[var(--color-text-muted)]"
                :aria-label="showPassword ? t('adminUsers.hidePassword') : t('adminUsers.showPassword')"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" class="w-4 h-4" aria-hidden="true" />
                <Eye v-else class="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p v-if="errorText" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">
              {{ errorText }}
            </p>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <AppButton type="button" variant="secondary" @click="emit('close')">
              {{ t('common.cancel') }}
            </AppButton>
            <AppButton type="submit" data-testid="reset-password-submit" :loading="saving">
              {{ t('adminUsers.resetSubmit') }}
            </AppButton>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>
