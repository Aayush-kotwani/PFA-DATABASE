<script setup>
import { useI18n } from 'vue-i18n';
import { AlertCircle, ShieldAlert } from 'lucide-vue-next';
import { normalizePhone10Digits } from '@/forms/dogSchema';

defineProps({
  form: { type: Object, required: true },
  errors: { type: Object, default: () => ({}) },
});

const emit = defineEmits(['update-field']);
const { t } = useI18n();

function onPhoneInput(e) {
  const digits = normalizePhone10Digits(e.target.value);
  if (e.target.value !== digits) {
    e.target.value = digits;
  }
  emit('update-field', 'guardian_phone', digits);
}
</script>

<template>
  <div class="space-y-4">
    <div
      class="flex items-start gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-info-bg)] text-[var(--color-info-text)] p-3 text-xs"
    >
      <ShieldAlert class="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
      <p class="m-0 text-sm">{{ t('addDog.guardianPhoneNotice') }}</p>
    </div>

    <div>
      <label
        for="dog-guardian-name"
        class="block text-sm lg:text-base font-semibold text-[var(--color-text-secondary)] mb-1"
      >
        {{ t('addDog.guardianName') }}
      </label>
      <input
        id="dog-guardian-name"
        type="text"
        maxlength="100"
        :value="form.guardian_name"
        :aria-invalid="Boolean(errors.guardian_name)"
        :aria-describedby="errors.guardian_name ? 'err-guardian-name' : undefined"
        :class="[
          'w-full min-h-[48px] px-3 rounded-lg border bg-[var(--color-surface)] text-base lg:text-[17px] text-[var(--color-text-primary)]',
          errors.guardian_name ? 'border-2 border-[var(--color-danger-text)]' : 'border-[var(--color-border-control)]',
        ]"
        @input="emit('update-field', 'guardian_name', $event.target.value)"
      />
      <div
        v-if="errors.guardian_name"
        id="err-guardian-name"
        role="alert"
        class="mt-2 flex items-center gap-2 rounded-xl border border-[var(--color-danger-text)]/40 bg-[var(--color-danger-bg)] px-3.5 py-2.5 text-sm lg:text-base font-semibold text-[var(--color-danger-text)] shadow-[var(--shadow-sm)]"
      >
        <AlertCircle class="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>{{ errors.guardian_name }}</span>
      </div>
    </div>

    <div>
      <label
        for="dog-guardian-phone"
        class="block text-sm lg:text-base font-semibold text-[var(--color-text-secondary)] mb-1"
      >
        {{ t('addDog.guardianPhone') }}
      </label>
      <div
        :class="[
          'flex items-stretch rounded-lg border bg-[var(--color-surface)] overflow-hidden focus-within:ring-2 focus-within:ring-[var(--color-link)]',
          errors.guardian_phone ? 'border-2 border-[var(--color-danger-text)]' : 'border-[var(--color-border-control)]',
        ]"
      >
        <span
          data-testid="phone-prefix-91"
          class="inline-flex items-center px-3 bg-[var(--color-surface-subtle)] border-r border-[var(--color-border)] text-sm lg:text-base font-semibold text-[var(--color-text-secondary)] select-none shrink-0"
          aria-hidden="true"
        >
          +91
        </span>
        <input
          id="dog-guardian-phone"
          data-testid="step4-phone-input"
          type="tel"
          inputmode="numeric"
          maxlength="10"
          :value="form.guardian_phone"
          :aria-invalid="Boolean(errors.guardian_phone)"
          :aria-describedby="errors.guardian_phone ? 'err-guardian-phone' : undefined"
          class="w-full min-h-[48px] px-3 bg-transparent border-0 outline-none text-base lg:text-[17px] text-[var(--color-text-primary)] tabular-nums"
          @input="onPhoneInput"
        />
      </div>
      <div
        v-if="errors.guardian_phone"
        id="err-guardian-phone"
        role="alert"
        class="mt-2 flex items-center gap-2 rounded-xl border border-[var(--color-danger-text)]/40 bg-[var(--color-danger-bg)] px-3.5 py-2.5 text-sm lg:text-base font-semibold text-[var(--color-danger-text)] shadow-[var(--shadow-sm)]"
      >
        <AlertCircle class="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>{{ errors.guardian_phone }}</span>
      </div>
    </div>
  </div>
</template>
