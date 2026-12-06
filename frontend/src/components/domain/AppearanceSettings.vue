<script setup>
import { useI18n } from 'vue-i18n';
import { Moon, Palette, Sun } from 'lucide-vue-next';
import { useUiStore } from '@/stores/ui';

const { t } = useI18n();
const uiStore = useUiStore();

const PRESETS = [
  { key: 'forest', swatch: '#124E3F', labelKey: 'profile.presetForest' },
  { key: 'teal', swatch: '#0F766E', labelKey: 'profile.presetTeal' },
  { key: 'ocean', swatch: '#075985', labelKey: 'profile.presetOcean' },
];
</script>

<template>
  <section
    data-testid="appearance-settings"
    class="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] space-y-5"
  >
    <div class="flex items-start gap-2.5">
      <Palette class="w-5 h-5 mt-0.5 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
      <div>
        <h2 class="m-0 text-base font-bold text-[var(--color-ink-dark)]">
          {{ t('profile.appearanceTitle') }}
        </h2>
        <p class="mt-1 mb-0 text-xs text-[var(--color-text-muted)]">
          {{ t('profile.appearanceSubtitle') }}
        </p>
      </div>
    </div>

    <!-- Light / Dark Theme Toggle -->
    <div class="space-y-2">
      <p class="m-0 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
        {{ t('profile.themeLabel') }}
      </p>
      <div
        role="group"
        :aria-label="t('profile.themeLabel')"
        class="grid grid-cols-2 gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-1"
      >
        <button
          type="button"
          data-testid="theme-btn-light"
          :aria-pressed="uiStore.theme === 'light'"
          class="inline-flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-lg text-sm font-semibold transition-colors"
          :class="
            uiStore.theme === 'light'
              ? 'bg-[var(--color-primary)] text-white shadow-[var(--shadow-xs)]'
              : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]'
          "
          @click="uiStore.setTheme('light')"
        >
          <Sun class="w-4 h-4" aria-hidden="true" />
          <span>{{ t('profile.themeLight') }}</span>
        </button>
        <button
          type="button"
          data-testid="theme-btn-dark"
          :aria-pressed="uiStore.theme === 'dark'"
          class="inline-flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-lg text-sm font-semibold transition-colors"
          :class="
            uiStore.theme === 'dark'
              ? 'bg-[var(--color-primary)] text-white shadow-[var(--shadow-xs)]'
              : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]'
          "
          @click="uiStore.setTheme('dark')"
        >
          <Moon class="w-4 h-4" aria-hidden="true" />
          <span>{{ t('profile.themeDark') }}</span>
        </button>
      </div>
    </div>

    <!-- Brand Colour Presets -->
    <div class="space-y-2">
      <p class="m-0 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
        {{ t('profile.presetLabel') }}
      </p>
      <div
        role="group"
        :aria-label="t('profile.presetLabel')"
        class="grid grid-cols-1 sm:grid-cols-3 gap-2"
      >
        <button
          v-for="item in PRESETS"
          :key="item.key"
          type="button"
          :data-testid="`preset-btn-${item.key}`"
          :aria-pressed="uiStore.preset === item.key"
          class="inline-flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-xl border text-sm font-semibold transition-colors"
          :class="
            uiStore.preset === item.key
              ? 'border-[var(--color-primary)] bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)]'
              : 'border-[var(--color-border-control)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]'
          "
          @click="uiStore.setPreset(item.key)"
        >
          <span
            class="w-3.5 h-3.5 rounded-full border border-[var(--color-dot-outline)] shrink-0"
            :style="{ backgroundColor: item.swatch }"
            aria-hidden="true"
          />
          <span>{{ t(item.labelKey) }}</span>
        </button>
      </div>
    </div>
  </section>
</template>
