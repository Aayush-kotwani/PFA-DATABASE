<script setup>
import { ref, computed, watch, nextTick, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import {
  X,
  MapPin,
  User,
  Users,
  Palette,
  FileText,
  Download,
  LogOut,
} from 'lucide-vue-next';
import { useAuthStore } from '@/stores/auth';
import { usePermissions } from '@/composables/usePermissions';
import { ADMIN_NAV, getUserInitials } from '@/utils/navConfig';

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close']);

const router = useRouter();
const { t } = useI18n();
const authStore = useAuthStore();
const { isAdmin } = usePermissions();

const drawerRef = ref(null);
let previouslyFocused = null;

const ICONS = { Users, Palette, FileText, Download };
const userInitials = computed(() => getUserInitials(authStore.user?.name));

function getFocusableElements() {
  if (!drawerRef.value) return [];
  return Array.from(
    drawerRef.value.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  );
}

function onKeydown(event) {
  if (!props.open) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    emit('close');
    return;
  }
  if (event.key === 'Tab') {
    const focusables = getFocusableElements();
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      previouslyFocused = document.activeElement;
      document.addEventListener('keydown', onKeydown);
      await nextTick();
      const focusables = getFocusableElements();
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        drawerRef.value?.focus();
      }
    } else {
      document.removeEventListener('keydown', onKeydown);
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
      previouslyFocused = null;
    }
  },
);

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown);
});

function handleSignOut() {
  emit('close');
  authStore.logout();
  router.push('/login');
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      data-testid="mobile-more-drawer"
      class="fixed inset-0 z-40 md:hidden flex flex-col justify-end"
    >
      <div
        class="fixed inset-0 bg-black/50"
        aria-hidden="true"
        @click="emit('close')"
      />

      <div
        ref="drawerRef"
        role="dialog"
        aria-modal="true"
        :aria-label="t('nav.moreShort')"
        tabindex="-1"
        class="relative z-10 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 pt-4 pb-6 shadow-xl"
      >
        <div class="flex items-center justify-between pb-3 border-b border-[var(--color-border)]">
          <div class="flex items-center gap-3 min-w-0">
            <span
              class="w-9 h-9 rounded-full bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)] text-xs font-semibold flex items-center justify-center shrink-0"
            >
              {{ userInitials }}
            </span>
            <div class="min-w-0">
              <p class="text-sm font-semibold text-[var(--color-text-primary)] truncate">
                {{ authStore.user?.name || '' }}
              </p>
              <p class="text-xs text-[var(--color-text-muted)] capitalize">
                {{ authStore.role || '' }}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="mobile-more-close"
            class="inline-flex items-center justify-center w-11 h-11 rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]"
            :aria-label="t('common.close')"
            @click="emit('close')"
          >
            <X class="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <nav class="mt-3 space-y-4">
          <ul class="space-y-1">
            <li>
              <RouterLink
                to="/areas"
                class="flex items-center gap-3 px-3 min-h-[44px] rounded-lg text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text-primary)]"
                @click="emit('close')"
              >
                <MapPin class="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{{ t('nav.areas') }}</span>
              </RouterLink>
            </li>
            <li>
              <RouterLink
                to="/profile"
                class="flex items-center gap-3 px-3 min-h-[44px] rounded-lg text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text-primary)]"
                @click="emit('close')"
              >
                <User class="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{{ t('nav.profile') }}</span>
              </RouterLink>
            </li>
          </ul>

          <div v-if="isAdmin" data-testid="mobile-drawer-admin-group">
            <p
              class="px-3 mb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]"
            >
              {{ t('nav.admin') }}
            </p>
            <ul class="space-y-1">
              <li v-for="item in ADMIN_NAV" :key="item.to">
                <RouterLink
                  :to="item.to"
                  class="flex items-center gap-3 px-3 min-h-[44px] rounded-lg text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text-primary)]"
                  @click="emit('close')"
                >
                  <component :is="ICONS[item.icon]" class="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{{ t(item.labelKey) }}</span>
                </RouterLink>
              </li>
            </ul>
          </div>

          <div class="pt-2 border-t border-[var(--color-border)]">
            <button
              type="button"
              data-testid="mobile-sign-out-btn"
              class="w-full flex items-center gap-3 px-3 min-h-[44px] rounded-lg text-sm font-medium text-[var(--color-danger-text)] hover:bg-[var(--color-danger-bg)]"
              @click="handleSignOut"
            >
              <LogOut class="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{{ t('auth.signOut') }}</span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  </Teleport>
</template>
