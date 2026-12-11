<template>
  <BaseShellLayout>
    <RouterView />
  </BaseShellLayout>
  <AppToast />
  <AppLoader v-if="isLoginRoute" />
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import AppLoader from '@/components/base/AppLoader.vue';
import AppToast from '@/components/base/AppToast.vue';
import BaseShellLayout from '@/layouts/BaseShellLayout.vue';

const route = useRoute();
const isLoginRoute = computed(() => route.name === 'login' || route.path === '/login');
</script>
