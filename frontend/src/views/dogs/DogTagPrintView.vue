<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { Download, Printer } from 'lucide-vue-next';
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

const bannerAreaLabel = computed(() => {
  const name = dog.value?.area?.name || '';
  const shortCode = dog.value?.area?.short_code || '';
  if (!name && !shortCode) return '';
  return shortCode ? `${name} • ${shortCode}` : name;
});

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
  <div class="max-w-6xl lg:max-w-[1440px] mx-auto space-y-6 print:max-w-none print:space-y-0">
    <!-- Screen-only Page Header -->
    <header class="print:hidden space-y-1.5">
      <h1 class="m-0 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
        {{ t('dogTag.pageTitle') }}
      </h1>
      <p class="m-0 text-base sm:text-lg text-[var(--color-text-muted)]">
        {{ t('dogTag.pageSubtitle') }}
      </p>
    </header>

    <div v-if="loading" data-testid="tag-loading" class="space-y-4">
      <AppSkeleton height="280px" />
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

    <div v-else-if="dog" class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start print:block">
      <!-- Left Column: Preview Stage (7 cols) -->
      <div class="lg:col-span-7 print:w-full">
        <div class="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6 sm:p-10 lg:p-14 flex items-center justify-center print:p-0 print:border-0 print:bg-transparent">
          <article
            data-testid="printable-dog-tag"
            class="printable-tag bg-white text-[#0F2922] rounded-2xl shadow-[var(--shadow-lg)] overflow-hidden w-full max-w-[400px] lg:max-w-[680px] print:w-[85mm] print:min-h-[54mm] print:rounded-xl print:border-2 print:border-[#0F2922] print:shadow-none flex flex-col"
          >
            <header
              data-testid="tag-area-banner"
              class="px-4 py-3 lg:px-8 lg:py-5 text-center"
              :style="{
                backgroundColor: dog.area?.color_hex || '#E2E8F0',
                color: bannerTextColor,
              }"
            >
              <span class="text-xs sm:text-sm lg:text-2xl font-bold uppercase tracking-wider leading-tight">
                {{ t('dogTag.areaPrefix') }} {{ bannerAreaLabel }}
              </span>
            </header>

            <div class="p-6 lg:p-10 flex items-center justify-between gap-4 lg:gap-8 flex-1">
              <div class="min-w-0 space-y-1.5 lg:space-y-3">
                <p
                  data-testid="tag-dog-code"
                  class="m-0 text-2xl sm:text-3xl lg:text-5xl font-extrabold tracking-tight tabular-nums text-[#0F2922] break-all"
                >
                  {{ dog.dog_code }}
                </p>
                <p class="m-0 text-xs sm:text-sm lg:text-xl font-medium text-[#475569]">
                  {{ t('dogTag.staffIdSubtitle') }}
                </p>
              </div>

              <img
                v-if="qrObjectUrl"
                data-testid="tag-qr-img"
                :src="qrObjectUrl"
                :alt="t('dogTag.qrAlt', { code: dog.dog_code })"
                class="w-28 h-28 sm:w-32 sm:h-32 lg:w-64 lg:h-64 shrink-0 bg-white object-contain"
              />
            </div>
          </article>
        </div>
      </div>

      <!-- Right Column: Print Settings, Notice & Actions (5 cols) -->
      <aside class="lg:col-span-5 print:hidden space-y-4 lg:space-y-6">
        <section class="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 lg:p-8 shadow-[var(--shadow-xs)] space-y-3 lg:space-y-5">
          <h2 class="m-0 text-lg lg:text-3xl font-bold text-[var(--color-text-primary)]">
            {{ t('dogTag.printSettingsTitle') }}
          </h2>
          <dl class="m-0 space-y-2 lg:space-y-3.5 text-sm lg:text-xl text-[var(--color-text-secondary)]">
            <div class="flex items-center justify-between gap-2">
              <dt class="text-[var(--color-text-muted)]">{{ t('dogTag.tagSizeLabel') }}</dt>
              <dd class="m-0 font-semibold text-[var(--color-text-primary)] tabular-nums">{{ t('dogTag.tagSizeValue') }}</dd>
            </div>
            <div class="flex items-center justify-between gap-2">
              <dt class="text-[var(--color-text-muted)]">{{ t('dogTag.paperTypeLabel') }}</dt>
              <dd class="m-0 font-semibold text-[var(--color-text-primary)]">{{ t('dogTag.paperTypeValue') }}</dd>
            </div>
            <div class="flex items-center justify-between gap-2">
              <dt class="text-[var(--color-text-muted)]">{{ t('dogTag.copiesLabel') }}</dt>
              <dd class="m-0 font-semibold text-[var(--color-text-primary)] tabular-nums">1</dd>
            </div>
          </dl>
        </section>

        <section class="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 lg:p-8 shadow-[var(--shadow-xs)] space-y-3 lg:space-y-4">
          <h2 class="m-0 text-lg lg:text-3xl font-bold text-[var(--color-text-primary)]">
            {{ t('dogTag.qrActionsTitle') }}
          </h2>

          <AppButton
            data-testid="print-tag-btn"
            variant="primary"
            class="w-full min-h-[48px] lg:min-h-[72px] text-base lg:text-2xl"
            @click="handlePrint"
          >
            <Printer class="w-5 h-5 lg:w-7 lg:h-7" aria-hidden="true" />
            <span>{{ t('dogTag.printTag') }}</span>
          </AppButton>

          <a
            v-if="qrObjectUrl"
            data-testid="download-qr-link"
            :href="qrObjectUrl"
            :download="`${dog.dog_code}_qr.png`"
            class="w-full inline-flex items-center justify-center gap-2 lg:gap-3 min-h-[48px] lg:min-h-[72px] px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-base lg:text-2xl font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)]"
          >
            <Download class="w-5 h-5 lg:w-7 lg:h-7" aria-hidden="true" />
            <span>{{ t('dogTag.downloadQr') }}</span>
          </a>

          <div class="pt-1 text-center">
            <RouterLink
              :to="`/dogs/${dogId}`"
              class="inline-flex items-center justify-center min-h-[44px] lg:min-h-[56px] px-4 text-sm lg:text-xl font-semibold text-[var(--color-link)] hover:underline"
            >
              {{ t('dogTag.backToDogProfile') }}
            </RouterLink>
          </div>
        </section>
      </aside>
    </div>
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
