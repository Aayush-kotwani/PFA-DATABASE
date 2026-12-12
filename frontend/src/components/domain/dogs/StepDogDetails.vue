<script setup>
import { useI18n } from 'vue-i18n';
import { AlertCircle } from 'lucide-vue-next';
import {
  DOG_AGE_GROUPS,
  DOG_BODY_CONDITIONS,
  DOG_SEXES,
  DOG_STATUSES,
  DOG_TEMPERAMENTS,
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
      <div class="sm:col-span-2">
        <label for="dog-name" class="block text-sm lg:text-base font-semibold text-[var(--color-text-primary)] mb-1">
          {{ t('addDog.dogName') }}
        </label>
        <input
          id="dog-name"
          data-testid="dog-name-input"
          type="text"
          maxlength="100"
          :value="form.dog_name"
          :placeholder="t('addDog.dogNamePlaceholder')"
          :aria-invalid="Boolean(errors.dog_name)"
          :aria-describedby="errors.dog_name ? 'err-dog-name' : undefined"
          :class="[
            'w-full min-h-[44px] md:min-h-[48px] px-3 rounded-lg border bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]',
            errors.dog_name ? 'border-2 border-[var(--color-danger-text)]' : 'border-[var(--color-border-control)]',
          ]"
          @input="emit('update-field', 'dog_name', $event.target.value)"
        />
        <div
          v-if="errors.dog_name"
          id="err-dog-name"
          role="alert"
          class="mt-2 flex items-center gap-2 rounded-xl border border-[var(--color-danger-text)]/40 bg-[var(--color-danger-bg)] px-3.5 py-2.5 text-sm lg:text-base font-semibold text-[var(--color-danger-text)] shadow-[var(--shadow-sm)]"
        >
          <AlertCircle class="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{{ errors.dog_name }}</span>
        </div>
      </div>

      <div class="sm:col-span-2">
        <label for="dog-sex" class="block text-sm lg:text-base font-semibold text-[var(--color-text-primary)] mb-1.5">
          {{ t('dogs.sexLabel') }} *
        </label>
        <div
          id="dog-sex"
          role="group"
          :aria-label="t('dogs.sexLabel')"
          :aria-invalid="Boolean(errors.sex)"
          :aria-describedby="errors.sex ? 'err-sex' : undefined"
          class="grid grid-cols-3 gap-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-1"
        >
          <button
            v-for="sx in DOG_SEXES"
            :key="sx"
            type="button"
            :data-testid="`sex-btn-${sx}`"
            :aria-pressed="form.sex === sx"
            class="min-h-[44px] rounded-lg px-3 text-sm lg:text-base transition-all cursor-pointer"
            :class="
              form.sex === sx
                ? 'bg-[var(--color-surface)] text-[var(--color-text-primary)] font-bold shadow-[var(--shadow-xs)]'
                : 'text-[var(--color-text-muted)] font-medium hover:text-[var(--color-text-primary)]'
            "
            @click="onSexChange(sx)"
          >
            {{ t(`dogs.sex.${sx}`) }}
          </button>
        </div>
        <p
          v-if="errors.sex"
          id="err-sex"
          role="alert"
          class="mt-1 mb-0 text-xs font-medium text-[var(--color-danger-text)]"
        >
          {{ errors.sex }}
        </p>
      </div>

      <div class="sm:col-span-2">
        <label for="dog-age-group" class="block text-sm lg:text-base font-semibold text-[var(--color-text-primary)] mb-1.5">
          {{ t('addDog.ageGroup') }}
        </label>
        <div
          id="dog-age-group"
          role="group"
          :aria-label="t('addDog.ageGroup')"
          class="grid grid-cols-2 sm:grid-cols-4 gap-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-1"
        >
          <button
            v-for="ag in DOG_AGE_GROUPS"
            :key="ag"
            type="button"
            :data-testid="`age-group-btn-${ag}`"
            :aria-pressed="form.age_group === ag"
            class="min-h-[44px] rounded-lg px-3 text-sm lg:text-base transition-all cursor-pointer"
            :class="
              form.age_group === ag
                ? 'bg-[var(--color-surface)] text-[var(--color-text-primary)] font-bold shadow-[var(--shadow-xs)]'
                : 'text-[var(--color-text-muted)] font-medium hover:text-[var(--color-text-primary)]'
            "
            @click="emit('update-field', 'age_group', form.age_group === ag ? '' : ag)"
          >
            {{ t(`dogs.ageGroup.${ag}`) }}
          </button>
        </div>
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
      <select
        id="dog-temperament"
        :value="form.temperament"
        class="w-full min-h-[44px] md:min-h-[48px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]"
        @change="emit('update-field', 'temperament', $event.target.value)"
      >
        <option value="">{{ t('addDog.none') }}</option>
        <option v-for="tp in DOG_TEMPERAMENTS" :key="tp" :value="tp">
          {{ t(`addDog.temperaments.${tp.toLowerCase()}`) }}
        </option>
        <option v-if="form.temperament && !DOG_TEMPERAMENTS.includes(form.temperament)" :value="form.temperament">
          {{ form.temperament }}
        </option>
      </select>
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
