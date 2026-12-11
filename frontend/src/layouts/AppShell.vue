<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useIdleLogout } from '@/composables/useIdleLogout';
import DesktopSidebar from '@/components/layout/DesktopSidebar.vue';
import DesktopTopBar from '@/components/layout/DesktopTopBar.vue';
import MobileTopBar from '@/components/layout/MobileTopBar.vue';
import MobileBottomNav from '@/components/layout/MobileBottomNav.vue';
import MobileMoreDrawer from '@/components/layout/MobileMoreDrawer.vue';
import GlobalSearchModal from '@/components/layout/GlobalSearchModal.vue';

const { t } = useI18n();
useIdleLogout();

const searchOpen = ref(false);
const moreOpen = ref(false);

function onGlobalKeydown(event) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    searchOpen.value = true;
  }
}

onMounted(() => {
  window.addEventListener('keydown', onGlobalKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onGlobalKeydown);
});
</script>

<template>
  <div class="min-h-screen flex bg-[var(--color-bg)] text-[var(--color-text-primary)]">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[300] focus:rounded-lg focus:bg-[var(--color-primary)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-[var(--shadow-lg)]"
    >
      {{ t('common.skipToContent') }}
    </a>

    <DesktopSidebar />

    <div class="flex-1 flex flex-col min-w-0">
      <DesktopTopBar @open-search="searchOpen = true" />
      <MobileTopBar @open-search="searchOpen = true" />

      <main id="main-content" tabindex="-1" class="flex-1 p-4 md:p-6 pb-24 md:pb-6 min-w-0 outline-none">
        <RouterView />
      </main>
    </div>

    <MobileBottomNav @open-more="moreOpen = true" />
    <MobileMoreDrawer :open="moreOpen" @close="moreOpen = false" />
    <GlobalSearchModal :open="searchOpen" @close="searchOpen = false" />
  </div>
</template>
