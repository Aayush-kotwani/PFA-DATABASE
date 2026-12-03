<script setup>
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Camera, ImagePlus, Trash2 } from 'lucide-vue-next';

const props = defineProps({
  previewUrl: { type: String, default: '' },
  compressedSize: { type: Number, default: 0 },
  compressing: { type: Boolean, default: false },
  error: { type: String, default: '' },
});

const emit = defineEmits(['select-file', 'remove', 'skip']);

const { t } = useI18n();
const cameraInputRef = ref(null);
const galleryInputRef = ref(null);

const errorMessage = computed(() => {
  if (!props.error) return '';
  if (props.error === 'INVALID_IMAGE_TYPE') return t('addDog.invalidImageType');
  if (props.error === 'IMAGE_TOO_LARGE') return t('addDog.imageTooLarge');
  return t('addDog.compressionFailed');
});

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
    <p class="m-0 text-xs text-[var(--color-text-muted)]">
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

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <button
        type="button"
        data-testid="take-photo-btn"
        :disabled="compressing"
        class="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-sm font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-primary)] disabled:opacity-50"
        @click="cameraInputRef?.click()"
      >
        <Camera class="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{{ t('addDog.takePhoto') }}</span>
      </button>

      <button
        type="button"
        data-testid="choose-gallery-btn"
        :disabled="compressing"
        class="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-sm font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-primary)] disabled:opacity-50"
        @click="galleryInputRef?.click()"
      >
        <ImagePlus class="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{{ t('addDog.chooseGallery') }}</span>
      </button>
    </div>

    <p v-if="compressing" class="m-0 text-xs font-medium text-[var(--color-primary)]">
      {{ t('addDog.compressing') }}
    </p>

    <p
      v-if="errorMessage"
      role="alert"
      data-testid="photo-error"
      class="m-0 rounded-lg bg-[var(--color-danger-bg)] text-[var(--color-danger-text)] px-3 py-2 text-xs font-medium"
    >
      {{ errorMessage }}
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

    <div v-if="!previewUrl" class="pt-1">
      <button
        type="button"
        data-testid="skip-photo-btn"
        class="inline-flex items-center justify-center min-h-[44px] px-3 text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] underline"
        @click="emit('skip')"
      >
        {{ t('addDog.skipPhoto') }}
      </button>
    </div>
  </div>
</template>
