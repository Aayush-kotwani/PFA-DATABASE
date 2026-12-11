<script setup>
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Camera, ImagePlus, Trash2 } from 'lucide-vue-next';

const props = defineProps({
  previewUrl: { type: String, default: '' },
  compressedSize: { type: Number, default: 0 },
  compressing: { type: Boolean, default: false },
  error: { type: String, default: '' },
  requiredError: { type: String, default: '' },
});

const emit = defineEmits(['select-file', 'remove']);

const { t } = useI18n();
const cameraInputRef = ref(null);
const galleryInputRef = ref(null);

const errorMessage = computed(() => {
  if (!props.error) return '';
  if (props.error === 'INVALID_IMAGE_TYPE') return t('addDog.invalidImageType');
  if (props.error === 'IMAGE_TOO_LARGE') return t('addDog.imageTooLarge');
  return t('addDog.compressionFailed');
});

const displayError = computed(() => errorMessage.value || props.requiredError);

const sizeKb = computed(() => Math.max(1, Math.round(props.compressedSize / 1024)));

function onFileChange(event) {
  const file = event.target?.files?.[0];
  if (file) {
    emit('select-file', file);
  }
  event.target.value = '';
}
</script>

<template>
  <div class="space-y-4">
    <p class="m-0 text-sm lg:text-base text-[var(--color-text-muted)]">
      {{ t('addDog.photoLimitHint') }}
    </p>

    <input
      ref="cameraInputRef"
      data-testid="photo-camera-input"
      type="file"
      accept="image/jpeg,image/png,image/webp"
      capture="environment"
      class="sr-only"
      @change="onFileChange"
    />
    <input
      ref="galleryInputRef"
      data-testid="photo-gallery-input"
      type="file"
      accept="image/jpeg,image/png,image/webp"
      class="sr-only"
      @change="onFileChange"
    />

    <div
      v-if="!previewUrl"
      class="min-h-[260px] lg:min-h-[320px] rounded-2xl border-2 border-dashed border-[var(--color-border-control)] bg-[var(--color-surface-subtle)] flex flex-col items-center justify-center p-6 text-center space-y-3"
    >
      <div class="relative flex items-center justify-center">
        <svg viewBox="0 0 120 90" class="w-28 h-20 text-[var(--color-text-muted)] opacity-55" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M24 72V50c0-10 7-18 16-20l8-14 10 8h14l8-10 8 14c7 4 10 12 10 22v22" />
          <path d="M40 72v-14M80 72v-14M24 54c-6-2-10-8-8-14" />
          <circle cx="52" cy="40" r="2" fill="currentColor" />
          <circle cx="70" cy="40" r="2" fill="currentColor" />
          <path d="M58 48l3 3 3-3" />
        </svg>
        <span class="absolute -bottom-1 -right-2 grid w-11 h-11 place-items-center rounded-full bg-[var(--color-primary)] text-white shadow-[var(--shadow-sm)]">
          <Camera class="w-5 h-5" aria-hidden="true" />
        </span>
      </div>
      <div class="space-y-1 max-w-sm">
        <p class="m-0 text-base lg:text-lg font-bold text-[var(--color-text-primary)]">
          {{ t('addDog.takeClearPhoto') }}
        </p>
        <p class="m-0 text-sm text-[var(--color-text-muted)]">
          {{ t('addDog.photoHelpsIdentify') }}
        </p>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <button
        type="button"
        data-testid="take-photo-btn"
        :disabled="compressing"
        class="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-base font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-primary)] disabled:opacity-50"
        @click="cameraInputRef?.click()"
      >
        <Camera class="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>{{ t('addDog.takePhoto') }}</span>
      </button>

      <button
        type="button"
        data-testid="choose-gallery-btn"
        :disabled="compressing"
        class="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-base font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-primary)] disabled:opacity-50"
        @click="galleryInputRef?.click()"
      >
        <ImagePlus class="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>{{ t('addDog.chooseGallery') }}</span>
      </button>
    </div>

    <p v-if="compressing" class="m-0 text-xs font-medium text-[var(--color-primary)]">
      {{ t('addDog.compressing') }}
    </p>

    <p
      v-if="displayError"
      role="alert"
      data-testid="photo-error"
      class="m-0 rounded-lg bg-[var(--color-danger-bg)] text-[var(--color-danger-text)] px-3 py-2 text-xs font-medium"
    >
      {{ displayError }}
    </p>

    <div
      v-if="previewUrl"
      data-testid="photo-preview-box"
      class="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3 space-y-3"
    >
      <img
        :src="previewUrl"
        alt="Compressed dog intake preview"
        class="w-full max-h-64 object-contain rounded-lg bg-[var(--color-surface)]"
      />
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-medium text-[var(--color-success-text)]">
          {{ t('addDog.compressedInfo', { size: sizeKb }) }}
        </span>
        <button
          type="button"
          data-testid="remove-photo-btn"
          class="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg text-xs font-semibold text-[var(--color-danger-text)] hover:bg-[var(--color-danger-bg)]"
          @click="emit('remove')"
        >
          <Trash2 class="w-4 h-4" aria-hidden="true" />
          <span>{{ t('addDog.removePhoto') }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
