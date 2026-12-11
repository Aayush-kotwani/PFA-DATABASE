<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { Camera, ClipboardList, QrCode, Stethoscope, Syringe } from 'lucide-vue-next';
import { deleteDog } from '@/api/dogs';
import { createCase, updateCase, deleteCase } from '@/api/cases';
import { createVaccination, updateVaccination, deleteVaccination } from '@/api/vaccinations';
import { uploadDogPhoto, updateDogPhoto, deleteDogPhoto } from '@/api/photos';
import { useDogProfile } from '@/composables/useDogProfile';
import { useUiStore } from '@/stores/ui';
import AppSkeleton from '@/components/base/AppSkeleton.vue';
import ConfirmDialog from '@/components/base/ConfirmDialog.vue';
import ErrorState from '@/components/base/ErrorState.vue';
import DogProfileHero from '@/components/domain/dogs/DogProfileHero.vue';
import DogOverviewTab from '@/components/domain/dogs/DogOverviewTab.vue';
import DogCasesTab from '@/components/domain/dogs/DogCasesTab.vue';
import DogVaccinationsTab from '@/components/domain/dogs/DogVaccinationsTab.vue';
import DogPhotosTab from '@/components/domain/dogs/DogPhotosTab.vue';
import DogQrTab from '@/components/domain/dogs/DogQrTab.vue';
import CaseFormDialog from '@/components/domain/dogs/CaseFormDialog.vue';
import VaccinationFormDialog from '@/components/domain/dogs/VaccinationFormDialog.vue';
import PhotoUploadDialog from '@/components/domain/dogs/PhotoUploadDialog.vue';
import PhotoLightboxModal from '@/components/domain/dogs/PhotoLightboxModal.vue';

const route = useRoute();
const router = useRouter();
const { t } = useI18n();
const uiStore = useUiStore();

const dogId = computed(() => String(route.params.id || ''));
const {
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
} = useDogProfile(dogId);

const TABS = ['overview', 'cases', 'vaccinations', 'photos', 'qr'];
function resolveQueryTab(tab) {
  return typeof tab === 'string' && TABS.includes(tab) ? tab : 'overview';
}
const activeTab = ref(resolveQueryTab(route.query.tab));
const tabRefs = ref([]);

const lightboxPhoto = ref(null);
const caseDialog = ref({ open: false, item: null, saving: false, error: '' });
const vaxDialog = ref({ open: false, item: null, saving: false, error: '' });
const photoDialog = ref({ open: false, uploading: false, error: '' });
const busyPhotoId = ref(null);
const rotatingQr = ref(false);
const confirmState = ref({
  open: false,
  title: '',
  message: '',
  confirmLabel: '',
  danger: true,
  loading: false,
  onConfirm: null,
});

const dog = computed(() => dogQuery.data.value || null);
const photos = computed(() => photosQuery.data.value?.items || []);
const casesList = computed(() => casesQuery.data.value?.items || []);
const vaccinations = computed(() => vaccinationsQuery.data.value?.items || []);
const primaryPhoto = computed(
  () => photos.value.find((p) => p.is_primary) || photos.value[0] || null,
);

watch(
  () => route.query.tab,
  (tab) => {
    if (typeof tab === 'string' && TABS.includes(tab)) {
      activeTab.value = tab;
    } else if (tab === undefined) {
      activeTab.value = 'overview';
    }
  },
);

watch(
  activeTab,
  (tab) => {
    if (tab === 'qr' && !qrBlobUrl.value && !qrLoading.value) {
      loadQrBlob();
    }
  },
  { immediate: true },
);

function onTabKeydown(event, idx) {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  event.preventDefault();
  const next = event.key === 'ArrowRight' ? (idx + 1) % TABS.length : (idx - 1 + TABS.length) % TABS.length;
  activeTab.value = TABS[next];
  tabRefs.value[next]?.focus?.();
}

function openConfirm({ title, message, confirmLabel, danger = true, action }) {
  confirmState.value = {
    open: true,
    title,
    message,
    confirmLabel,
    danger,
    loading: false,
    onConfirm: action,
  };
}

async function runConfirm() {
  if (!confirmState.value.onConfirm) return;
  confirmState.value.loading = true;
  try {
    await confirmState.value.onConfirm();
    confirmState.value.open = false;
  } catch (err) {
    uiStore.addToast({ severity: 'error', message: err?.message || t('errors.serverErrorDesc') });
  } finally {
    confirmState.value.loading = false;
  }
}

async function handleCaseSubmit(payload) {
  caseDialog.value.saving = true;
  caseDialog.value.error = '';
  try {
    if (caseDialog.value.item) {
      await updateCase(dogId.value, caseDialog.value.item.id, payload);
    } else {
      await createCase(dogId.value, payload);
    }
    invalidateDogQueries();
    caseDialog.value.open = false;
  } catch (err) {
    caseDialog.value.error = err?.message || t('errors.serverErrorDesc');
  } finally {
    caseDialog.value.saving = false;
  }
}

async function handleVaxSubmit(payload) {
  vaxDialog.value.saving = true;
  vaxDialog.value.error = '';
  try {
    if (vaxDialog.value.item) {
      await updateVaccination(dogId.value, vaxDialog.value.item.id, payload);
    } else {
      await createVaccination(dogId.value, payload);
    }
    invalidateDogQueries();
    vaxDialog.value.open = false;
  } catch (err) {
    vaxDialog.value.error = err?.message || t('errors.serverErrorDesc');
  } finally {
    vaxDialog.value.saving = false;
  }
}

async function handlePhotoUpload(payload) {
  photoDialog.value.uploading = true;
  photoDialog.value.error = '';
  try {
    await uploadDogPhoto(dogId.value, payload);
    invalidateDogQueries();
    photoDialog.value.open = false;
  } catch (err) {
    photoDialog.value.error = err?.message || t('errors.serverErrorDesc');
  } finally {
    photoDialog.value.uploading = false;
  }
}

async function handleSetPrimary(photo) {
  busyPhotoId.value = photo.id;
  try {
    await updateDogPhoto(dogId.value, photo.id, { is_primary: true });
    invalidateDogQueries();
  } catch (err) {
    uiStore.addToast({ severity: 'error', message: err?.message || t('errors.serverErrorDesc') });
  } finally {
    busyPhotoId.value = null;
  }
}

function promptDeleteDog() {
  openConfirm({
    title: t('dogProfile.archiveTitle'),
    message: t('dogProfile.archiveDogDesc'),
    confirmLabel: t('dogProfile.archiveConfirm'),
    action: async () => {
      await deleteDog(dogId.value);
      invalidateDogQueries();
      await router.replace('/dogs');
    },
  });
}

function promptRotateQr() {
  openConfirm({
    title: t('dogProfile.rotateTokenTitle'),
    message: t('dogProfile.rotateTokenDesc'),
    confirmLabel: t('dogProfile.rotateToken'),
    danger: true,
    action: async () => {
      rotatingQr.value = true;
      try {
        await rotateTokenAndRefreshQr();
      } finally {
        rotatingQr.value = false;
      }
    },
  });
}
</script>

<template>
  <div class="space-y-5">
    <div v-if="dogQuery.isPending.value" data-testid="dog-profile-loading" class="space-y-4">
      <AppSkeleton height="108px" />
      <AppSkeleton height="240px" />
    </div>

    <ErrorState
      v-else-if="dogQuery.isError.value"
      data-testid="dog-profile-error"
      :message="dogQuery.error.value?.message || ''"
      :loading="dogQuery.isFetching.value"
      @retry="dogQuery.refetch()"
    />

    <template v-else-if="dog">
      <DogProfileHero
        :dog="dog"
        :primary-photo="primaryPhoto"
        @open-photo="lightboxPhoto = $event"
        @delete-dog="promptDeleteDog"
      />

      <!-- Accessible Tabs -->
      <div
        role="tablist"
        aria-label="Dog profile sections"
        class="flex items-center gap-1 overflow-x-auto border-b border-[var(--color-border)]"
      >
        <button
          v-for="(tab, idx) in TABS"
          :key="tab"
          :ref="(el) => { tabRefs[idx] = el; }"
          type="button"
          role="tab"
          :data-testid="`tab-${tab}`"
          :aria-selected="activeTab === tab"
          :tabindex="activeTab === tab ? 0 : -1"
          class="inline-flex items-center gap-2 min-h-[48px] px-4 text-sm lg:text-base font-semibold whitespace-nowrap border-b-2 transition-colors"
          :class="
            activeTab === tab
              ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
              : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
          "
          @click="activeTab = tab"
          @keydown="onTabKeydown($event, idx)"
        >
          <ClipboardList v-if="tab === 'overview'" class="w-5 h-5" aria-hidden="true" />
          <Stethoscope v-else-if="tab === 'cases'" class="w-5 h-5" aria-hidden="true" />
          <Syringe v-else-if="tab === 'vaccinations'" class="w-5 h-5" aria-hidden="true" />
          <Camera v-else-if="tab === 'photos'" class="w-5 h-5" aria-hidden="true" />
          <QrCode v-else class="w-5 h-5" aria-hidden="true" />
          <span>{{ t(`dogProfile.tabs.${tab}`) }}</span>
        </button>
      </div>

      <DogOverviewTab
        v-if="activeTab === 'overview'"
        :dog="dog"
        :cases="casesList"
        :vaccinations="vaccinations"
        @open-tab="activeTab = $event"
      />

      <DogCasesTab
        v-else-if="activeTab === 'cases'"
        :cases="casesList"
        @add="caseDialog = { open: true, item: null, saving: false, error: '' }"
        @edit="caseDialog = { open: true, item: $event, saving: false, error: '' }"
        @delete="(c) => openConfirm({
          title: t('dogProfile.archiveTitle'),
          message: t('dogProfile.archiveItemDesc'),
          confirmLabel: t('dogProfile.archiveConfirm'),
          action: async () => { await deleteCase(dogId, c.id); invalidateDogQueries(); },
        })"
      />

      <DogVaccinationsTab
        v-else-if="activeTab === 'vaccinations'"
        :vaccinations="vaccinations"
        @add="vaxDialog = { open: true, item: null, saving: false, error: '' }"
        @edit="vaxDialog = { open: true, item: $event, saving: false, error: '' }"
        @delete="(v) => openConfirm({
          title: t('dogProfile.archiveTitle'),
          message: t('dogProfile.archiveItemDesc'),
          confirmLabel: t('dogProfile.archiveConfirm'),
          action: async () => { await deleteVaccination(dogId, v.id); invalidateDogQueries(); },
        })"
      />

      <DogPhotosTab
        v-else-if="activeTab === 'photos'"
        :photos="photos"
        :busy-id="busyPhotoId"
        @add="photoDialog = { open: true, uploading: false, error: '' }"
        @open="lightboxPhoto = $event"
        @set-primary="handleSetPrimary"
        @refresh-urls="photosQuery.refetch()"
        @delete="(p) => openConfirm({
          title: t('dogProfile.archiveTitle'),
          message: t('dogProfile.archiveItemDesc'),
          confirmLabel: t('dogProfile.archiveConfirm'),
          action: async () => { await deleteDogPhoto(dogId, p.id); invalidateDogQueries(); },
        })"
      />

      <DogQrTab
        v-else-if="activeTab === 'qr'"
        :dog="dog"
        :qr-blob-url="qrBlobUrl"
        :loading="qrLoading"
        :error="qrError"
        :rotating="rotatingQr"
        @retry="loadQrBlob"
        @rotate="promptRotateQr"
      />
    </template>

    <CaseFormDialog
      :open="caseDialog.open"
      :initial-case="caseDialog.item"
      :saving="caseDialog.saving"
      :server-error="caseDialog.error"
      @close="caseDialog.open = false"
      @submit="handleCaseSubmit"
    />

    <VaccinationFormDialog
      :open="vaxDialog.open"
      :initial-item="vaxDialog.item"
      :saving="vaxDialog.saving"
      :server-error="vaxDialog.error"
      @close="vaxDialog.open = false"
      @submit="handleVaxSubmit"
    />

    <PhotoUploadDialog
      :open="photoDialog.open"
      :uploading="photoDialog.uploading"
      :server-error="photoDialog.error"
      @close="photoDialog.open = false"
      @submit="handlePhotoUpload"
    />

    <PhotoLightboxModal :photo="lightboxPhoto" @close="lightboxPhoto = null" />

    <ConfirmDialog
      :open="confirmState.open"
      :title="confirmState.title"
      :message="confirmState.message"
      :confirm-label="confirmState.confirmLabel"
      :danger="confirmState.danger"
      :loading="confirmState.loading"
      @confirm="runConfirm"
      @cancel="confirmState.open = false"
    />
  </div>
</template>
