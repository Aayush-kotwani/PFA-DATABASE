<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import DesktopSidebar from '@/components/layout/DesktopSidebar.vue';
import DesktopTopBar from '@/components/layout/DesktopTopBar.vue';
import MobileTopBar from '@/components/layout/MobileTopBar.vue';
import MobileBottomNav from '@/components/layout/MobileBottomNav.vue';
import MobileMoreDrawer from '@/components/layout/MobileMoreDrawer.vue';
import GlobalSearchModal from '@/components/layout/GlobalSearchModal.vue';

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
    <DesktopSidebar />

    <div class="flex-1 flex flex-col min-w-0">
      <DesktopTopBar @open-search="searchOpen = true" />
      <MobileTopBar @open-search="searchOpen = true" />

      <main class="flex-1 p-4 md:p-6 pb-24 md:pb-6 min-w-0">
        <RouterView />
      </main>
    </div>

    <MobileBottomNav @open-more="moreOpen = true" />
    <MobileMoreDrawer :open="moreOpen" @close="moreOpen = false" />
    <GlobalSearchModal :open="searchOpen" @close="searchOpen = false" />
  </div>
</template>
