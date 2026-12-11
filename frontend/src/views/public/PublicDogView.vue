<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { PawPrint, Printer, Phone, Calendar, Heart } from 'lucide-vue-next';
import { getPublicDog } from '@/api/publicDogs';
import { setLocale } from '@/i18n';
import AppButton from '@/components/base/AppButton.vue';
import AppSkeleton from '@/components/base/AppSkeleton.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import ErrorState from '@/components/base/ErrorState.vue';
import StatusBadge from '@/components/base/StatusBadge.vue';
import DogStickers from '@/components/domain/DogStickers.vue';
import PublicDogDetailsGrid from '@/components/domain/PublicDogDetailsGrid.vue';

const route = useRoute();
const { t, locale } = useI18n();

const token = computed(() => String(route.params.token || ''));
const dog = ref(null);
const loading = ref(true);
const errorState = ref({ status: null, message: '' });

const generatedDate = computed(() =>
  new Date().toLocaleDateString(locale.value === 'hi' ? 'hi-IN' : 'en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }),
);

const displayNgoContact = computed(() => dog.value?.ngo_contact || t('publicDog.defaultNgoContact'));

function toggleLocale() {
  setLocale(locale.value === 'en' ? 'hi' : 'en');
}

function handlePrintPdf() {
  if (typeof window !== 'undefined' && typeof window.print === 'function') {
    window.print();
  }
}

async function loadPublicDog() {
  if (!token.value) return;
  loading.value = true;
  errorState.value = { status: null, message: '' };
  try {
    dog.value = await getPublicDog(token.value);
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

watch(token, () => {
  loadPublicDog();
}, { immediate: true });
</script>

<template>
  <div class="min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)] py-6 px-4 print:min-h-0 print:bg-white print:p-0">
    <div class="max-w-3xl print:max-w-none print:w-full mx-auto space-y-5 print:space-y-0">
      <!-- Screen-Only Action Bar -->
      <header class="print:hidden flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-xl bg-[var(--color-primary)] text-white flex items-center justify-center shadow-sm">
            <PawPrint class="w-5 h-5" aria-hidden="true" />
          </div>
          <span class="font-bold text-base text-[var(--color-text-primary)]">
            {{ t('common.appName') }}
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            data-testid="public-locale-toggle"
            class="min-w-[44px] min-h-[44px] px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]"
            @click="toggleLocale"
          >
            {{ locale === 'en' ? 'HI' : 'EN' }}
          </button>

          <AppButton
            v-if="dog"
            data-testid="public-download-pdf-btn"
            variant="primary"
            @click="handlePrintPdf"
          >
            <Printer class="w-4 h-4" aria-hidden="true" />
            <span>{{ t('publicDog.downloadPdf') }}</span>
          </AppButton>
        </div>
      </header>

      <div v-if="loading" data-testid="public-dog-loading" class="space-y-4">
        <AppSkeleton height="120px" />
        <AppSkeleton height="360px" />
      </div>

      <EmptyState
        v-else-if="errorState.status === 404"
        data-testid="public-dog-not-found"
        :title="t('publicDog.notFoundTitle')"
        :description="t('publicDog.notFoundDesc')"
      >
        <template #action>
          <RouterLink
            to="/login"
            class="inline-flex items-center justify-center min-h-[44px] px-4 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold"
          >
            {{ t('publicDog.staffLoginLink') }}
          </RouterLink>
        </template>
      </EmptyState>

      <ErrorState
        v-else-if="errorState.message"
        data-testid="public-dog-error"
        :message="errorState.message"
        :loading="loading"
        @retry="loadPublicDog"
      />

      <!-- Aesthetic Printable Dog Dossier Card -->
      <article
        v-else-if="dog"
        data-testid="public-dog-dossier"
        class="public-dossier relative overflow-hidden rounded-2xl border-2 border-[var(--color-primary)] bg-[var(--color-surface)] shadow-[var(--shadow-lg)] print:shadow-none print:rounded-xl print:min-h-[278mm] print:flex print:flex-col"
      >
        <DogStickers />

        <!-- Official NGO Header Band -->
        <div class="bg-[var(--color-primary)] text-white px-5 py-5 sm:px-7 border-b-4 border-[var(--color-primary-hover)]">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                <PawPrint class="w-6 h-6 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 class="m-0 text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  {{ t('common.appName') }}
                </h1>
                <p class="m-0 text-xs sm:text-sm text-white/85 font-medium">
                  {{ t('publicDog.verifiedRecord') }}
                </p>
              </div>
            </div>

            <div class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white self-start sm:self-center">
              <Calendar class="w-3.5 h-3.5" aria-hidden="true" />
              <span data-testid="public-generated-date">{{ t('publicDog.generatedOn', { date: generatedDate }) }}</span>
            </div>
          </div>
        </div>

        <div class="relative z-10 p-5 sm:p-7 space-y-5 print:flex-1 print:flex print:flex-col print:justify-between">
          <!-- Dog Hero: Photo + Bold Code, Status & Area -->
          <div class="flex flex-col sm:flex-row items-center sm:items-start gap-5 pb-5 border-b-2 border-dashed border-[var(--color-border)]">
            <div class="w-36 h-36 sm:w-40 sm:h-40 rounded-2xl border-2 border-[var(--color-primary)] bg-[var(--color-surface-subtle)] overflow-hidden shrink-0 shadow-sm flex items-center justify-center">
              <img
                v-if="dog.primary_photo_url"
                data-testid="public-dog-photo"
                :src="dog.primary_photo_url"
                :alt="dog.dog_code"
                class="w-full h-full object-cover"
              />
              <div v-else class="flex flex-col items-center gap-1 text-[var(--color-primary)]">
                <PawPrint class="w-10 h-10" aria-hidden="true" />
                <Heart class="w-4 h-4 opacity-70" aria-hidden="true" />
              </div>
            </div>

            <div class="flex-1 text-center sm:text-left space-y-3 min-w-0">
              <div>
                <p class="m-0 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  {{ t('publicDog.dogCodeLabel') }}
                </p>
                <div class="mt-1 flex items-center justify-center sm:justify-start gap-3 flex-wrap">
                  <p
                    data-testid="public-dog-code"
                    class="m-0 text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-[var(--color-ink-dark)]"
                  >
                    {{ dog.dog_code }}
                  </p>
                  <span
                    v-if="dog.dog_name"
                    data-testid="public-dog-name"
                    class="text-xl sm:text-2xl font-bold text-[var(--color-text-secondary)]"
                  >
                    · {{ dog.dog_name }}
                  </span>
                  <StatusBadge v-if="dog.status" :status="dog.status" />
                </div>
              </div>

              <div class="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3.5 py-1.5">
                <span
                  class="w-3 h-3 rounded-full border border-[var(--color-dot-outline)] shrink-0"
                  :style="{ backgroundColor: dog.area_color_hex }"
                  aria-hidden="true"
                />
                <span class="text-sm font-bold text-[var(--color-text-primary)]">
                  {{ dog.area_name }}
                </span>
                <span class="text-xs font-medium text-[var(--color-text-muted)]">
                  ({{ dog.area_color_name }})
                </span>
              </div>
            </div>
          </div>

          <PublicDogDetailsGrid :dog="dog" />

          <!-- Official Footer -->
          <footer class="pt-4 border-t-2 border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[var(--color-text-muted)]">
            <div class="inline-flex items-center gap-2 font-bold text-[var(--color-text-primary)]">
              <Phone class="w-4 h-4 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
              <span data-testid="public-ngo-contact">{{ displayNgoContact }}</span>
            </div>
            <span class="font-medium">{{ t('common.portalTitle') }}</span>
          </footer>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.public-dossier {
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

@media print {
  @page {
    size: A4 portrait;
    margin: 6mm;
  }

  .public-dossier {
    --color-bg: #FFFFFF;
    --color-surface: #FFFFFF;
    --color-surface-subtle: #F1F5F9;
    --color-border: #CBD5E1;
    --color-ink-dark: #0F2922;
    --color-text-primary: #0F2922;
    --color-text-secondary: #334155;
    --color-text-muted: #475569;
    --color-primary-tint: #E8F2EF;
    --color-primary-on-tint: #124E3F;
    --color-link: #124E3F;
    --color-success-bg: #D1FAE5;
    --color-success-text: #064E3B;
    --color-warning-bg: #FEF3C7;
    --color-warning-text: #78350F;
    background-color: #FFFFFF !important;
    color: #0F2922 !important;
    break-inside: avoid;
    box-shadow: none !important;
  }
}
</style>
