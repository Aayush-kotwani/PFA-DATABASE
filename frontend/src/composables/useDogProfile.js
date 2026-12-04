import { computed, onUnmounted, ref, watch } from 'vue';
import { useQuery, useQueryClient } from '@tanstack/vue-query';
import { getDog, getDogQrBlob, rotateDogToken } from '@/api/dogs';
import { getDogPhotos } from '@/api/photos';
import { getDogCases } from '@/api/cases';
import { getDogVaccinations } from '@/api/vaccinations';

/**
 * Vue Query data & QR-blob lifecycle composable for DogProfileView (/dogs/:id).
 * @param {import('vue').Ref<string|number>} dogIdRef
 */
export function useDogProfile(dogIdRef) {
  const queryClient = useQueryClient();

  const qrBlobUrl = ref('');
  const qrLoading = ref(false);
  const qrError = ref('');

  function revokeQrUrl() {
    if (qrBlobUrl.value && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(qrBlobUrl.value);
    }
    qrBlobUrl.value = '';
  }

  const dogQuery = useQuery({
    queryKey: computed(() => ['dogs', 'detail', dogIdRef.value]),
    queryFn: () => getDog(dogIdRef.value),
    enabled: computed(() => Boolean(dogIdRef.value)),
  });

  const photosQuery = useQuery({
    queryKey: computed(() => ['dogs', 'photos', dogIdRef.value]),
    queryFn: () => getDogPhotos(dogIdRef.value),
    enabled: computed(() => Boolean(dogIdRef.value)),
  });

  const casesQuery = useQuery({
    queryKey: computed(() => ['dogs', 'cases', dogIdRef.value]),
    queryFn: () => getDogCases(dogIdRef.value),
    enabled: computed(() => Boolean(dogIdRef.value)),
  });

  const vaccinationsQuery = useQuery({
    queryKey: computed(() => ['dogs', 'vaccinations', dogIdRef.value]),
    queryFn: () => getDogVaccinations(dogIdRef.value),
    enabled: computed(() => Boolean(dogIdRef.value)),
  });

  async function loadQrBlob() {
    if (!dogIdRef.value) return;
    qrLoading.value = true;
    qrError.value = '';
    try {
      const blob = await getDogQrBlob(dogIdRef.value);
      revokeQrUrl();
      if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        qrBlobUrl.value = URL.createObjectURL(blob);
      }
    } catch (err) {
      qrError.value = err?.message || 'Failed to load QR code';
    } finally {
      qrLoading.value = false;
    }
  }

  async function rotateTokenAndRefreshQr() {
    await rotateDogToken(dogIdRef.value);
    await queryClient.invalidateQueries({ queryKey: ['dogs', 'detail', dogIdRef.value] });
    await loadQrBlob();
  }

  function invalidateDogQueries() {
    const id = dogIdRef.value;
    queryClient.invalidateQueries({ queryKey: ['dogs', 'detail', id] });
    queryClient.invalidateQueries({ queryKey: ['dogs', 'photos', id] });
    queryClient.invalidateQueries({ queryKey: ['dogs', 'cases', id] });
    queryClient.invalidateQueries({ queryKey: ['dogs', 'vaccinations', id] });
    queryClient.invalidateQueries({ queryKey: ['dogs', 'list'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['vaccinations'] });
  }

  watch(dogIdRef, () => {
    revokeQrUrl();
  });

  onUnmounted(() => {
    revokeQrUrl();
  });

  return {
    dogQuery,
    photosQuery,
    casesQuery,
    vaccinationsQuery,
    qrBlobUrl,
    qrLoading,
    qrError,
    loadQrBlob,
    rotateTokenAndRefreshQr,
    invalidateDogQueries,
  };
}
