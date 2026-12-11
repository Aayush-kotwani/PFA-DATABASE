<script setup>
import { useI18n } from 'vue-i18n';
import { ShieldAlert } from 'lucide-vue-next';

defineProps({
  form: { type: Object, required: true },
  errors: { type: Object, default: () => ({}) },
});

const emit = defineEmits(['update-field']);
const { t } = useI18n();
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
        class="w-full min-h-[48px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base lg:text-[17px] text-[var(--color-text-primary)]"
        @input="emit('update-field', 'guardian_name', $event.target.value)"
      />
      <p
        v-if="errors.guardian_name"
        id="err-guardian-name"
        role="alert"
        class="mt-1 mb-0 text-xs font-medium text-[var(--color-danger-text)]"
      >
        {{ errors.guardian_name }}
      </p>
    </div>

    <div>
      <label
        for="dog-guardian-phone"
        class="block text-sm lg:text-base font-semibold text-[var(--color-text-secondary)] mb-1"
      >
        {{ t('addDog.guardianPhone') }}
      </label>
      <input
        id="dog-guardian-phone"
        data-testid="step4-phone-input"
        type="tel"
        maxlength="20"
        :value="form.guardian_phone"
        :aria-invalid="Boolean(errors.guardian_phone)"
        :aria-describedby="errors.guardian_phone ? 'err-guardian-phone' : undefined"
        class="w-full min-h-[48px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base lg:text-[17px] text-[var(--color-text-primary)]"
        @input="emit('update-field', 'guardian_phone', $event.target.value)"
      />
      <p
        v-if="errors.guardian_phone"
        id="err-guardian-phone"
        role="alert"
        class="mt-1 mb-0 text-xs font-medium text-[var(--color-danger-text)]"
      >
        {{ errors.guardian_phone }}
      </p>
    </div>
  </div>
</template>
