<template>
  <AuthLayout>
    <div
      v-if="bannerMessage"
      role="alert"
      class="mb-4 flex items-start gap-2.5 rounded-lg border border-[var(--color-border)] p-3 text-[13px] font-medium"
      :style="{
        backgroundColor: 'var(--color-danger-bg)',
        color: 'var(--color-danger-text)',
      }"
    >
      <CircleAlert class="mt-0.5 h-4 w-4 shrink-0" :stroke-width="1.75" aria-hidden="true" />
      <span>{{ bannerMessage }}</span>
    </div>

    <form class="space-y-5" novalidate @submit.prevent="onSubmit">
      <div>
        <label
          for="login-email"
          class="mb-1.5 block text-[13px] font-medium text-[var(--color-text-secondary)]"
        >
          {{ $t('auth.email') }}
        </label>
        <div class="relative flex items-center">
          <Mail class="pointer-events-none absolute left-3.5 h-[18px] w-[18px] text-[var(--color-text-muted)]" :stroke-width="1.75" aria-hidden="true" />
          <input
            id="login-email"
            v-model="email"
            v-bind="emailAttrs"
            type="email"
            autocomplete="username"
            autocapitalize="none"
            spellcheck="false"
            class="min-h-[54px] w-full rounded-[12px] border border-[var(--color-border-control)] bg-[var(--color-surface)] pl-10 pr-3.5 text-[15px] text-[var(--color-ink-dark)]"
            :placeholder="$t('auth.emailPlaceholder')"
            :aria-invalid="Boolean(errors.email)"
            :aria-describedby="errors.email ? 'login-email-error' : undefined"
          />
        </div>
        <p
          v-if="errors.email"
          id="login-email-error"
          class="mt-1 mb-0 text-xs font-medium text-[var(--color-danger-text)]"
        >
          {{ errors.email }}
        </p>
      </div>

      <div>
        <label
          for="login-password"
          class="mb-1.5 block text-[13px] font-medium text-[var(--color-text-secondary)]"
        >
          {{ $t('auth.password') }}
        </label>
        <div class="relative flex items-center">
          <input
            id="login-password"
            ref="passwordInputRef"
            v-model="password"
            v-bind="passwordAttrs"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="current-password"
            class="min-h-[54px] w-full rounded-[12px] border border-[var(--color-border-control)] bg-[var(--color-surface)] pr-12 pl-3.5 text-[15px] text-[var(--color-ink-dark)]"
            :placeholder="$t('auth.passwordPlaceholder')"
            :aria-invalid="Boolean(errors.password)"
            :aria-describedby="errors.password ? 'login-password-error' : undefined"
          />
          <button
            type="button"
            class="absolute right-0 grid min-h-[44px] min-w-[44px] place-items-center rounded-r-lg text-[var(--color-text-muted)] hover:text-[var(--color-ink-dark)] cursor-pointer"
            :aria-label="showPassword ? $t('auth.hidePassword') : $t('auth.showPassword')"
            :aria-pressed="showPassword"
            @click="showPassword = !showPassword"
          >
            <EyeOff v-if="showPassword" class="h-4 w-4" :stroke-width="1.5" aria-hidden="true" />
            <Eye v-else class="h-4 w-4" :stroke-width="1.5" aria-hidden="true" />
          </button>
        </div>
        <p
          v-if="errors.password"
          id="login-password-error"
          class="mt-1 mb-0 text-xs font-medium text-[var(--color-danger-text)]"
        >
          {{ errors.password }}
        </p>
      </div>

      <div class="flex justify-end">
        <button
          type="button"
          class="min-h-[36px] text-[13px] font-semibold text-[var(--color-link)] hover:underline cursor-pointer"
          :aria-expanded="showHelpNotice"
          @click="showHelpNotice = !showHelpNotice"
        >
          {{ $t('auth.forgotPassword') }}
        </button>
      </div>

      <p
        v-if="showHelpNotice"
        class="m-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--color-text-secondary)]"
      >
        {{ $t('auth.forgotPasswordHelp') }}
      </p>

      <AppButton
        type="submit"
        variant="primary"
        class="w-full min-h-[54px] rounded-[12px] text-base"
        :loading="isSubmitting"
        :disabled="isSubmitting || rateLimitSeconds > 0"
      >
        {{ isSubmitting ? $t('auth.signingIn') : $t('auth.signIn') }}
      </AppButton>
    </form>

    <p class="mt-5 mb-0 text-center text-[13px] text-[var(--color-text-muted)]">
      {{ $t('auth.needAccess') }}
    </p>
  </AuthLayout>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { CircleAlert, Eye, EyeOff, Mail } from 'lucide-vue-next';
import { login as loginRequest } from '@/api/auth';
import AppButton from '@/components/base/AppButton.vue';
import { createLoginSchema } from '@/forms/authSchema';
import AuthLayout from '@/layouts/AuthLayout.vue';
import { useAuthStore } from '@/stores/auth';
import { safeRedirect } from '@/utils/safeRedirect';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const showPassword = ref(false);
const showHelpNotice = ref(false);
const passwordInputRef = ref(null);
const serverError = ref('');
const rateLimitSeconds = ref(0);
let countdownTimer = null;

const validationSchema = computed(() => toTypedSchema(createLoginSchema(t)));

const { defineField, errors, handleSubmit, isSubmitting, setFieldValue } = useForm({
  validationSchema,
  initialValues: { email: '', password: '' },
});

const [email, emailAttrs] = defineField('email');
const [password, passwordAttrs] = defineField('password');

const bannerMessage = computed(() => {
  if (rateLimitSeconds.value > 0) {
    return t('auth.loginRateLimited', { seconds: rateLimitSeconds.value });
  }
  return serverError.value;
});

function clearCountdown() {
  if (countdownTimer) {
    clearInterval(countdownTimer);
    countdownTimer = null;
  }
}

function startCountdown(seconds) {
  clearCountdown();
  rateLimitSeconds.value = seconds > 0 ? seconds : 60;
  countdownTimer = setInterval(() => {
    if (rateLimitSeconds.value > 1) {
      rateLimitSeconds.value -= 1;
    } else {
      rateLimitSeconds.value = 0;
      clearCountdown();
    }
  }, 1000);
}

const onSubmit = handleSubmit(async (values) => {
  if (rateLimitSeconds.value > 0) return;
  serverError.value = '';

  try {
    const res = await loginRequest({
      email: values.email.trim(),
      password: values.password,
    });
    auth.setAuth(res.access_token, res.user);
    const target = safeRedirect(route.query.redirect, '/');
    await router.replace(target);
  } catch (err) {
    setFieldValue('password', '');
    passwordInputRef.value?.focus();

    if (err.status === 429) {
      startCountdown(err.retryAfter ?? 60);
    } else if (err.code === 'INVALID_CREDENTIALS' || err.status === 401) {
      serverError.value = t('auth.invalidCredentials');
    } else if (err.code === 'ACCOUNT_INACTIVE' || err.status === 403) {
      serverError.value = t('auth.accountInactive');
    } else {
      serverError.value = err.message;
    }
  }
});

onBeforeUnmount(() => {
  clearCountdown();
});
</script>
