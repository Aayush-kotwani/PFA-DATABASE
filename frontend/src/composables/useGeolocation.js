import { ref } from 'vue';

/**
 * Composable wrapping browser Geolocation API for 1-tap capture coordinates.
 * Permission denial or unavailability never blocks manual coordinate entry.
 */
export function useGeolocation() {
  const lat = ref(null);
  const lng = ref(null);
  const accuracy = ref(null);
  const loading = ref(false);
  const error = ref('');

  function locate() {
    error.value = '';
    if (
      typeof navigator === 'undefined' ||
      !navigator.geolocation ||
      typeof navigator.geolocation.getCurrentPosition !== 'function'
    ) {
      error.value = 'GEOLOCATION_UNAVAILABLE';
      return Promise.resolve(false);
    }

    loading.value = true;
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          lat.value = Number(pos.coords.latitude.toFixed(6));
          lng.value = Number(pos.coords.longitude.toFixed(6));
          accuracy.value = Math.round(pos.coords.accuracy || 0);
          loading.value = false;
          resolve(true);
        },
        (geoErr) => {
          loading.value = false;
          error.value = geoErr?.code === 1 ? 'GEOLOCATION_DENIED' : 'GEOLOCATION_FAILED';
          resolve(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        },
      );
    });
  }

  return {
    lat,
    lng,
    accuracy,
    loading,
    error,
    locate,
  };
}
