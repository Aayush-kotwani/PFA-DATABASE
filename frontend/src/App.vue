<template>
  <BaseShellLayout>
    <RouterView />
    <AppToast />
    <AppLoader />
  </BaseShellLayout>
</template>

<script setup>
import AppLoader from '@/components/base/AppLoader.vue';
import AppToast from '@/components/base/AppToast.vue';
import BaseShellLayout from '@/layouts/BaseShellLayout.vue';
</script>
