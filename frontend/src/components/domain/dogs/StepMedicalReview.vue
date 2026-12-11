<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  form: { type: Object, required: true },
  areas: { type: Array, default: () => [] },
  hasPhoto: { type: Boolean, default: false },
});

const emit = defineEmits(['update-field']);
const { t } = useI18n();

const areaName = computed(() => {
  const found = props.areas.find((a) => String(a.id) === String(props.form.area_id));
  return found ? `${found.name} (${found.short_code})` : t('addDog.none');
});
</script>

<template>
  <div class="space-y-4">
    <div>
      <label
        for="dog-medical-cond"
        class="block text-sm lg:text-base font-semibold text-[var(--color-text-secondary)] mb-1"
      >
        {{ t('addDog.medicalConditions') }}
      </label>
      <textarea
        id="dog-medical-cond"
        rows="2"
        :value="form.medical_conditions"
        class="w-full p-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base lg:text-[17px] text-[var(--color-text-primary)]"
        @input="emit('update-field', 'medical_conditions', $event.target.value)"
      />
    </div>

    <div>
      <label
        for="dog-medical-hist"
        class="block text-sm lg:text-base font-semibold text-[var(--color-text-secondary)] mb-1"
      >
        {{ t('addDog.medicalHistory') }}
      </label>
      <textarea
        id="dog-medical-hist"
        rows="2"
        :value="form.medical_history"
        class="w-full p-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base lg:text-[17px] text-[var(--color-text-primary)]"
        @input="emit('update-field', 'medical_history', $event.target.value)"
      />
    </div>

    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4 space-y-2.5">
      <h3 class="m-0 text-base lg:text-lg font-bold text-[var(--color-text-primary)]">
        {{ t('addDog.reviewTitle') }}
      </h3>
      <dl class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-sm m-0">
        <div>
          <dt class="text-[var(--color-text-muted)]">{{ t('dogs.areaLabel') }}</dt>
          <dd class="m-0 font-medium text-[var(--color-text-primary)]">{{ areaName }}</dd>
        </div>
        <div>
          <dt class="text-[var(--color-text-muted)]">{{ t('dogs.statusLabel') }}</dt>
          <dd class="m-0 font-medium text-[var(--color-text-primary)]">
            {{ t(`status.${form.status}`) }}
          </dd>
        </div>
        <div v-if="form.dog_name">
          <dt class="text-[var(--color-text-muted)]">{{ t('addDog.dogName') }}</dt>
          <dd class="m-0 font-medium text-[var(--color-text-primary)]">{{ form.dog_name }}</dd>
        </div>
        <div>
          <dt class="text-[var(--color-text-muted)]">{{ t('dogs.sexLabel') }}</dt>
          <dd class="m-0 font-medium text-[var(--color-text-primary)]">
            {{ form.sex ? t(`dogs.sex.${form.sex}`) : t('addDog.none') }}
          </dd>
        </div>
        <div>
          <dt class="text-[var(--color-text-muted)]">{{ t('addDog.steps.photo') }}</dt>
          <dd class="m-0 font-medium text-[var(--color-text-primary)]">
            {{ hasPhoto ? t('addDog.photoAttached') : t('addDog.noPhotoAttached') }}
          </dd>
        </div>
        <div v-if="form.landmark">
          <dt class="text-[var(--color-text-muted)]">{{ t('addDog.landmark') }}</dt>
          <dd class="m-0 font-medium text-[var(--color-text-primary)]">{{ form.landmark }}</dd>
        </div>
        <div v-if="form.guardian_name">
          <dt class="text-[var(--color-text-muted)]">{{ t('addDog.guardianName') }}</dt>
          <dd class="m-0 font-medium text-[var(--color-text-primary)]">{{ form.guardian_name }}</dd>
        </div>
      </dl>
    </div>
  </div>
</template>
