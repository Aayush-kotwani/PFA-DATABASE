import { onUnmounted, ref } from 'vue';
import imageCompression from 'browser-image-compression';

export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB (backend/app/config.py)

/**
 * Handle camera/gallery image selection, MIME/size validation, compression (<= 1200px),
 * and safe object URL lifecycle cleanup.
 */
export function useImageCapture() {
  const compressedFile = ref(null);
  const previewUrl = ref('');
  const originalSize = ref(0);
  const compressedSize = ref(0);
  const compressing = ref(false);
  const error = ref('');

  function revokePreview() {
    if (previewUrl.value && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(previewUrl.value);
    }
    previewUrl.value = '';
  }

  function clearPhoto() {
    revokePreview();
    compressedFile.value = null;
    originalSize.value = 0;
    compressedSize.value = 0;
    error.value = '';
  }

  async function processFile(file) {
    error.value = '';
    if (!file) return false;

    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
      error.value = 'INVALID_IMAGE_TYPE';
      return false;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      error.value = 'IMAGE_TOO_LARGE';
      return false;
    }

    compressing.value = true;
    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: 1.5,
        maxWidthOrHeight: 1200,
        useWebWorker: true,
      });

      revokePreview();
      compressedFile.value = compressed;
      originalSize.value = file.size;
      compressedSize.value = compressed.size;
      previewUrl.value =
        typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
          ? URL.createObjectURL(compressed)
          : '';
      return true;
    } catch {
      error.value = 'IMAGE_COMPRESSION_FAILED';
      return false;
    } finally {
      compressing.value = false;
    }
  }

  onUnmounted(() => {
    clearPhoto();
  });

  return {
    compressedFile,
    previewUrl,
    originalSize,
    compressedSize,
    compressing,
    error,
    processFile,
    clearPhoto,
  };
}
