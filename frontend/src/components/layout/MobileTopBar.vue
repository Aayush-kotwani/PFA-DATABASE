<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { PawPrint, Search, Sun, Moon } from 'lucide-vue-next';
import { useUiStore } from '@/stores/ui';
import { useNetworkStatus } from '@/composables/useNetworkStatus';
import { setLocale } from '@/i18n';

const emit = defineEmits(['open-search']);

const route = useRoute();
const { t, locale } = useI18n();
const uiStore = useUiStore();
const { isOnline } = useNetworkStatus();

const pageTitle = computed(() =>
  route.meta?.titleKey ? t(route.meta.titleKey) : t('common.appName'),
);

const isDark = computed(() => uiStore.theme === 'dark');

function toggleTheme() {
  uiStore.setTheme(isDark.value ? 'light' : 'dark');
}

function toggleLocale() {
  setLocale(locale.value === 'en' ? 'hi' : 'en');
}
</script>

<template>
  <header
    data-testid="mobile-top-bar"
    class="flex md:hidden items-center justify-between h-14 px-3 sticky top-0 z-20 border-b border-[var(--color-border)] bg-[var(--color-surface)] shrink-0 print:hidden"
  >
    <div class="flex items-center gap-2.5 min-w-0">
      <div
        class="w-8 h-8 rounded-lg bg-[var(--color-primary)] text-white flex items-center justify-center shrink-0"
      >
        <PawPrint class="w-4 h-4" aria-hidden="true" />
      </div>
      <h1 class="text-sm font-semibold text-[var(--color-text-primary)] truncate">
        {{ pageTitle }}
      </h1>
      <span
        class="w-2 h-2 rounded-full shrink-0"
        :class="isOnline ? 'bg-[var(--color-success-text)]' : 'bg-[var(--color-danger-text)]'"
        :title="isOnline ? t('common.online') : t('common.offline')"
        :aria-label="isOnline ? t('common.online') : t('common.offline')"
      />
    </div>

    <div class="flex items-center gap-0.5">
      <button
        type="button"
        data-testid="mobile-search-trigger"
        class="inline-flex items-center justify-center w-11 h-11 rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]"
        :aria-label="t('nav.openSearch')"
        @click="emit('open-search')"
      >
        <Search class="w-5 h-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        data-testid="mobile-locale-toggle"
        class="inline-flex items-center justify-center min-w-[44px] h-11 px-2 rounded-lg text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]"
        :aria-label="locale === 'en' ? 'Switch to Hindi' : 'Switch to English'"
        @click="toggleLocale"
      >
        {{ locale === 'en' ? 'HI' : 'EN' }}
      </button>

      <button
        type="button"
        data-testid="mobile-theme-toggle"
        class="inline-flex items-center justify-center w-11 h-11 rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]"
        :aria-label="t('common.toggleDark')"
        @click="toggleTheme"
      >
        <component :is="isDark ? Sun : Moon" class="w-5 h-5" aria-hidden="true" />
      </button>
    </div>
  </header>
</template>
