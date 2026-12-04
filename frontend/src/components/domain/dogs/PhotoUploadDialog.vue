<script setup>
import { nextTick, onUnmounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { X } from 'lucide-vue-next';
import { PHOTO_TYPES } from '@/utils/constants';
import { useImageCapture } from '@/composables/useImageCapture';
import AppButton from '@/components/base/AppButton.vue';
import StepPhotoCapture from '@/components/domain/dogs/StepPhotoCapture.vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  uploading: { type: Boolean, default: false },
  serverError: { type: String, default: '' },
});

const emit = defineEmits(['close', 'submit']);
const { t } = useI18n();

const dialogRef = ref(null);
const photoType = ref('intake');
const isPrimary = ref(false);
let prevFocused = null;

const {
  compressedFile,
  previewUrl,
  compressedSize,
  compressing,
  error: photoError,
  processFile,
  clearPhoto,
} = useImageCapture();

function onKeydown(event) {
  if (props.open && event.key === 'Escape') {
    event.preventDefault();
    emit('close');
  }
}

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      prevFocused = document.activeElement;
      photoType.value = 'intake';
      isPrimary.value = false;
      clearPhoto();
      document.addEventListener('keydown', onKeydown);
      await nextTick();
      dialogRef.value?.querySelector('select, button')?.focus();
    } else {
      document.removeEventListener('keydown', onKeydown);
      clearPhoto();
      prevFocused?.focus?.();
      prevFocused = null;
    }
  },
);

onUnmounted(() => document.removeEventListener('keydown', onKeydown));

function handleUpload() {
  if (!compressedFile.value) return;
  emit('submit', {
    file: compressedFile.value,
    photo_type: photoType.value,
    is_primary: isPrimary.value,
  });
}
</script>

<template>
  <Teleport to="body">
    <div v-if="open" data-testid="photo-upload-dialog" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="fixed inset-0 bg-black/50" aria-hidden="true" @click="emit('close')" />
      <div
        ref="dialogRef"
        role="dialog"
        aria-modal="true"
        :aria-label="t('dogProfile.addPhoto')"
        class="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl space-y-4"
      >
        <div class="flex items-center justify-between">
          <h3 class="m-0 text-base font-bold text-[var(--color-text-primary)]">
            {{ t('dogProfile.addPhoto') }}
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

        <div class="space-y-3">
          <div>
            <label for="upload-photo-type" class="block text-xs font-medium text-[var(--color-text-muted)] mb-1">
              {{ t('dogProfile.photoType') }}
            </label>
            <select
              id="upload-photo-type"
              v-model="photoType"
              class="w-full min-h-[44px] px-3 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-sm"
            >
              <option v-for="pt in PHOTO_TYPES" :key="pt" :value="pt">
                {{ t(`dogProfile.photoTypes.${pt}`) }}
              </option>
            </select>
          </div>

          <label class="inline-flex items-center gap-2 min-h-[44px] text-sm cursor-pointer">
            <input v-model="isPrimary" type="checkbox" class="w-4 h-4 rounded" />
            <span>{{ t('dogProfile.setPrimary') }}</span>
          </label>

          <StepPhotoCapture
            :preview-url="previewUrl"
            :compressed-size="compressedSize"
            :compressing="compressing"
            :error="photoError"
            @select-file="processFile"
            @remove="clearPhoto"
            @skip="emit('close')"
          />

          <p v-if="serverError" role="alert" class="m-0 rounded-lg bg-[var(--color-danger-bg)] text-[var(--color-danger-text)] px-3 py-2 text-xs font-medium">
            {{ serverError }}
          </p>

          <div class="flex justify-end gap-2 pt-2">
            <AppButton variant="secondary" :disabled="uploading" @click="emit('close')">
              {{ t('common.cancel') }}
            </AppButton>
            <AppButton
              variant="primary"
              :loading="uploading"
              :disabled="!compressedFile || compressing || uploading"
              @click="handleUpload"
            >
              {{ uploading ? t('dogProfile.uploadingPhoto') : t('dogProfile.uploadPhoto') }}
            </AppButton>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
