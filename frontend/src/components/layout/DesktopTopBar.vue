<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import {
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  Moon,
  User,
  LogOut,
  ChevronDown,
} from 'lucide-vue-next';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import { setLocale } from '@/i18n';
import { getUserInitials } from '@/utils/navConfig';

const emit = defineEmits(['open-search']);

const route = useRoute();
const router = useRouter();
const { t, locale } = useI18n();
const authStore = useAuthStore();
const uiStore = useUiStore();

const menuOpen = ref(false);
const menuWrapperRef = ref(null);

const pageTitle = computed(() =>
  route.meta?.titleKey ? t(route.meta.titleKey) : t('common.appName'),
);

const userInitials = computed(() => getUserInitials(authStore.user?.name));
const isDark = computed(() => uiStore.theme === 'dark');

function toggleTheme() {
  uiStore.setTheme(isDark.value ? 'light' : 'dark');
}

function toggleLocale() {
  setLocale(locale.value === 'en' ? 'hi' : 'en');
}

function handleSignOut() {
  menuOpen.value = false;
  authStore.logout();
  router.push('/login');
}

function onDocumentClick(event) {
  if (menuOpen.value && menuWrapperRef.value && !menuWrapperRef.value.contains(event.target)) {
    menuOpen.value = false;
  }
}

function onDocumentKeydown(event) {
  if (event.key === 'Escape' && menuOpen.value) {
    menuOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick);
  document.addEventListener('keydown', onDocumentKeydown);
});

onUnmounted(() => {
  document.removeEventListener('click', onDocumentClick);
  document.removeEventListener('keydown', onDocumentKeydown);
});
</script>

<template>
  <header
    data-testid="desktop-top-bar"
    class="hidden md:flex items-center justify-between h-24 px-6 lg:px-8 sticky top-0 z-20 border-b border-[var(--color-border)] bg-[var(--color-surface)] shrink-0 print:hidden"
  >
    <div class="flex items-center gap-4 min-w-0">
      <button
        type="button"
        data-testid="sidebar-collapse-btn"
        class="inline-flex items-center justify-center w-14 h-14 rounded-xl text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text-primary)] transition-colors"
        :aria-label="t('nav.toggleSidebar')"
        :aria-expanded="!uiStore.sidebarCollapsed"
        @click="uiStore.toggleSidebar()"
      >
        <component
          :is="uiStore.sidebarCollapsed ? PanelLeftOpen : PanelLeftClose"
          class="w-7 h-7"
          aria-hidden="true"
        />
      </button>
      <h1 class="text-xl lg:text-2xl font-bold text-[var(--color-text-primary)] truncate">
        {{ pageTitle }}
      </h1>
    </div>

    <div class="flex items-center gap-3">
      <!-- Global Search Trigger -->
      <button
        type="button"
        data-testid="desktop-search-trigger"
        class="inline-flex items-center gap-3 h-14 px-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-base lg:text-lg text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-border-control)] transition-colors"
        :aria-label="t('nav.openSearch')"
        @click="emit('open-search')"
      >
        <Search class="w-6 h-6 shrink-0" aria-hidden="true" />
        <span class="hidden lg:inline">{{ t('common.search') }}</span>
        <kbd
          class="hidden lg:inline-flex items-center px-2 py-1 text-sm font-mono rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]"
        >
          Ctrl K
        </kbd>
      </button>

      <!-- Locale Toggle -->
      <button
        type="button"
        data-testid="desktop-locale-toggle"
        class="inline-flex items-center justify-center min-w-[56px] h-14 px-4 rounded-xl text-base font-bold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text-primary)] transition-colors"
        :aria-label="locale === 'en' ? 'Switch to Hindi' : 'Switch to English'"
        @click="toggleLocale"
      >
        {{ locale === 'en' ? 'HI' : 'EN' }}
      </button>

      <!-- Dark/Light Toggle -->
      <button
        type="button"
        data-testid="desktop-theme-toggle"
        class="inline-flex items-center justify-center w-14 h-14 rounded-xl text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text-primary)] transition-colors"
        :aria-label="t('common.toggleDark')"
        @click="toggleTheme"
      >
        <component :is="isDark ? Sun : Moon" class="w-7 h-7" aria-hidden="true" />
      </button>

      <!-- User Avatar Dropdown -->
      <div ref="menuWrapperRef" class="relative">
        <button
          type="button"
          data-testid="user-menu-trigger"
          class="inline-flex items-center gap-3 h-16 pl-3 pr-4 rounded-xl hover:bg-[var(--color-surface-subtle)] transition-colors"
          :aria-label="t('nav.userMenu')"
          :aria-expanded="menuOpen"
          aria-haspopup="menu"
          @click="menuOpen = !menuOpen"
        >
          <span
            class="w-11 h-11 rounded-full bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)] text-base font-bold flex items-center justify-center shrink-0"
          >
            {{ userInitials }}
          </span>
          <span class="hidden lg:flex flex-col items-start text-left leading-tight">
            <span class="text-base lg:text-lg font-semibold text-[var(--color-text-primary)] max-w-[200px] truncate">
              {{ authStore.user?.name || '' }}
            </span>
            <span class="text-sm text-[var(--color-text-muted)] capitalize">
              {{ authStore.role || '' }}
            </span>
          </span>
          <ChevronDown class="w-5 h-5 text-[var(--color-text-muted)]" aria-hidden="true" />
        </button>

        <div
          v-if="menuOpen"
          data-testid="user-menu-dropdown"
          role="menu"
          class="absolute right-0 mt-2 w-96 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl py-3 z-30"
        >
          <div class="px-5 py-4 border-b border-[var(--color-border)]">
            <p class="m-0 text-xl font-bold text-[var(--color-text-primary)] truncate">
              {{ authStore.user?.name || '' }}
            </p>
            <p class="mt-1 mb-0 text-base text-[var(--color-text-muted)] capitalize">
              {{ authStore.role || '' }}
            </p>
          </div>
          <RouterLink
            to="/profile"
            role="menuitem"
            class="flex items-center gap-4 px-5 min-h-[64px] text-lg font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text-primary)]"
            @click="menuOpen = false"
          >
            <User class="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>{{ t('nav.profile') }}</span>
          </RouterLink>
          <button
            type="button"
            role="menuitem"
            data-testid="desktop-sign-out-btn"
            class="w-full flex items-center gap-4 px-5 min-h-[64px] text-lg font-semibold text-[var(--color-danger-text)] hover:bg-[var(--color-danger-bg)] text-left"
            @click="handleSignOut"
          >
            <LogOut class="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>{{ t('auth.signOut') }}</span>
          </button>
        </div>
      </div>
    </div>
  </header>
</template>
