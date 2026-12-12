<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useQuery, useQueryClient } from '@tanstack/vue-query';
import { AlertCircle, MapPin, ExternalLink } from 'lucide-vue-next';
import { getDog, updateDog } from '@/api/dogs';
import { buildDogUpdatePayload, normalizePhone10Digits, validateDogUpdate } from '@/forms/dogSchema';
import { usePermissions } from '@/composables/usePermissions';
import { useGeolocation } from '@/composables/useGeolocation';
import { useUiStore } from '@/stores/ui';
import AppButton from '@/components/base/AppButton.vue';
import AppCard from '@/components/base/AppCard.vue';
import AppSkeleton from '@/components/base/AppSkeleton.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import ErrorState from '@/components/base/ErrorState.vue';
import AreaChip from '@/components/domain/AreaChip.vue';
import StepDogDetails from '@/components/domain/dogs/StepDogDetails.vue';

const route = useRoute();
const router = useRouter();
const { t } = useI18n();
const queryClient = useQueryClient();
const uiStore = useUiStore();
const { canViewGuardianPhone } = usePermissions();
const { lat, lng, accuracy, loading: gpsLoading, error: gpsError, locate } = useGeolocation();

const dogId = computed(() => String(route.params.id || ''));
const formRef = ref(null);
const fieldErrors = ref({});
const submitError = ref('');
const saving = ref(false);

const form = reactive({
  latitude: '',
  longitude: '',
  capture_address: '',
  landmark: '',
  dog_name: '',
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

const dogQuery = useQuery({
  queryKey: computed(() => ['dogs', 'detail', dogId.value]),
  queryFn: () => getDog(dogId.value),
  enabled: computed(() => Boolean(dogId.value)),
});

const dog = computed(() => dogQuery.data.value || null);
const isNotFound = computed(() => dogQuery.error.value?.status === 404);

watch(
  dog,
  (val) => {
    if (!val) return;
    for (const key of Object.keys(form)) {
      if (key === 'ear_notch_done' || key === 'is_pregnant') {
        form[key] = Boolean(val[key]);
      } else if (key === 'guardian_phone') {
        form[key] = val[key] ? normalizePhone10Digits(val[key]) : '';
      } else {
        form[key] = val[key] ?? '';
      }
    }
  },
  { immediate: true },
);

const previewMapsUrl = computed(() =>
  form.latitude !== '' && form.longitude !== ''
    ? `https://www.google.com/maps?q=${encodeURIComponent(`${form.latitude},${form.longitude}`)}`
    : '',
);

function updateField(key, value) {
  form[key] = value;
  if (fieldErrors.value[key]) {
    const next = { ...fieldErrors.value };
    delete next[key];
    fieldErrors.value = next;
  }
}

function onPhoneInput(e) {
  const digits = normalizePhone10Digits(e.target.value);
  if (e.target.value !== digits) {
    e.target.value = digits;
  }
  updateField('guardian_phone', digits);
}

async function handleLocate() {
  if (await locate()) {
    updateField('latitude', lat.value);
    updateField('longitude', lng.value);
  }
}

async function handleSubmit() {
  if (saving.value) return;
  submitError.value = '';
  const res = validateDogUpdate(form);
  if (!res.success) {
    fieldErrors.value = res.errors;
    await nextTick();
    formRef.value?.querySelector('[aria-invalid="true"]')?.focus?.();
    return;
  }

  fieldErrors.value = {};
  saving.value = true;
  try {
    const payload = buildDogUpdatePayload(res.data, canViewGuardianPhone.value);
    await updateDog(dogId.value, payload);
    queryClient.invalidateQueries({ queryKey: ['dogs', 'detail', dogId.value] });
    queryClient.invalidateQueries({ queryKey: ['dog', dogId.value] });
    queryClient.invalidateQueries({ queryKey: ['dogs'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    uiStore.addToast({ severity: 'success', message: t('editDog.savedToast') });
    await router.push(`/dogs/${dogId.value}`);
  } catch (err) {
    if (err?.details && typeof err.details === 'object') {
      fieldErrors.value = err.details;
    }
    submitError.value = err?.message || t('errors.serverErrorDesc');
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <div ref="formRef" class="max-w-6xl mx-auto space-y-6">
    <div v-if="dogQuery.isPending.value" data-testid="edit-dog-loading" class="space-y-4">
      <AppSkeleton height="88px" />
      <AppSkeleton height="320px" />
    </div>

    <EmptyState
      v-else-if="isNotFound"
      data-testid="edit-dog-not-found"
      :title="t('editDog.notFoundTitle')"
      :description="t('editDog.notFoundDesc')"
    >
      <template #action>
        <RouterLink
          to="/dogs"
          class="inline-flex items-center justify-center min-h-[44px] px-4 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold"
        >
          {{ t('nav.dogs') }}
        </RouterLink>
      </template>
    </EmptyState>

    <ErrorState
      v-else-if="dogQuery.isError.value"
      data-testid="edit-dog-error"
      :message="dogQuery.error.value?.message || ''"
      :loading="dogQuery.isFetching.value"
      @retry="dogQuery.refetch()"
    />

    <form v-else-if="dog" class="space-y-5 md:space-y-6" @submit.prevent="handleSubmit">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div class="space-y-1">
          <div class="flex items-center gap-3 flex-wrap">
            <h2 class="m-0 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
              {{ t('editDog.title') }}: <span class="font-mono">{{ dog.dog_code }}</span>
            </h2>
            <AreaChip v-if="dog.area" :name="dog.area.name" :color-hex="dog.area.color_hex" />
          </div>
          <p class="m-0 text-sm lg:text-base text-[var(--color-text-muted)]">
            {{ t('editDog.areaImmutableNote') }}
          </p>
        </div>

        <RouterLink
          :to="`/dogs/${dog.id}`"
          class="inline-flex items-center justify-center min-h-[48px] px-5 rounded-xl border border-[var(--color-border)] text-sm lg:text-base font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] shrink-0"
        >
          {{ t('common.cancel') }}
        </RouterLink>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-6 items-start">
        <!-- Left Column: Area & Location + Medical Information -->
        <div class="space-y-6">
          <AppCard :title="t('editDog.locationSection')">
            <div class="space-y-4">
              <div class="flex flex-wrap items-center gap-3">
                <AppButton variant="secondary" class="min-h-[48px] px-4 text-sm lg:text-base" :loading="gpsLoading" :disabled="gpsLoading" @click="handleLocate">
                  <MapPin class="w-5 h-5" aria-hidden="true" />
                  <span>{{ gpsLoading ? t('addDog.locating') : t('addDog.useCurrentLocation') }}</span>
                </AppButton>
                <span v-if="accuracy !== null" class="text-sm text-[var(--color-text-muted)]">
                  {{ t('addDog.gpsAccuracy', { meters: accuracy }) }}
                </span>
                <a
                  v-if="previewMapsUrl"
                  :href="previewMapsUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 min-h-[48px] text-sm lg:text-base font-semibold text-[var(--color-link)] hover:underline"
                >
                  <span>{{ t('addDog.previewMap') }}</span>
                  <ExternalLink class="w-5 h-5" aria-hidden="true" />
                </a>
              </div>
              <p v-if="gpsError" role="alert" class="m-0 text-sm text-[var(--color-warning-text)]">
                {{ gpsError === 'GEOLOCATION_DENIED' ? t('addDog.gpsDenied') : t('addDog.gpsFailed') }}
              </p>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="edit-lat" class="block text-sm lg:text-base font-semibold text-[var(--color-text-primary)] mb-1">
                    {{ t('addDog.latitude') }}
                  </label>
                  <input
                    id="edit-lat"
                    data-testid="edit-lat-input"
                    :value="form.latitude"
                    type="number"
                    step="any"
                    :aria-invalid="Boolean(fieldErrors.latitude)"
                    :aria-describedby="fieldErrors.latitude ? 'edit-err-lat' : undefined"
                    class="w-full min-h-[48px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base lg:text-[17px] text-[var(--color-text-primary)]"
                    @input="updateField('latitude', $event.target.value)"
                  />
                  <p v-if="fieldErrors.latitude" id="edit-err-lat" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">
                    {{ fieldErrors.latitude }}
                  </p>
                </div>
                <div>
                  <label for="edit-lng" class="block text-sm lg:text-base font-semibold text-[var(--color-text-primary)] mb-1">
                    {{ t('addDog.longitude') }}
                  </label>
                  <input
                    id="edit-lng"
                    data-testid="edit-lng-input"
                    :value="form.longitude"
                    type="number"
                    step="any"
                    :aria-invalid="Boolean(fieldErrors.longitude)"
                    :aria-describedby="fieldErrors.longitude ? 'edit-err-lng' : undefined"
                    class="w-full min-h-[48px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base lg:text-[17px] text-[var(--color-text-primary)]"
                    @input="updateField('longitude', $event.target.value)"
                  />
                  <p v-if="fieldErrors.longitude" id="edit-err-lng" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">
                    {{ fieldErrors.longitude }}
                  </p>
                </div>
                <div>
                  <label for="edit-address" class="block text-sm lg:text-base font-semibold text-[var(--color-text-primary)] mb-1">
                    {{ t('addDog.captureAddress') }}
                  </label>
                  <input id="edit-address" :value="form.capture_address" type="text" class="w-full min-h-[48px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base lg:text-[17px] text-[var(--color-text-primary)]" @input="updateField('capture_address', $event.target.value)" />
                </div>
                <div>
                  <label for="edit-landmark" class="block text-sm lg:text-base font-semibold text-[var(--color-text-primary)] mb-1">
                    {{ t('addDog.landmark') }} *
                  </label>
                  <input
                    id="edit-landmark"
                    data-testid="edit-landmark-input"
                    :value="form.landmark"
                    type="text"
                    maxlength="200"
                    :aria-invalid="Boolean(fieldErrors.landmark)"
                    :aria-describedby="fieldErrors.landmark ? 'edit-err-landmark' : undefined"
                    class="w-full min-h-[48px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base lg:text-[17px] text-[var(--color-text-primary)]"
                    @input="updateField('landmark', $event.target.value)"
                  />
                  <p v-if="fieldErrors.landmark" id="edit-err-landmark" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">
                    {{ fieldErrors.landmark }}
                  </p>
                </div>
              </div>
            </div>
          </AppCard>

          <AppCard :title="t('editDog.medicalSection')">
            <div class="space-y-4">
              <div>
                <label for="edit-med-cond" class="block text-sm lg:text-base font-semibold text-[var(--color-text-primary)] mb-1">
                  {{ t('addDog.medicalConditions') }}
                </label>
                <textarea id="edit-med-cond" :value="form.medical_conditions" rows="3" class="w-full p-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base lg:text-[17px] text-[var(--color-text-primary)]" @input="updateField('medical_conditions', $event.target.value)" />
              </div>
              <div>
                <label for="edit-med-hist" class="block text-sm lg:text-base font-semibold text-[var(--color-text-primary)] mb-1">
                  {{ t('addDog.medicalHistory') }}
                </label>
                <textarea id="edit-med-hist" :value="form.medical_history" rows="3" class="w-full p-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base lg:text-[17px] text-[var(--color-text-primary)]" @input="updateField('medical_history', $event.target.value)" />
              </div>
            </div>
          </AppCard>
        </div>

        <!-- Right Column: Physical Details + Guardian -->
        <div class="space-y-6">
          <AppCard :title="t('editDog.detailsSection')">
            <StepDogDetails :form="form" :errors="fieldErrors" @update-field="updateField" />
          </AppCard>

          <AppCard :title="t('editDog.guardianSection')">
            <div class="space-y-4">
              <div>
                <label for="edit-guardian-name" class="block text-sm lg:text-base font-semibold text-[var(--color-text-primary)] mb-1">
                  {{ t('addDog.guardianName') }}
                </label>
                <input
                  id="edit-guardian-name"
                  :value="form.guardian_name"
                  type="text"
                  maxlength="100"
                  :aria-invalid="Boolean(fieldErrors.guardian_name)"
                  :aria-describedby="fieldErrors.guardian_name ? 'err-edit-guardian-name' : undefined"
                  :class="[
                    'w-full min-h-[48px] px-3 rounded-lg border bg-[var(--color-surface)] text-base lg:text-[17px] text-[var(--color-text-primary)]',
                    fieldErrors.guardian_name ? 'border-2 border-[var(--color-danger-text)]' : 'border-[var(--color-border-control)]',
                  ]"
                  @input="updateField('guardian_name', $event.target.value)"
                />
                <div
                  v-if="fieldErrors.guardian_name"
                  id="err-edit-guardian-name"
                  role="alert"
                  class="mt-2 flex items-center gap-2 rounded-xl border border-[var(--color-danger-text)]/40 bg-[var(--color-danger-bg)] px-3.5 py-2.5 text-sm lg:text-base font-semibold text-[var(--color-danger-text)] shadow-[var(--shadow-sm)]"
                >
                  <AlertCircle class="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{{ fieldErrors.guardian_name }}</span>
                </div>
              </div>
              <div v-if="canViewGuardianPhone">
                <label for="edit-guardian-phone" class="block text-sm lg:text-base font-semibold text-[var(--color-text-primary)] mb-1">
                  {{ t('addDog.guardianPhone') }}
                </label>
                <div
                  :class="[
                    'flex items-stretch rounded-lg border bg-[var(--color-surface)] overflow-hidden focus-within:ring-2 focus-within:ring-[var(--color-link)]',
                    fieldErrors.guardian_phone ? 'border-2 border-[var(--color-danger-text)]' : 'border-[var(--color-border-control)]',
                  ]"
                >
                  <span
                    data-testid="edit-phone-prefix-91"
                    class="inline-flex items-center px-3 bg-[var(--color-surface-subtle)] border-r border-[var(--color-border)] text-sm lg:text-base font-semibold text-[var(--color-text-secondary)] select-none shrink-0"
                    aria-hidden="true"
                  >
                    +91
                  </span>
                  <input
                    id="edit-guardian-phone"
                    data-testid="edit-guardian-phone"
                    :value="form.guardian_phone"
                    type="tel"
                    inputmode="numeric"
                    maxlength="10"
                    :aria-invalid="Boolean(fieldErrors.guardian_phone)"
                    :aria-describedby="fieldErrors.guardian_phone ? 'err-edit-guardian-phone' : undefined"
                    class="w-full min-h-[48px] px-3 bg-transparent border-0 outline-none text-base lg:text-[17px] text-[var(--color-text-primary)] tabular-nums"
                    @input="onPhoneInput"
                  />
                </div>
                <div
                  v-if="fieldErrors.guardian_phone"
                  id="err-edit-guardian-phone"
                  role="alert"
                  class="mt-2 flex items-center gap-2 rounded-xl border border-[var(--color-danger-text)]/40 bg-[var(--color-danger-bg)] px-3.5 py-2.5 text-sm lg:text-base font-semibold text-[var(--color-danger-text)] shadow-[var(--shadow-sm)]"
                >
                  <AlertCircle class="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{{ fieldErrors.guardian_phone }}</span>
                </div>
              </div>
            </div>
          </AppCard>
        </div>
      </div>

      <p
        v-if="submitError"
        role="alert"
        data-testid="edit-dog-submit-error"
        class="m-0 rounded-lg bg-[var(--color-danger-bg)] text-[var(--color-danger-text)] px-3 py-2 text-xs font-medium"
      >
        {{ submitError }}
      </p>

      <div class="flex justify-end gap-3 pt-2">
        <AppButton data-testid="edit-save-btn" type="submit" variant="primary" class="min-h-[48px] px-6 text-base" :loading="saving" :disabled="saving">
          {{ saving ? t('editDog.savingChanges') : t('editDog.saveChanges') }}
        </AppButton>
      </div>
    </form>
  </div>
</template>
