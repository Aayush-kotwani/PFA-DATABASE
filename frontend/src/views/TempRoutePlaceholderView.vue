<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import AppCard from '@/components/base/AppCard.vue';
import AppButton from '@/components/base/AppButton.vue';

const route = useRoute();
const router = useRouter();
const { t } = useI18n();

const title = computed(() =>
  route.meta?.titleKey ? t(route.meta.titleKey) : t('common.appName'),
);

const step = computed(() => route.meta?.readyInStep || 'next step');
</script>

<template>
  <div class="flex items-center justify-center py-8">
    <AppCard class="w-full max-w-md" :title="title">
      <p class="mt-0 mb-4 text-sm text-[var(--color-text-muted)]">
        {{ t('nav.tempRouteNotice', { step }) }}
      </p>
      <AppButton variant="primary" class="w-full" @click="router.push('/')">
        {{ t('errors.goToDashboard') }}
      </AppButton>
    </AppCard>
  </div>
</template>
