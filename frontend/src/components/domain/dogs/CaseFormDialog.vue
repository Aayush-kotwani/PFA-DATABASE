<script setup>
import { nextTick, onUnmounted, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { X } from 'lucide-vue-next';
import { SURGERY_OUTCOMES } from '@/utils/constants';
import { validateCaseForm } from '@/forms/caseSchema';
import AppButton from '@/components/base/AppButton.vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  initialCase: { type: Object, default: null },
  saving: { type: Boolean, default: false },
  serverError: { type: String, default: '' },
});

const emit = defineEmits(['close', 'submit']);
const { t } = useI18n();

const dialogRef = ref(null);
const errors = ref({});
let prevFocused = null;

const emptyForm = () => ({
  pickup_date: new Date().toISOString().slice(0, 10),
  pickup_location: '',
  picked_by: '',
  case_issue: '',
  surgery_date: '',
  procedure: '',
  surgeon_name: '',
  surgery_outcome: '',
  recovery_days: '',
  drop_date: '',
  drop_location: '',
  post_op_notes: '',
  prescription_details: '',
  complications: '',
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
      dialogRef.value.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])'),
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
      Object.assign(form, emptyForm(), props.initialCase || {});
      for (const k of Object.keys(form)) {
        if (form[k] === null || form[k] === undefined) form[k] = '';
      }
      document.addEventListener('keydown', onKeydown);
      await nextTick();
      dialogRef.value?.querySelector('input, select')?.focus();
    } else {
      document.removeEventListener('keydown', onKeydown);
      prevFocused?.focus?.();
      prevFocused = null;
    }
  },
);

onUnmounted(() => document.removeEventListener('keydown', onKeydown));

function handleSubmit() {
  const res = validateCaseForm(form);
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
    <div v-if="open" data-testid="case-form-dialog" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="fixed inset-0 bg-black/50" aria-hidden="true" @click="emit('close')" />
      <div
        ref="dialogRef"
        role="dialog"
        aria-modal="true"
        :aria-label="initialCase ? t('dogProfile.editCase') : t('dogProfile.addCase')"
        class="relative z-10 w-full max-w-xl md:max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:p-7 shadow-2xl space-y-4 md:space-y-5"
      >
        <div class="flex items-center justify-between">
          <h3 class="m-0 text-base md:text-xl font-bold text-[var(--color-text-primary)]">
            {{ initialCase ? t('dogProfile.editCase') : t('dogProfile.addCase') }}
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
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            <div>
              <label for="case-pickup-date" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
                {{ t('dogProfile.pickupDate') }} *
              </label>
              <input id="case-pickup-date" v-model="form.pickup_date" type="date" class="w-full min-h-[44px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]" />
              <p v-if="errors.pickup_date" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">{{ errors.pickup_date }}</p>
            </div>
            <div>
              <label for="case-surgery-date" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
                {{ t('dogProfile.surgeryDate') }}
              </label>
              <input id="case-surgery-date" v-model="form.surgery_date" type="date" class="w-full min-h-[44px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]" />
              <p v-if="errors.surgery_date" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">{{ errors.surgery_date }}</p>
            </div>
            <div>
              <label for="case-drop-date" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
                {{ t('dogProfile.dropDate') }}
              </label>
              <input id="case-drop-date" v-model="form.drop_date" type="date" class="w-full min-h-[44px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]" />
              <p v-if="errors.drop_date" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">{{ errors.drop_date }}</p>
            </div>
            <div>
              <label for="case-outcome" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
                {{ t('dogProfile.surgeryOutcome') }}
              </label>
              <select id="case-outcome" v-model="form.surgery_outcome" class="w-full min-h-[44px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]">
                <option value="">{{ t('addDog.none') }}</option>
                <option v-for="o in SURGERY_OUTCOMES" :key="o" :value="o">{{ t(`dogProfile.outcomes.${o}`) }}</option>
              </select>
            </div>
            <div>
              <label for="case-procedure" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
                {{ t('dogProfile.procedure') }}
              </label>
              <input id="case-procedure" v-model="form.procedure" type="text" maxlength="100" class="w-full min-h-[44px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]" />
            </div>
            <div>
              <label for="case-surgeon" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
                {{ t('dogProfile.surgeonName') }}
              </label>
              <input id="case-surgeon" v-model="form.surgeon_name" type="text" maxlength="100" class="w-full min-h-[44px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]" />
            </div>
          </div>

          <div>
            <label for="case-issue" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
              {{ t('dogProfile.caseIssue') }}
            </label>
            <textarea
              id="case-issue"
              v-model="form.case_issue"
              data-testid="case-issue-input"
              rows="2"
              :placeholder="t('dogProfile.caseIssuePlaceholder')"
              class="w-full p-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]"
            />
          </div>

          <div>
            <label for="case-post-op" class="block text-xs md:text-sm font-medium md:font-semibold text-[var(--color-text-muted)] md:text-[var(--color-text-primary)] mb-1">
              {{ t('dogProfile.postOpNotes') }}
            </label>
            <textarea id="case-post-op" v-model="form.post_op_notes" rows="2" class="w-full p-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm md:text-base text-[var(--color-text-primary)]" />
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
