<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useQuery, useQueryClient } from '@tanstack/vue-query';
import { getAreas } from '@/api/areas';
import { createDog } from '@/api/dogs';
import { uploadDogPhoto } from '@/api/photos';
import { buildDogPayload, validateDogStep } from '@/forms/dogSchema';
import { useDogDraft } from '@/composables/useDogDraft';
import { useGeolocation } from '@/composables/useGeolocation';
import { useImageCapture } from '@/composables/useImageCapture';
import { Check } from 'lucide-vue-next';
import AppButton from '@/components/base/AppButton.vue';
import AppCard from '@/components/base/AppCard.vue';
import StepPhotoCapture from '@/components/domain/dogs/StepPhotoCapture.vue';
import StepAreaLocation from '@/components/domain/dogs/StepAreaLocation.vue';
import StepDogDetails from '@/components/domain/dogs/StepDogDetails.vue';
import StepGuardianDetails from '@/components/domain/dogs/StepGuardianDetails.vue';
import StepMedicalReview from '@/components/domain/dogs/StepMedicalReview.vue';
import DogSavedSuccess from '@/components/domain/dogs/DogSavedSuccess.vue';

const { t } = useI18n();
const queryClient = useQueryClient();

const DEFAULT_FORM = () => ({
  area_id: '',
  latitude: '',
  longitude: '',
  capture_address: '',
  landmark: '',
  dog_name: '',
  sex: '',
  approx_age: '',
  age_group: '',
  coat_description: '',
  weight_kg: '',
  body_condition: '',
  is_pregnant: false,
  temperament: '',
  ear_notch_done: false,
  status: 'registered',
  guardian_name: '',
  guardian_phone: '',
  medical_conditions: '',
  medical_history: '',
});

const step = ref(1);
const form = reactive(DEFAULT_FORM());
const fieldErrors = ref({});
const submitError = ref('');
const photoRequiredError = ref('');
const saving = ref(false);
const createdDog = ref(null);
const photoUploadError = ref('');
const uploadingPhoto = ref(false);
const savedComplete = ref(false);
const draftBannerDismissed = ref(false);
const wizardRef = ref(null);

const { hasDraft, savedAt, saveDraftDebounced, restoreDraft, clearDraft } = useDogDraft();
const { lat, lng, accuracy, loading: gpsLoading, error: gpsError, locate } = useGeolocation();
const {
  compressedFile,
  previewUrl,
  compressedSize,
  compressing,
  error: photoError,
  processFile,
  clearPhoto,
} = useImageCapture();

const areasQuery = useQuery({
  queryKey: ['areas', 'active'],
  queryFn: () => getAreas({ is_active: true, per_page: 100 }),
});
const areas = computed(() => areasQuery.data.value?.items || []);

const stepTitles = computed(() => [
  t('addDog.steps.photo'),
  t('addDog.steps.location'),
  t('addDog.steps.details'),
  t('addDog.steps.guardian'),
  t('addDog.steps.review'),
]);

const formattedDraftTime = computed(() => {
  if (!savedAt.value) return '';
  const d = new Date(savedAt.value);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString();
});

watch(
  form,
  () => {
    if (!createdDog.value) {
      saveDraftDebounced({ ...form });
    }
  },
  { deep: true },
);

function updateField(key, value) {
  form[key] = value;
  if (fieldErrors.value[key]) {
    const next = { ...fieldErrors.value };
    delete next[key];
    fieldErrors.value = next;
  }
}

function handleResumeDraft() {
  const restored = restoreDraft();
  if (restored) {
    Object.assign(form, DEFAULT_FORM(), restored);
  }
  draftBannerDismissed.value = true;
}

function handleDiscardDraft() {
  clearDraft();
  draftBannerDismissed.value = true;
}

async function handleLocate() {
  const ok = await locate();
  if (ok) {
    updateField('latitude', lat.value);
    updateField('longitude', lng.value);
  }
}

async function focusFirstInvalid() {
  await nextTick();
  const el = wizardRef.value?.querySelector('[aria-invalid="true"]');
  if (el && typeof el.focus === 'function') el.focus();
}

async function handleSelectPhoto(file) {
  photoRequiredError.value = '';
  await processFile(file);
}

async function handleNext() {
  if (step.value === 1) {
    if (!compressedFile.value) {
      photoRequiredError.value = t('addDog.photoRequired');
      return;
    }
    photoRequiredError.value = '';
    step.value = 2;
    return;
  }
  const res = validateDogStep(step.value, form);
  if (!res.success) {
    fieldErrors.value = res.errors;
    await focusFirstInvalid();
    return;
  }
  fieldErrors.value = {};
  step.value = Math.min(5, step.value + 1);
}

async function attemptPhotoUpload() {
  if (!createdDog.value || !compressedFile.value) {
    savedComplete.value = true;
    return;
  }
  uploadingPhoto.value = true;
  photoUploadError.value = '';
  try {
    await uploadDogPhoto(createdDog.value.id, {
      file: compressedFile.value,
      photo_type: 'intake',
      is_primary: true,
    });
    savedComplete.value = true;
  } catch (err) {
    photoUploadError.value = err?.message || t('errors.serverErrorDesc');
  } finally {
    uploadingPhoto.value = false;
  }
}

async function handleSave() {
  if (saving.value || createdDog.value) return;
  submitError.value = '';
  const res = validateDogStep(5, form);
  if (!res.success) {
    fieldErrors.value = res.errors;
    await focusFirstInvalid();
    return;
  }

  saving.value = true;
  try {
    const dog = await createDog(buildDogPayload(res.data));
    createdDog.value = dog;
    clearDraft();
    queryClient.invalidateQueries({ queryKey: ['dogs'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });

    if (compressedFile.value) {
      await attemptPhotoUpload();
    } else {
      savedComplete.value = true;
    }
  } catch (err) {
    submitError.value = err?.message || t('errors.serverErrorDesc');
  } finally {
    saving.value = false;
  }
}

function resetWizard() {
  Object.assign(form, DEFAULT_FORM());
  clearPhoto();
  clearDraft();
  step.value = 1;
  fieldErrors.value = {};
  submitError.value = '';
  photoRequiredError.value = '';
  photoUploadError.value = '';
  createdDog.value = null;
  savedComplete.value = false;
  draftBannerDismissed.value = false;
}
</script>

<template>
  <div ref="wizardRef" class="max-w-6xl lg:max-w-[1440px] mx-auto space-y-6">
    <div class="space-y-1.5">
      <h2 class="m-0 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
        {{ t('addDog.title') }}
      </h2>
      <p class="m-0 text-base sm:text-lg text-[var(--color-text-muted)]">
        {{ t('addDog.subtitle') }}
      </p>
    </div>

    <DogSavedSuccess
      v-if="savedComplete && createdDog"
      :dog="createdDog"
      :photo-url="previewUrl"
      @reset="resetWizard"
    />

    <!-- Photo Retry State (dog already created) -->
    <AppCard
      v-else-if="createdDog && photoUploadError"
      data-testid="photo-retry-card"
      :title="t('addDog.photoUploadFailedTitle', { code: createdDog.dog_code })"
    >
      <div class="space-y-4">
        <p
          role="alert"
          class="m-0 rounded-lg bg-[var(--color-danger-bg)] text-[var(--color-danger-text)] px-3 py-2 text-xs font-medium"
        >
          {{ photoUploadError }}
        </p>
        <p class="m-0 text-sm text-[var(--color-text-muted)]">
          {{ t('addDog.photoUploadFailedDesc') }}
        </p>
        <div class="flex flex-wrap gap-3">
          <AppButton
            data-testid="retry-photo-btn"
            variant="primary"
            :loading="uploadingPhoto"
            :disabled="uploadingPhoto"
            @click="attemptPhotoUpload"
          >
            {{ t('addDog.retryPhoto') }}
          </AppButton>
          <AppButton
            data-testid="skip-photo-continue-btn"
            variant="secondary"
            :disabled="uploadingPhoto"
            @click="savedComplete = true"
          >
            {{ t('addDog.skipPhotoContinue') }}
          </AppButton>
        </div>
      </div>
    </AppCard>

    <template v-else>
      <!-- Draft Resume Banner -->
      <div
        v-if="hasDraft && !draftBannerDismissed"
        data-testid="draft-resume-banner"
        class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-warning-bg)] text-[var(--color-warning-text)] p-3.5 text-xs"
      >
        <span class="font-medium">{{ t('addDog.draftFound', { time: formattedDraftTime }) }}</span>
        <div class="flex items-center gap-2">
          <button
            type="button"
            data-testid="resume-draft-btn"
            class="min-h-[44px] px-3 rounded-lg bg-[var(--color-surface)] text-[var(--color-text-primary)] font-semibold border border-[var(--color-border)]"
            @click="handleResumeDraft"
          >
            {{ t('addDog.resumeDraft') }}
          </button>
          <button
            type="button"
            data-testid="discard-draft-btn"
            class="min-h-[44px] px-3 rounded-lg font-semibold underline"
            @click="handleDiscardDraft"
          >
            {{ t('addDog.discardDraft') }}
          </button>
        </div>
      </div>

      <!-- Top Horizontal 5-Step Stepper Bar -->
      <nav aria-label="Intake steps" class="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-xs)]">
        <div class="flex items-center justify-between gap-2 lg:hidden text-sm font-medium text-[var(--color-text-muted)] mb-2">
          <span>{{ t('addDog.stepLabel', { step }) }}</span>
          <span class="font-semibold text-[var(--color-primary)]">{{ stepTitles[step - 1] }}</span>
        </div>
        <ol class="m-0 p-0 list-none grid grid-cols-5 gap-2 items-center">
          <li v-for="(label, idx) in stepTitles" :key="label" class="flex items-center gap-2 min-w-0">
            <span
              class="grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold transition-colors"
              :class="
                idx + 1 < step
                  ? 'bg-[var(--color-primary)] text-white'
                  : idx + 1 === step
                    ? 'bg-[var(--color-primary)] text-white ring-4 ring-[var(--color-primary-tint)]'
                    : 'border border-[var(--color-border-control)] bg-[var(--color-surface-subtle)] text-[var(--color-text-muted)]'
              "
            >
              <Check v-if="idx + 1 < step" class="w-4 h-4" aria-hidden="true" />
              <span v-else>{{ idx + 1 }}</span>
            </span>
            <span
              class="hidden lg:inline truncate text-sm lg:text-base font-semibold"
              :class="idx + 1 <= step ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-muted)]'"
            >
              {{ label }}
            </span>
            <span
              v-if="idx < 4"
              class="hidden sm:block flex-1 h-0.5 rounded-full"
              :class="idx + 1 < step ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border)]'"
              aria-hidden="true"
            />
          </li>
        </ol>
      </nav>

      <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
        <AppCard :title="stepTitles[step - 1]">
          <StepPhotoCapture
            v-if="step === 1"
            :preview-url="previewUrl"
            :compressed-size="compressedSize"
            :compressing="compressing"
            :error="photoError"
            :required-error="photoRequiredError"
            @select-file="handleSelectPhoto"
            @remove="clearPhoto"
          />

          <StepAreaLocation
            v-else-if="step === 2"
            :form="form"
            :errors="fieldErrors"
            :areas="areas"
            :gps-loading="gpsLoading"
            :gps-accuracy="accuracy"
            :gps-error="gpsError"
            @update-field="updateField"
            @locate="handleLocate"
          />

          <StepDogDetails
            v-else-if="step === 3"
            :form="form"
            :errors="fieldErrors"
            @update-field="updateField"
          />

          <StepGuardianDetails
            v-else-if="step === 4"
            :form="form"
            :errors="fieldErrors"
            @update-field="updateField"
          />

          <StepMedicalReview
            v-else
            :form="form"
            :areas="areas"
            :has-photo="Boolean(compressedFile)"
            @update-field="updateField"
          />

          <p
            v-if="submitError"
            role="alert"
            data-testid="add-dog-submit-error"
            class="mt-4 mb-0 rounded-lg bg-[var(--color-danger-bg)] text-[var(--color-danger-text)] px-3 py-2 text-sm font-medium"
          >
            {{ submitError }}
          </p>

          <div class="mt-6 pt-4 border-t border-[var(--color-border)] flex items-center justify-between gap-3">
            <AppButton
              v-if="step > 1"
              data-testid="wizard-back-btn"
              variant="secondary"
              class="min-h-[48px] px-6 text-base"
              :disabled="saving"
              @click="step = step - 1"
            >
              {{ t('addDog.back') }}
            </AppButton>
            <span v-else />

            <AppButton
              v-if="step < 5"
              data-testid="wizard-next-btn"
              variant="primary"
              class="min-h-[48px] px-6 text-base"
              @click="handleNext"
            >
              {{ t('addDog.next') }}
            </AppButton>

            <AppButton
              v-else
              data-testid="wizard-save-btn"
              variant="primary"
              class="min-h-[48px] px-6 text-base"
              :loading="saving"
              :disabled="saving"
              @click="handleSave"
            >
              {{ saving ? t('addDog.savingDog') : t('addDog.saveDog') }}
            </AppButton>
          </div>
        </AppCard>

        <!-- Desktop Read-Only Draft & Intake Summary Sidebar -->
        <aside data-testid="intake-summary-sidebar" class="hidden lg:flex flex-col gap-4">
          <AppCard :title="t('addDog.reviewTitle')">
            <div class="space-y-4">
              <p class="m-0 rounded-xl bg-[var(--color-surface-subtle)] px-3 py-2 text-sm font-medium text-[var(--color-text-secondary)]">
                {{ formattedDraftTime ? t('addDog.draftFound', { time: formattedDraftTime }) : t('addDog.stepLabel', { step }) }}
              </p>

              <ul class="m-0 p-0 list-none space-y-2.5 text-sm">
                <li class="flex items-center justify-between gap-2">
                  <span class="font-semibold text-[var(--color-text-secondary)]">{{ t('addDog.steps.photo') }}</span>
                  <span :class="compressedFile ? 'text-[var(--color-success-text)] font-semibold' : 'text-[var(--color-text-muted)]'">
                    {{ compressedFile ? t('addDog.photoAttached') : t('addDog.noPhotoAttached') }}
                  </span>
                </li>
                <li class="flex items-center justify-between gap-2">
                  <span class="font-semibold text-[var(--color-text-secondary)]">{{ t('dogs.areaLabel') }}</span>
                  <span :class="form.area_id ? 'text-[var(--color-success-text)] font-semibold' : 'text-[var(--color-text-muted)]'">
                    {{ areas.find((a) => String(a.id) === String(form.area_id))?.name || t('addDog.none') }}
                  </span>
                </li>
                <li class="flex items-center justify-between gap-2">
                  <span class="font-semibold text-[var(--color-text-secondary)]">{{ t('dogs.sexLabel') }}</span>
                  <span class="font-semibold text-[var(--color-text-primary)]">{{ form.sex ? t(`dogs.sex.${form.sex}`) : t('addDog.none') }}</span>
                </li>
                <li class="flex items-center justify-between gap-2">
                  <span class="font-semibold text-[var(--color-text-secondary)]">{{ t('dogs.statusLabel') }}</span>
                  <span class="font-semibold text-[var(--color-text-primary)]">{{ t(`status.${form.status}`) }}</span>
                </li>
                <li class="flex items-center justify-between gap-2">
                  <span class="font-semibold text-[var(--color-text-secondary)]">{{ t('addDog.guardianName') }}</span>
                  <span class="text-[var(--color-text-primary)]">{{ form.guardian_name || t('addDog.none') }}</span>
                </li>
                <li class="flex items-center justify-between gap-2">
                  <span class="font-semibold text-[var(--color-text-secondary)]">{{ t('addDog.medicalConditions') }}</span>
                  <span class="text-[var(--color-text-primary)] truncate max-w-[160px]">{{ form.medical_conditions || t('addDog.none') }}</span>
                </li>
              </ul>
            </div>
          </AppCard>

          <AppCard
            :title="
              step === 1
                ? t('addDog.photoGuidelinesTitle')
                : t(`addDog.step${step}GuidelinesTitle`)
            "
          >
            <ul class="m-0 p-0 list-none space-y-2.5 text-sm text-[var(--color-text-secondary)]">
              <li
                v-for="n in [1, 2, 3]"
                :key="n"
                class="flex items-start gap-2.5"
              >
                <Check class="w-5 h-5 shrink-0 text-[var(--color-primary)] mt-0.5" aria-hidden="true" />
                <span>
                  {{
                    step === 1
                      ? t(`addDog.photoGuideline${n}`)
                      : t(`addDog.step${step}Guideline${n}`)
                  }}
                </span>
              </li>
            </ul>
          </AppCard>
        </aside>
      </div>
    </template>
  </div>
</template>
