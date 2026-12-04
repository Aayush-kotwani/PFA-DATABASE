<script setup>
import { useI18n } from 'vue-i18n';
import { Download, QrCode, RefreshCw } from 'lucide-vue-next';
import { usePermissions } from '@/composables/usePermissions';
import AppButton from '@/components/base/AppButton.vue';
import AppCard from '@/components/base/AppCard.vue';
import AppSkeleton from '@/components/base/AppSkeleton.vue';
import ErrorState from '@/components/base/ErrorState.vue';

defineProps({
  dog: { type: Object, required: true },
  qrBlobUrl: { type: String, default: '' },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  rotating: { type: Boolean, default: false },
});

const emit = defineEmits(['retry', 'rotate']);
const { t } = useI18n();
const { canRotateQrToken } = usePermissions();
</script>

<template>
  <AppCard data-testid="dog-qr-tab" :title="t('dogProfile.qrTitle')">
    <div class="flex flex-col items-center text-center space-y-4 py-2">
      <p class="m-0 text-sm text-[var(--color-text-muted)] max-w-md">
        {{ t('dogProfile.qrDesc') }}
      </p>

      <AppSkeleton v-if="loading" width="220px" height="220px" />

      <ErrorState v-else-if="error" :message="error" @retry="emit('retry')" />

      <img
        v-else-if="qrBlobUrl"
        data-testid="dog-qr-image"
        :src="qrBlobUrl"
        :alt="dog.dog_code"
        class="w-56 h-56 rounded-xl border border-[var(--color-border)] bg-white p-2 object-contain"
      />

      <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
        <a
          v-if="qrBlobUrl"
          :href="qrBlobUrl"
          :download="`${dog.dog_code}-qr.png`"
          class="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-[var(--color-border)] text-xs font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)]"
        >
          <Download class="w-4 h-4" aria-hidden="true" />
          <span>{{ t('dogProfile.downloadQr') }}</span>
        </a>

        <RouterLink
          :to="`/dogs/${dog.id}/tag`"
          class="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg bg-[var(--color-primary)] text-white text-xs font-semibold hover:bg-[var(--color-primary-hover)]"
        >
          <QrCode class="w-4 h-4" aria-hidden="true" />
          <span>{{ t('dogProfile.printTag') }}</span>
        </RouterLink>

        <AppButton
          v-if="canRotateQrToken"
          data-testid="rotate-qr-btn"
          variant="secondary"
          :loading="rotating"
          :disabled="rotating"
          @click="emit('rotate')"
        >
          <RefreshCw class="w-4 h-4" aria-hidden="true" />
          <span>{{ t('dogProfile.rotateToken') }}</span>
        </AppButton>
      </div>
    </div>
  </AppCard>
</template>
