<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { ArrowLeft, Download, Printer } from 'lucide-vue-next';
import { getDog, getDogQrBlob } from '@/api/dogs';
import AppButton from '@/components/base/AppButton.vue';
import AppSkeleton from '@/components/base/AppSkeleton.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import ErrorState from '@/components/base/ErrorState.vue';

const route = useRoute();
const { t } = useI18n();

const dogId = computed(() => String(route.params.id || ''));
const dog = ref(null);
const qrObjectUrl = ref('');
const loading = ref(true);
const errorState = ref({ status: null, message: '' });

function revokeQrUrl() {
  if (qrObjectUrl.value && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(qrObjectUrl.value);
  }
  qrObjectUrl.value = '';
}

/**
 * Compute high-contrast foreground color (#FFFFFF or #0F2922) for an area hex banner.
 * @param {string} hex
 */
function getContrastTextColor(hex) {
  if (!hex || typeof hex !== 'string') return '#0F2922';
  const cleaned = hex.replace('#', '');
  if (cleaned.length !== 6) return '#0F2922';
  const r = Number.parseInt(cleaned.slice(0, 2), 16);
  const g = Number.parseInt(cleaned.slice(2, 4), 16);
  const b = Number.parseInt(cleaned.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.58 ? '#0F2922' : '#FFFFFF';
}

const bannerTextColor = computed(() =>
  getContrastTextColor(dog.value?.area?.color_hex),
);

async function loadTagData() {
  if (!dogId.value) return;
  loading.value = true;
  errorState.value = { status: null, message: '' };
  try {
    const [dogData, qrBlob] = await Promise.all([
      getDog(dogId.value),
      getDogQrBlob(dogId.value),
    ]);
    revokeQrUrl();
    dog.value = dogData;
    if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      qrObjectUrl.value = URL.createObjectURL(qrBlob);
    }
  } catch (err) {
    dog.value = null;
    errorState.value = {
      status: err?.status || null,
      message: err?.message || t('errors.serverErrorDesc'),
    };
  } finally {
    loading.value = false;
  }
}

function handlePrint() {
  if (typeof window !== 'undefined' && typeof window.print === 'function') {
    window.print();
  }
}

watch(dogId, () => {
  loadTagData();
}, { immediate: true });

onBeforeUnmount(() => {
  revokeQrUrl();
});
</script>

<template>
  <div class="max-w-2xl mx-auto space-y-5">
    <!-- Screen-only toolbar -->
    <div class="print:hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <RouterLink
        :to="`/dogs/${dogId}`"
        class="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-lg border border-[var(--color-border)] text-sm font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)] self-start"
      >
        <ArrowLeft class="w-4 h-4" aria-hidden="true" />
        <span>{{ t('dogTag.backToProfile') }}</span>
      </RouterLink>

      <div v-if="dog && qrObjectUrl" class="flex flex-wrap items-center gap-2">
        <a
          data-testid="download-qr-link"
          :href="qrObjectUrl"
          :download="`${dog.dog_code}_qr.png`"
          class="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-sm font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)]"
        >
          <Download class="w-4 h-4" aria-hidden="true" />
          <span>{{ t('dogTag.downloadQr') }}</span>
        </a>

        <AppButton data-testid="print-tag-btn" variant="primary" @click="handlePrint">
          <Printer class="w-4 h-4" aria-hidden="true" />
          <span>{{ t('dogTag.printTag') }}</span>
        </AppButton>
      </div>
    </div>

    <div v-if="loading" data-testid="tag-loading" class="space-y-4">
      <AppSkeleton height="220px" />
    </div>

    <EmptyState
      v-else-if="errorState.status === 404"
      data-testid="tag-not-found"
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
      v-else-if="errorState.message"
      data-testid="tag-error"
      :message="errorState.message"
      :loading="loading"
      @retry="loadTagData"
    />

    <template v-else-if="dog">
      <p
        class="print:hidden m-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-info-bg)] text-[var(--color-info-text)] px-4 py-3 text-xs"
      >
        {{ t('dogTag.p18Notice', { id: dog.id }) }}
      </p>

      <!-- Printable 85mm x 54mm Collar/Kennel Tag -->
      <div class="flex justify-center py-2">
        <article
          data-testid="printable-dog-tag"
          class="printable-tag w-[85mm] min-h-[54mm] max-w-full rounded-xl border-2 border-[#0F2922] bg-white text-[#0F2922] overflow-hidden shadow-[var(--shadow-md)] print:shadow-none flex flex-col"
        >
          <header
            data-testid="tag-area-banner"
            class="px-3 py-2 border-b-2 border-[#0F2922] flex items-center justify-between gap-2"
            :style="{
              backgroundColor: dog.area?.color_hex || '#E2E8F0',
              color: bannerTextColor,
            }"
          >
            <span class="text-xs font-bold leading-tight truncate">
              {{ dog.area?.name || '' }}
            </span>
            <span class="text-[11px] font-bold uppercase tracking-wider shrink-0">
              {{ dog.area?.short_code || '' }}
            </span>
          </header>

          <div class="flex-1 p-3 flex items-center gap-3">
            <img
              v-if="qrObjectUrl"
              data-testid="tag-qr-img"
              :src="qrObjectUrl"
              :alt="t('dogTag.qrAlt', { code: dog.dog_code })"
              class="w-24 h-24 shrink-0 border border-[#CBD5E1] bg-white p-1 object-contain"
            />

            <div class="min-w-0 space-y-1">
              <p class="m-0 text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                {{ t('dogTag.staffTagLabel') }}
              </p>
              <p
                data-testid="tag-dog-code"
                class="m-0 text-xl font-extrabold tracking-tight tabular-nums text-[#0F2922] break-all"
              >
                {{ dog.dog_code }}
              </p>
            </div>
          </div>
        </article>
      </div>
    </template>
  </div>
</template>

<style scoped>
.printable-tag {
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

@media print {
  .printable-tag {
    margin: 0 auto;
    break-inside: avoid;
  }
}
</style>
