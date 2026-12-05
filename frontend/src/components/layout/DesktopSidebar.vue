<script setup>
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import {
  LayoutGrid,
  List,
  PlusCircle,
  CalendarClock,
  MapPin,
  Users,
  Palette,
  FileText,
  Download,
  Wifi,
  WifiOff,
  PawPrint,
} from 'lucide-vue-next';
import { OPERATIONAL_NAV, ADMIN_NAV } from '@/utils/navConfig';
import { usePermissions } from '@/composables/usePermissions';
import { useUiStore } from '@/stores/ui';
import { useNetworkStatus } from '@/composables/useNetworkStatus';

const route = useRoute();
const { t } = useI18n();
const { isAdmin } = usePermissions();
const uiStore = useUiStore();
const { isOnline } = useNetworkStatus();

const ICONS = {
  LayoutGrid,
  List,
  PlusCircle,
  CalendarClock,
  MapPin,
  Users,
  Palette,
  FileText,
  Download,
};

function isActive(to) {
  if (to === '/') return route.path === '/';
  if (to === '/dogs') {
    return (
      route.path === '/dogs' ||
      (/^\/dogs\/[^/]+/.test(route.path) && route.path !== '/dogs/new')
    );
  }
  return route.path === to || route.path.startsWith(`${to}/`);
}
</script>

<template>
  <aside
    data-testid="desktop-sidebar"
    aria-label="Primary navigation"
    class="hidden md:flex md:flex-col md:shrink-0 border-r border-[var(--color-border)] bg-[var(--color-surface)] transition-[width] duration-200 select-none print:hidden"
    :class="uiStore.sidebarCollapsed ? 'w-[72px]' : 'w-[256px]'"
  >
    <!-- Brand -->
    <div class="h-16 flex items-center gap-3 px-4 border-b border-[var(--color-border)] shrink-0">
      <div
        class="w-9 h-9 rounded-lg bg-[var(--color-primary)] text-white flex items-center justify-center shrink-0"
      >
        <PawPrint class="w-5 h-5" aria-hidden="true" />
      </div>
      <span
        v-if="!uiStore.sidebarCollapsed"
        class="font-semibold text-[var(--color-text-primary)] truncate text-sm"
      >
        {{ t('common.appName') }}
      </span>
    </div>

    <!-- Nav groups -->
    <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-6">
      <div>
        <p
          v-if="!uiStore.sidebarCollapsed"
          class="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]"
        >
          {{ t('nav.operational') }}
        </p>
        <ul class="space-y-1">
          <li v-for="item in OPERATIONAL_NAV" :key="item.to">
            <RouterLink
              :to="item.to"
              :title="uiStore.sidebarCollapsed ? t(item.labelKey) : undefined"
              class="flex items-center gap-3 px-3 min-h-[44px] rounded-lg text-sm font-medium transition-colors"
              :class="[
                uiStore.sidebarCollapsed ? 'justify-center px-0' : '',
                isActive(item.to)
                  ? 'bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)]'
                  : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text-primary)]',
              ]"
            >
              <component :is="ICONS[item.icon]" class="w-5 h-5 shrink-0" aria-hidden="true" />
              <span v-if="!uiStore.sidebarCollapsed" class="truncate">{{ t(item.labelKey) }}</span>
            </RouterLink>
          </li>
        </ul>
      </div>

      <div v-if="isAdmin" data-testid="sidebar-admin-group">
        <p
          v-if="!uiStore.sidebarCollapsed"
          class="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]"
        >
          {{ t('nav.admin') }}
        </p>
        <ul class="space-y-1">
          <li v-for="item in ADMIN_NAV" :key="item.to">
            <RouterLink
              :to="item.to"
              :title="uiStore.sidebarCollapsed ? t(item.labelKey) : undefined"
              class="flex items-center gap-3 px-3 min-h-[44px] rounded-lg text-sm font-medium transition-colors"
              :class="[
                uiStore.sidebarCollapsed ? 'justify-center px-0' : '',
                isActive(item.to)
                  ? 'bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)]'
                  : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text-primary)]',
              ]"
            >
              <component :is="ICONS[item.icon]" class="w-5 h-5 shrink-0" aria-hidden="true" />
              <span v-if="!uiStore.sidebarCollapsed" class="truncate">{{ t(item.labelKey) }}</span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </nav>

    <!-- Network status footer -->
    <div class="p-3 border-t border-[var(--color-border)] shrink-0">
      <div
        data-testid="network-status-pill"
        class="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium"
        :class="[
          uiStore.sidebarCollapsed ? 'justify-center px-0' : '',
          isOnline
            ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
            : 'bg-[var(--color-danger-bg)] text-[var(--color-danger-text)]',
        ]"
        :title="isOnline ? t('common.online') : t('common.offline')"
      >
        <component :is="isOnline ? Wifi : WifiOff" class="w-4 h-4 shrink-0" aria-hidden="true" />
        <span v-if="!uiStore.sidebarCollapsed">{{
          isOnline ? t('common.online') : t('common.offline')
        }}</span>
      </div>
    </div>
  </aside>
</template>
