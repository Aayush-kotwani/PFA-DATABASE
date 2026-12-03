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
  sex: 'unknown',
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

async function handleNext() {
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
  photoUploadError.value = '';
  createdDog.value = null;
  savedComplete.value = false;
  draftBannerDismissed.value = false;
}
</script>

<template>
  <div ref="wizardRef" class="max-w-2xl mx-auto space-y-5">
    <div>
      <h2 class="m-0 text-xl font-bold text-[var(--color-text-primary)]">
        {{ t('addDog.title') }}
      </h2>
      <p class="mt-1 mb-0 text-sm text-[var(--color-text-muted)]">
        {{ t('addDog.subtitle') }}
      </p>
    </div>

    <DogSavedSuccess
      v-if="savedComplete && createdDog"
      :dog="createdDog"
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

      <!-- Step Indicator -->
      <div class="flex items-center justify-between gap-2 text-xs font-medium text-[var(--color-text-muted)]">
        <span>{{ t('addDog.stepLabel', { step }) }}</span>
        <span class="font-semibold text-[var(--color-primary)]">{{ stepTitles[step - 1] }}</span>
      </div>
      <div class="grid grid-cols-5 gap-1.5" aria-hidden="true">
        <div
          v-for="idx in 5"
          :key="idx"
          class="h-1.5 rounded-full transition-colors"
          :class="idx <= step ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border)]'"
        />
      </div>

      <AppCard :title="stepTitles[step - 1]">
        <StepPhotoCapture
          v-if="step === 1"
          :preview-url="previewUrl"
          :compressed-size="compressedSize"
          :compressing="compressing"
          :error="photoError"
          @select-file="processFile"
          @remove="clearPhoto"
          @skip="step = 2"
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
          class="mt-4 mb-0 rounded-lg bg-[var(--color-danger-bg)] text-[var(--color-danger-text)] px-3 py-2 text-xs font-medium"
        >
          {{ submitError }}
        </p>

        <div class="mt-6 pt-4 border-t border-[var(--color-border)] flex items-center justify-between gap-3">
          <AppButton
            v-if="step > 1"
            data-testid="wizard-back-btn"
            variant="secondary"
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
            @click="handleNext"
          >
            {{ t('addDog.next') }}
          </AppButton>

          <AppButton
            v-else
            data-testid="wizard-save-btn"
            variant="primary"
            :loading="saving"
            :disabled="saving"
            @click="handleSave"
          >
            {{ saving ? t('addDog.savingDog') : t('addDog.saveDog') }}
          </AppButton>
        </div>
      </AppCard>
    </template>
  </div>
</template>
