<template>
  <div class="flex min-h-screen flex-col bg-[var(--color-bg)] px-4 py-6">
    <!-- Top bar: Theme & Language Switcher -->
    <header class="mx-auto flex w-full max-w-md items-center justify-end gap-2">
      <button
        type="button"
        class="grid min-h-[44px] min-w-[44px] md:min-h-[36px] md:min-w-[36px] place-items-center rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] text-[var(--color-ink-dark)] hover:bg-[var(--color-surface-subtle)] cursor-pointer"
        :aria-label="$t('common.toggleDark')"
        :aria-pressed="ui.theme === 'dark'"
        @click="ui.setTheme(ui.theme === 'dark' ? 'light' : 'dark')"
      >
        <Sun v-if="ui.theme === 'dark'" class="w-4 h-4" :stroke-width="1.5" aria-hidden="true" />
        <Moon v-else class="w-4 h-4" :stroke-width="1.5" aria-hidden="true" />
      </button>

      <div
        class="inline-flex rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface-subtle)] p-0.5"
        role="group"
        aria-label="Language"
      >
        <button
          type="button"
          class="min-h-[44px] min-w-[44px] md:min-h-[34px] md:min-w-[36px] rounded-md px-2.5 text-xs font-semibold cursor-pointer"
          :class="
            locale === 'en'
              ? 'bg-[var(--color-surface)] text-[var(--color-ink-dark)] shadow-[var(--shadow-xs)]'
              : 'text-[var(--color-text-muted)]'
          "
          @click="changeLang('en')"
        >
          EN
        </button>
        <button
          type="button"
          class="min-h-[44px] min-w-[44px] md:min-h-[34px] md:min-w-[36px] rounded-md px-2.5 text-xs font-semibold cursor-pointer"
          :class="
            locale === 'hi'
              ? 'bg-[var(--color-surface)] text-[var(--color-ink-dark)] shadow-[var(--shadow-xs)]'
              : 'text-[var(--color-text-muted)]'
          "
          @click="changeLang('hi')"
        >
          HI
        </button>
      </div>
    </header>

    <!-- Centered Auth Card -->
    <main class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-6">
      <div
        class="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 md:p-8 shadow-[var(--shadow-sm)]"
      >
        <div class="mb-6 flex flex-col items-center text-center">
          <div
            class="mb-3 grid h-12 w-12 place-items-center rounded-xl bg-[var(--color-primary)] text-white shadow-[var(--shadow-xs)]"
          >
            <ShieldCheck class="w-6 h-6" :stroke-width="1.75" aria-hidden="true" />
          </div>
          <h1 class="m-0 text-xl font-semibold text-[var(--color-ink-dark)]">
            {{ $t('common.appName') }}
          </h1>
          <p class="mt-1 mb-0 text-[13px] text-[var(--color-text-muted)]">
            {{ $t('common.portalTitle') }}
          </p>
        </div>

        <slot />
      </div>
    </main>
  </div>
</template>

<script setup>
import { Moon, ShieldCheck, Sun } from 'lucide-vue-next';
import { useI18n } from 'vue-i18n';
import { setLocale } from '@/i18n';
import { useUiStore } from '@/stores/ui';

const ui = useUiStore();
const { locale } = useI18n();

function changeLang(next) {
  setLocale(next);
}
</script>
