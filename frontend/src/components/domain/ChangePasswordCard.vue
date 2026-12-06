<script setup>
import { onUnmounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { Eye, EyeOff, KeyRound, ShieldAlert } from 'lucide-vue-next';
import { changePassword } from '@/api/auth';
import { createChangePasswordSchema } from '@/forms/authSchema';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import AppButton from '@/components/base/AppButton.vue';

const { t } = useI18n();
const router = useRouter();
const authStore = useAuthStore();
const uiStore = useUiStore();

const form = reactive({
  current_password: '',
  new_password: '',
  confirm_password: '',
});

const show = reactive({
  current: false,
  next: false,
  confirm: false,
});

const fieldErrors = ref({});
const serverError = ref('');
const saving = ref(false);
const retryCountdown = ref(0);
let countdownTimer = null;

function clearCountdown() {
  if (countdownTimer) {
    clearInterval(countdownTimer);
    countdownTimer = null;
  }
}

function startCountdown(seconds) {
  clearCountdown();
  retryCountdown.value = Math.max(1, Number(seconds) || 60);
  countdownTimer = setInterval(() => {
    if (retryCountdown.value > 1) {
      retryCountdown.value -= 1;
    } else {
      retryCountdown.value = 0;
      clearCountdown();
    }
  }, 1000);
}

onUnmounted(clearCountdown);

async function handleSubmit() {
  if (retryCountdown.value > 0 || saving.value) return;

  fieldErrors.value = {};
  serverError.value = '';

  const schema = createChangePasswordSchema(t);
  const parsed = schema.safeParse(form);
  if (!parsed.success) {
    const errs = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || 'form');
      if (!errs[key]) errs[key] = issue.message;
    }
    fieldErrors.value = errs;
    return;
  }

  saving.value = true;
  try {
    await changePassword({
      current_password: parsed.data.current_password,
      new_password: parsed.data.new_password,
    });
    authStore.logout();
    uiStore.addToast({
      severity: 'success',
      message: t('profile.passwordChangedSuccess'),
    });
    await router.replace('/login');
  } catch (err) {
    form.current_password = '';
    form.new_password = '';
    form.confirm_password = '';
    if (err?.status === 429) {
      startCountdown(err.retryAfter || 60);
    }
    serverError.value = err?.message || t('errors.serverErrorDesc');
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <section
    data-testid="change-password-card"
    class="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] space-y-4"
  >
    <div class="flex items-start gap-2.5">
      <KeyRound class="w-5 h-5 mt-0.5 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
      <div>
        <h2 class="m-0 text-base font-bold text-[var(--color-ink-dark)]">
          {{ t('profile.changePasswordTitle') }}
        </h2>
        <p class="mt-1 mb-0 text-xs text-[var(--color-text-muted)]">
          {{ t('profile.changePasswordSubtitle') }}
        </p>
      </div>
    </div>

    <!-- Security Session Revocation Banner -->
    <div
      data-testid="token-revocation-banner"
      class="flex items-start gap-2.5 rounded-xl border border-[var(--color-warning-border,var(--color-border))] bg-[var(--color-warning-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-warning-text)]"
    >
      <ShieldAlert class="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
      <span>{{ t('profile.revocationNotice') }}</span>
    </div>

    <div
      v-if="retryCountdown > 0"
      data-testid="change-password-rate-limit"
      role="alert"
      class="rounded-lg bg-[var(--color-warning-bg)] px-3 py-2 text-xs font-semibold text-[var(--color-warning-text)] tabular-nums"
    >
      {{ t('auth.loginRateLimited', { seconds: retryCountdown }) }}
    </div>

    <div
      v-else-if="serverError"
      data-testid="change-password-error"
      role="alert"
      class="rounded-lg bg-[var(--color-danger-bg)] px-3 py-2 text-xs font-semibold text-[var(--color-danger-text)]"
    >
      {{ serverError }}
    </div>

    <form class="space-y-3.5" @submit.prevent="handleSubmit">
      <div>
        <label for="cp-current" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
          {{ t('profile.currentPassword') }} *
        </label>
        <div class="relative">
          <input
            id="cp-current"
            v-model="form.current_password"
            data-testid="cp-current-input"
            :type="show.current ? 'text' : 'password'"
            autocomplete="current-password"
            class="w-full min-h-[44px] rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] pl-3 pr-12 text-sm text-[var(--color-text-primary)]"
          />
          <button
            type="button"
            class="absolute right-0 top-0 inline-flex items-center justify-center w-11 h-11 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
            :aria-label="show.current ? t('auth.hidePassword') : t('auth.showPassword')"
            @click="show.current = !show.current"
          >
            <EyeOff v-if="show.current" class="w-4 h-4" aria-hidden="true" />
            <Eye v-else class="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <p v-if="fieldErrors.current_password" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">
          {{ fieldErrors.current_password }}
        </p>
      </div>

      <div>
        <label for="cp-new" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
          {{ t('profile.newPassword') }} *
        </label>
        <div class="relative">
          <input
            id="cp-new"
            v-model="form.new_password"
            data-testid="cp-new-input"
            :type="show.next ? 'text' : 'password'"
            autocomplete="new-password"
            class="w-full min-h-[44px] rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] pl-3 pr-12 text-sm text-[var(--color-text-primary)]"
          />
          <button
            type="button"
            class="absolute right-0 top-0 inline-flex items-center justify-center w-11 h-11 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
            :aria-label="show.next ? t('auth.hidePassword') : t('auth.showPassword')"
            @click="show.next = !show.next"
          >
            <EyeOff v-if="show.next" class="w-4 h-4" aria-hidden="true" />
            <Eye v-else class="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <p v-if="fieldErrors.new_password" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">
          {{ fieldErrors.new_password }}
        </p>
      </div>

      <div>
        <label for="cp-confirm" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
          {{ t('profile.confirmPassword') }} *
        </label>
        <div class="relative">
          <input
            id="cp-confirm"
            v-model="form.confirm_password"
            data-testid="cp-confirm-input"
            :type="show.confirm ? 'text' : 'password'"
            autocomplete="new-password"
            class="w-full min-h-[44px] rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] pl-3 pr-12 text-sm text-[var(--color-text-primary)]"
          />
          <button
            type="button"
            class="absolute right-0 top-0 inline-flex items-center justify-center w-11 h-11 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
            :aria-label="show.confirm ? t('auth.hidePassword') : t('auth.showPassword')"
            @click="show.confirm = !show.confirm"
          >
            <EyeOff v-if="show.confirm" class="w-4 h-4" aria-hidden="true" />
            <Eye v-else class="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <p v-if="fieldErrors.confirm_password" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">
          {{ fieldErrors.confirm_password }}
        </p>
      </div>

      <AppButton
        type="submit"
        variant="primary"
        class="w-full"
        data-testid="cp-submit-btn"
        :loading="saving"
        :disabled="saving || retryCountdown > 0"
      >
        {{ t('profile.updatePassword') }}
      </AppButton>
    </form>
  </section>
</template>
