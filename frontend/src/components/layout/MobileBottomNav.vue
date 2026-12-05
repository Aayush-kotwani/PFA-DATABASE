<script setup>
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { LayoutGrid, List, Plus, CalendarClock, Menu } from 'lucide-vue-next';

const emit = defineEmits(['open-more']);

const route = useRoute();
const { t } = useI18n();

function isActive(path) {
  if (path === '/') return route.path === '/';
  if (path === '/dogs') {
    return (
      route.path === '/dogs' ||
      (/^\/dogs\/[^/]+/.test(route.path) && route.path !== '/dogs/new')
    );
  }
  return route.path === path || route.path.startsWith(`${path}/`);
}
</script>

<template>
  <nav
    data-testid="mobile-bottom-nav"
    aria-label="Mobile bottom navigation"
    class="flex md:hidden fixed bottom-0 inset-x-0 z-20 h-16 border-t border-[var(--color-border)] bg-[var(--color-surface)] items-center justify-around px-1 print:hidden"
  >
    <RouterLink
      to="/"
      class="flex flex-col items-center justify-center min-w-[52px] min-h-[44px] text-[11px] font-medium"
      :class="isActive('/') ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-secondary)]'"
    >
      <LayoutGrid class="w-5 h-5" aria-hidden="true" />
      <span>{{ t('nav.homeShort') }}</span>
    </RouterLink>

    <RouterLink
      to="/dogs"
      class="flex flex-col items-center justify-center min-w-[52px] min-h-[44px] text-[11px] font-medium"
      :class="
        isActive('/dogs') ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-secondary)]'
      "
    >
      <List class="w-5 h-5" aria-hidden="true" />
      <span>{{ t('nav.dogsShort') }}</span>
    </RouterLink>

    <RouterLink
      to="/dogs/new"
      :aria-label="t('nav.addDog')"
      class="flex items-center justify-center -mt-4 w-12 h-12 rounded-full bg-[var(--color-primary)] text-white shadow-md hover:bg-[var(--color-primary-hover)] transition-colors"
    >
      <Plus class="w-6 h-6" aria-hidden="true" />
    </RouterLink>

    <RouterLink
      to="/vaccinations/due"
      class="flex flex-col items-center justify-center min-w-[52px] min-h-[44px] text-[11px] font-medium"
      :class="
        isActive('/vaccinations/due')
          ? 'text-[var(--color-primary)]'
          : 'text-[var(--color-text-secondary)]'
      "
    >
      <CalendarClock class="w-5 h-5" aria-hidden="true" />
      <span>{{ t('nav.dueShort') }}</span>
    </RouterLink>

    <button
      type="button"
      data-testid="mobile-more-btn"
      class="flex flex-col items-center justify-center min-w-[52px] min-h-[44px] text-[11px] font-medium text-[var(--color-text-secondary)]"
      @click="emit('open-more')"
    >
      <Menu class="w-5 h-5" aria-hidden="true" />
      <span>{{ t('nav.moreShort') }}</span>
    </button>
  </nav>
</template>
