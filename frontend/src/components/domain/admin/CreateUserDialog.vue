<script setup>
import { nextTick, onUnmounted, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { Eye, EyeOff, X } from 'lucide-vue-next';
import { validateUserCreate } from '@/forms/userSchema';
import { USER_ROLES } from '@/utils/constants';
import AppButton from '@/components/base/AppButton.vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  saving: { type: Boolean, default: false },
  serverError: { type: String, default: '' },
});

const emit = defineEmits(['close', 'submit']);
const { t } = useI18n();

const dialogRef = ref(null);
const errors = ref({});
const showPassword = ref(false);
let prevFocused = null;

const emptyForm = () => ({ name: '', email: '', password: '', role: 'volunteer', is_active: true });
const form = reactive(emptyForm());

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
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      prevFocused = document.activeElement;
      Object.assign(form, emptyForm());
      errors.value = {};
      showPassword.value = false;
      document.addEventListener('keydown', onKeydown);
      await nextTick();
      dialogRef.value?.querySelector('input')?.focus();
    } else {
      form.password = '';
      showPassword.value = false;
      document.removeEventListener('keydown', onKeydown);
      prevFocused?.focus?.();
    }
  },
);

onUnmounted(() => {
  form.password = '';
  document.removeEventListener('keydown', onKeydown);
});

function handleSubmit() {
  const result = validateUserCreate({ ...form });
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
      aria-labelledby="create-user-dialog-title"
      @click.self="emit('close')"
    >
      <div
        ref="dialogRef"
        data-testid="create-user-dialog"
        class="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-lg)] space-y-4"
      >
        <div class="flex items-center justify-between gap-2">
          <h2 id="create-user-dialog-title" class="m-0 text-lg font-semibold text-[var(--color-text-primary)]">
            {{ t('adminUsers.addUser') }}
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
          data-testid="create-user-error"
          role="alert"
          class="m-0 rounded-lg bg-[var(--color-danger-bg)] px-3 py-2 text-xs font-medium text-[var(--color-danger-text)]"
        >
          {{ serverError }}
        </p>

        <form class="space-y-3" novalidate @submit.prevent="handleSubmit">
          <div>
            <label for="create-user-name" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
              {{ t('adminUsers.nameLabel') }}
            </label>
            <input
              id="create-user-name"
              v-model="form.name"
              data-testid="create-user-name"
              type="text"
              autocomplete="name"
              class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]"
            />
            <p v-if="errors.name" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">
              {{ errors.name }}
            </p>
          </div>

          <div>
            <label for="create-user-email" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
              {{ t('adminUsers.emailLabel') }}
            </label>
            <input
              id="create-user-email"
              v-model="form.email"
              data-testid="create-user-email"
              type="email"
              autocomplete="email"
              class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]"
            />
            <p v-if="errors.email" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">
              {{ errors.email }}
            </p>
          </div>

          <div>
            <label for="create-user-password" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
              {{ t('adminUsers.passwordLabel') }}
            </label>
            <div class="relative">
              <input
                id="create-user-password"
                v-model="form.password"
                data-testid="create-user-password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
                class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] pl-3 pr-11 text-sm text-[var(--color-text-primary)]"
              />
              <button
                type="button"
                data-testid="create-user-toggle-password"
                class="absolute right-0 top-0 grid min-h-[44px] min-w-[44px] place-items-center text-[var(--color-text-muted)]"
                :aria-label="showPassword ? t('adminUsers.hidePassword') : t('adminUsers.showPassword')"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" class="w-4 h-4" aria-hidden="true" />
                <Eye v-else class="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p v-if="errors.password" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">
              {{ errors.password }}
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div>
              <label for="create-user-role" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
                {{ t('adminUsers.roleLabel') }}
              </label>
              <select
                id="create-user-role"
                v-model="form.role"
                data-testid="create-user-role"
                class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]"
              >
                <option v-for="r in USER_ROLES" :key="r" :value="r">
                  {{ r === 'admin' ? t('adminUsers.roleAdmin') : t('adminUsers.roleVolunteer') }}
                </option>
              </select>
            </div>

            <label for="create-user-active" class="inline-flex items-center gap-2 min-h-[44px] pt-4 text-sm text-[var(--color-text-primary)] cursor-pointer">
              <input id="create-user-active" v-model="form.is_active" type="checkbox" class="h-4 w-4 accent-[var(--color-primary)]" />
              <span>{{ t('adminUsers.activeLabel') }}</span>
            </label>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <AppButton type="button" variant="secondary" @click="emit('close')">
              {{ t('common.cancel') }}
            </AppButton>
            <AppButton type="submit" data-testid="create-user-submit" :loading="saving">
              {{ t('adminUsers.createSubmit') }}
            </AppButton>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>
