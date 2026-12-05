<script setup>
import { nextTick, onUnmounted, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { X } from 'lucide-vue-next';
import { validateVaccinationForm } from '@/forms/vaccinationSchema';
import AppButton from '@/components/base/AppButton.vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  initialItem: { type: Object, default: null },
  title: { type: String, default: '' },
  saving: { type: Boolean, default: false },
  serverError: { type: String, default: '' },
});

const emit = defineEmits(['close', 'submit']);
const { t } = useI18n();

const dialogRef = ref(null);
const errors = ref({});
let prevFocused = null;

const emptyForm = () => ({
  vaccine_name: '',
  date_given: new Date().toISOString().slice(0, 10),
  next_due_date: '',
  batch_no: '',
  given_by: '',
  case_id: '',
  notes: '',
});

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
      dialogRef.value.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled])'),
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
      errors.value = {};
      Object.assign(form, emptyForm(), props.initialItem || {});
      for (const k of Object.keys(form)) {
        if (form[k] === null || form[k] === undefined) form[k] = '';
      }
      document.addEventListener('keydown', onKeydown);
      await nextTick();
      dialogRef.value?.querySelector('input')?.focus();
    } else {
      document.removeEventListener('keydown', onKeydown);
      prevFocused?.focus?.();
      prevFocused = null;
    }
  },
);

onUnmounted(() => document.removeEventListener('keydown', onKeydown));

function handleSubmit() {
  const res = validateVaccinationForm(form);
  if (!res.success) {
    errors.value = res.errors;
    return;
  }
  errors.value = {};
  emit('submit', res.data);
}
</script>

<template>
  <Teleport to="body">
    <div v-if="open" data-testid="vaccination-form-dialog" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="fixed inset-0 bg-black/50" aria-hidden="true" @click="emit('close')" />
      <div
        ref="dialogRef"
        role="dialog"
        aria-modal="true"
        :aria-label="title || (initialItem ? t('dogProfile.editVaccination') : t('dogProfile.addVaccination'))"
        class="relative z-10 w-full max-w-lg md:max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:p-7 shadow-2xl space-y-4 md:space-y-5"
      >
        <div class="flex items-center justify-between">
          <h3 class="m-0 text-base md:text-xl font-bold text-[var(--color-text-primary)]">
            {{ title || (initialItem ? t('dogProfile.editVaccination') : t('dogProfile.addVaccination')) }}
          </h3>
          <button
            type="button"
            class="inline-flex items-center justify-center w-11 h-11 rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]"
            :aria-label="t('common.close')"
            @click="emit('close')"
          >
            <X class="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form class="space-y-3 md:space-y-4" @submit.prevent="handleSubmit">
          <div>
            <label for="vax-name" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
              {{ t('dogProfile.vaccineName') }} *
            </label>
            <input id="vax-name" v-model="form.vaccine_name" type="text" maxlength="100" class="w-full min-h-[44px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]" />
            <p v-if="errors.vaccine_name" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">{{ errors.vaccine_name }}</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            <div>
              <label for="vax-date-given" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
                {{ t('dogProfile.dateGiven') }} *
              </label>
              <input id="vax-date-given" v-model="form.date_given" type="date" class="w-full min-h-[44px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]" />
              <p v-if="errors.date_given" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">{{ errors.date_given }}</p>
            </div>
            <div>
              <label for="vax-next-due" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
                {{ t('dogProfile.nextDueDate') }}
              </label>
              <input id="vax-next-due" v-model="form.next_due_date" type="date" class="w-full min-h-[44px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]" />
              <p v-if="errors.next_due_date" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">{{ errors.next_due_date }}</p>
            </div>
            <div>
              <label for="vax-batch" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
                {{ t('dogProfile.batchNo') }}
              </label>
              <input id="vax-batch" v-model="form.batch_no" type="text" maxlength="50" class="w-full min-h-[44px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]" />
            </div>
            <div>
              <label for="vax-given-by" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
                {{ t('dogProfile.givenBy') }}
              </label>
              <input id="vax-given-by" v-model="form.given_by" type="text" maxlength="100" class="w-full min-h-[44px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]" />
            </div>
          </div>

          <div>
            <label for="vax-notes" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
              {{ t('dogProfile.notes') }}
            </label>
            <textarea id="vax-notes" v-model="form.notes" rows="2" class="w-full p-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]" />
          </div>

          <p v-if="serverError" role="alert" class="m-0 rounded-lg bg-[var(--color-danger-bg)] text-[var(--color-danger-text)] px-3 py-2 text-xs font-medium">
            {{ serverError }}
          </p>

          <div class="flex justify-end gap-2 pt-2">
            <AppButton variant="secondary" :disabled="saving" @click="emit('close')">{{ t('common.cancel') }}</AppButton>
            <AppButton type="submit" variant="primary" :loading="saving" :disabled="saving">{{ t('common.save') }}</AppButton>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>
