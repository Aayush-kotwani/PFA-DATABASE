<script setup>
import { useI18n } from 'vue-i18n';
import {
  DOG_AGE_GROUPS,
  DOG_BODY_CONDITIONS,
  DOG_SEXES,
  DOG_STATUSES,
} from '@/utils/constants';

defineProps({
  form: { type: Object, required: true },
  errors: { type: Object, default: () => ({}) },
});

const emit = defineEmits(['update-field']);
const { t } = useI18n();

function onSexChange(val) {
  emit('update-field', 'sex', val);
  if (val !== 'female') {
    emit('update-field', 'is_pregnant', false);
  }
}
</script>

<template>
  <div class="space-y-4">
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
      <div>
        <label for="dog-sex" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
          {{ t('dogs.sexLabel') }}
        </label>
        <select
          id="dog-sex"
          :value="form.sex"
          class="w-full min-h-[44px] md:min-h-[48px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]"
          @change="onSexChange($event.target.value)"
        >
          <option v-for="sx in DOG_SEXES" :key="sx" :value="sx">
            {{ t(`dogs.sex.${sx}`) }}
          </option>
        </select>
      </div>

      <div>
        <label for="dog-age-group" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
          {{ t('addDog.ageGroup') }}
        </label>
        <select
          id="dog-age-group"
          :value="form.age_group"
          class="w-full min-h-[44px] md:min-h-[48px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]"
          @change="emit('update-field', 'age_group', $event.target.value)"
        >
          <option value="">{{ t('addDog.none') }}</option>
          <option v-for="ag in DOG_AGE_GROUPS" :key="ag" :value="ag">
            {{ t(`dogs.ageGroup.${ag}`) }}
          </option>
        </select>
      </div>

      <div>
        <label for="dog-approx-age" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
          {{ t('addDog.approxAge') }}
        </label>
        <input
          id="dog-approx-age"
          type="text"
          maxlength="30"
          :value="form.approx_age"
          class="w-full min-h-[44px] md:min-h-[48px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]"
          @input="emit('update-field', 'approx_age', $event.target.value)"
        />
      </div>

      <div>
        <label for="dog-weight" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
          {{ t('addDog.weightKg') }}
        </label>
        <input
          id="dog-weight"
          type="number"
          step="0.1"
          min="0"
          max="150"
          :value="form.weight_kg"
          :aria-invalid="Boolean(errors.weight_kg)"
          :aria-describedby="errors.weight_kg ? 'err-weight' : undefined"
          class="w-full min-h-[44px] md:min-h-[48px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]"
          @input="emit('update-field', 'weight_kg', $event.target.value)"
        />
        <p
          v-if="errors.weight_kg"
          id="err-weight"
          role="alert"
          class="mt-1 mb-0 text-xs font-medium text-[var(--color-danger-text)]"
        >
          {{ errors.weight_kg }}
        </p>
      </div>

      <div>
        <label for="dog-body-cond" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
          {{ t('addDog.bodyCondition') }}
        </label>
        <select
          id="dog-body-cond"
          :value="form.body_condition"
          class="w-full min-h-[44px] md:min-h-[48px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]"
          @change="emit('update-field', 'body_condition', $event.target.value)"
        >
          <option value="">{{ t('addDog.none') }}</option>
          <option v-for="bc in DOG_BODY_CONDITIONS" :key="bc" :value="bc">
            {{ t(`addDog.bodyConditions.${bc}`) }}
          </option>
        </select>
      </div>

      <div>
        <label for="dog-status" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
          {{ t('addDog.initialStatus') }}
        </label>
        <select
          id="dog-status"
          :value="form.status"
          class="w-full min-h-[44px] md:min-h-[48px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]"
          @change="emit('update-field', 'status', $event.target.value)"
        >
          <option v-for="st in DOG_STATUSES" :key="st" :value="st">
            {{ t(`status.${st}`) }}
          </option>
        </select>
      </div>
    </div>

    <div>
      <label for="dog-coat" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
        {{ t('addDog.coatDescription') }}
      </label>
      <input
        id="dog-coat"
        type="text"
        maxlength="200"
        :value="form.coat_description"
        class="w-full min-h-[44px] md:min-h-[48px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]"
        @input="emit('update-field', 'coat_description', $event.target.value)"
      />
    </div>

    <div>
      <label for="dog-temperament" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
        {{ t('addDog.temperament') }}
      </label>
      <input
        id="dog-temperament"
        type="text"
        :value="form.temperament"
        class="w-full min-h-[44px] md:min-h-[48px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]"
        @input="emit('update-field', 'temperament', $event.target.value)"
      />
    </div>

    <div class="flex flex-wrap gap-6 pt-1">
      <label class="inline-flex items-center gap-2 min-h-[44px] text-sm md:text-base text-[var(--color-text-primary)] cursor-pointer">
        <input
          id="dog-ear-notch"
          type="checkbox"
          :checked="Boolean(form.ear_notch_done)"
          class="w-4 h-4 rounded"
          @change="emit('update-field', 'ear_notch_done', $event.target.checked)"
        />
        <span>{{ t('addDog.earNotchDone') }}</span>
      </label>

      <label
        class="inline-flex items-center gap-2 min-h-[44px] text-sm"
        :class="
          form.sex === 'female'
            ? 'text-[var(--color-text-primary)] cursor-pointer'
            : 'text-[var(--color-text-muted)] opacity-60 cursor-not-allowed'
        "
      >
        <input
          id="dog-pregnant"
          type="checkbox"
          :disabled="form.sex !== 'female'"
          :checked="Boolean(form.is_pregnant)"
          class="w-4 h-4 rounded"
          @change="emit('update-field', 'is_pregnant', $event.target.checked)"
        />
        <span>{{ t('addDog.isPregnant') }}</span>
      </label>
    </div>
  </div>
</template>
