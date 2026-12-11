<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { MapPin, ExternalLink } from 'lucide-vue-next';
import AreaChip from '@/components/domain/AreaChip.vue';

const props = defineProps({
  form: { type: Object, required: true },
  errors: { type: Object, default: () => ({}) },
  areas: { type: Array, default: () => [] },
  gpsLoading: { type: Boolean, default: false },
  gpsAccuracy: { type: Number, default: null },
  gpsError: { type: String, default: '' },
});

const emit = defineEmits(['update-field', 'locate']);
const { t } = useI18n();

const selectedArea = computed(() =>
  props.areas.find((a) => String(a.id) === String(props.form.area_id)) || null,
);

const hasCoords = computed(
  () =>
    props.form.latitude !== '' &&
    props.form.latitude !== null &&
    props.form.longitude !== '' &&
    props.form.longitude !== null,
);

const previewMapsUrl = computed(() =>
  hasCoords.value
    ? `https://www.google.com/maps?q=${encodeURIComponent(`${props.form.latitude},${props.form.longitude}`)}`
    : '',
);

const gpsErrorText = computed(() => {
  if (!props.gpsError) return '';
  return props.gpsError === 'GEOLOCATION_DENIED'
    ? t('addDog.gpsDenied')
    : t('addDog.gpsFailed');
});
</script>

<template>
  <div class="space-y-4">
    <!-- Area -->
    <div>
      <label for="dog-area-id" class="block text-sm lg:text-base font-semibold text-[var(--color-text-secondary)] mb-1">
        {{ t('dogs.areaLabel') }} *
      </label>
      <select
        id="dog-area-id"
        data-testid="step2-area-select"
        :value="form.area_id"
        :aria-invalid="Boolean(errors.area_id)"
        :aria-describedby="errors.area_id ? 'err-area-id' : undefined"
        class="w-full min-h-[48px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-base lg:text-[17px] text-[var(--color-text-primary)]"
        @change="emit('update-field', 'area_id', $event.target.value)"
      >
        <option value="">{{ t('addDog.selectArea') }}</option>
        <option v-for="area in areas" :key="area.id" :value="String(area.id)">
          {{ area.name }} ({{ area.short_code }})
        </option>
      </select>
      <div v-if="selectedArea" class="mt-2">
        <AreaChip
          :name="selectedArea.name"
          :color-hex="selectedArea.color_hex"
          :ward="selectedArea.ward_no || ''"
        />
      </div>
      <p
        v-if="errors.area_id"
        id="err-area-id"
        role="alert"
        class="mt-1 mb-0 text-xs font-medium text-[var(--color-danger-text)]"
      >
        {{ errors.area_id }}
      </p>
    </div>

    <!-- 1-Tap GPS -->
    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3 space-y-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          data-testid="gps-locate-btn"
          :disabled="gpsLoading"
          class="inline-flex items-center gap-2 min-h-[48px] px-4 rounded-lg bg-[var(--color-primary)] text-white text-sm lg:text-base font-semibold hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
          @click="emit('locate')"
        >
          <MapPin class="w-5 h-5" aria-hidden="true" />
          <span>{{ gpsLoading ? t('addDog.locating') : t('addDog.useCurrentLocation') }}</span>
        </button>

        <span v-if="gpsAccuracy !== null" class="text-xs text-[var(--color-text-secondary)]">
          {{ t('addDog.gpsAccuracy', { meters: gpsAccuracy }) }}
        </span>
      </div>

      <p
        v-if="gpsErrorText"
        role="alert"
        data-testid="gps-error"
        class="m-0 text-xs font-medium text-[var(--color-warning-text)]"
      >
        {{ gpsErrorText }}
      </p>

      <a
        v-if="previewMapsUrl"
        :href="previewMapsUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-1 min-h-[44px] text-xs font-medium text-[var(--color-link)] hover:underline"
      >
        <span>{{ t('addDog.previewMap') }}</span>
        <ExternalLink class="w-3.5 h-3.5" aria-hidden="true" />
      </a>
    </div>

    <!-- Coordinates -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="dog-lat" class="block text-xs font-medium text-[var(--color-text-muted)] mb-1">
          {{ t('addDog.latitude') }}
        </label>
        <input
          id="dog-lat"
          data-testid="step2-lat-input"
          type="number"
          step="any"
          :value="form.latitude"
          :aria-invalid="Boolean(errors.latitude)"
          :aria-describedby="errors.latitude ? 'err-latitude' : undefined"
          class="w-full min-h-[44px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm text-[var(--color-text-primary)]"
          @input="emit('update-field', 'latitude', $event.target.value)"
        />
        <p
          v-if="errors.latitude"
          id="err-latitude"
          role="alert"
          class="mt-1 mb-0 text-xs font-medium text-[var(--color-danger-text)]"
        >
          {{ errors.latitude }}
        </p>
      </div>

      <div>
        <label for="dog-lng" class="block text-xs font-medium text-[var(--color-text-muted)] mb-1">
          {{ t('addDog.longitude') }}
        </label>
        <input
          id="dog-lng"
          data-testid="step2-lng-input"
          type="number"
          step="any"
          :value="form.longitude"
          :aria-invalid="Boolean(errors.longitude)"
          :aria-describedby="errors.longitude ? 'err-longitude' : undefined"
          class="w-full min-h-[44px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm text-[var(--color-text-primary)]"
          @input="emit('update-field', 'longitude', $event.target.value)"
        />
        <p
          v-if="errors.longitude"
          id="err-longitude"
          role="alert"
          class="mt-1 mb-0 text-xs font-medium text-[var(--color-danger-text)]"
        >
          {{ errors.longitude }}
        </p>
      </div>
    </div>

    <!-- Address & Landmark -->
    <div>
      <label for="dog-address" class="block text-xs font-medium text-[var(--color-text-muted)] mb-1">
        {{ t('addDog.captureAddress') }}
      </label>
      <input
        id="dog-address"
        type="text"
        :value="form.capture_address"
        class="w-full min-h-[44px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm text-[var(--color-text-primary)]"
        @input="emit('update-field', 'capture_address', $event.target.value)"
      />
    </div>

    <div>
      <label for="dog-landmark" class="block text-xs font-medium text-[var(--color-text-muted)] mb-1">
        {{ t('addDog.landmark') }} *
      </label>
      <input
        id="dog-landmark"
        type="text"
        maxlength="200"
        :value="form.landmark"
        :aria-invalid="Boolean(errors.landmark)"
        :aria-describedby="errors.landmark ? 'err-landmark' : undefined"
        class="w-full min-h-[44px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm text-[var(--color-text-primary)]"
        @input="emit('update-field', 'landmark', $event.target.value)"
      />
      <p
        v-if="errors.landmark"
        id="err-landmark"
        role="alert"
        class="mt-1 mb-0 text-xs font-medium text-[var(--color-danger-text)]"
      >
        {{ errors.landmark }}
      </p>
    </div>
  </div>
</template>
