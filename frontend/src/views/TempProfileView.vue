<template>
  <!-- TEMPORARY DEV PLACEHOLDER — replaced in P11 -->
  <div class="flex min-h-screen items-center justify-center bg-[var(--color-bg)] p-4">
    <AppCard class="w-full max-w-md" :title="$t('nav.profile')">
      <p class="mt-0 mb-4 text-sm text-[var(--color-text-muted)]">
        {{ $t('errors.tempProfileNotice') }}
      </p>
      <AppButton variant="primary" class="w-full" @click="router.push('/')">
        {{ $t('errors.goToDashboard') }}
      </AppButton>
    </AppCard>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import AppButton from '@/components/base/AppButton.vue';
import AppCard from '@/components/base/AppCard.vue';

const router = useRouter();
</script>
