<template>
  <div class="min-h-screen bg-[var(--color-bg)] flex flex-col lg:flex-row">
    <!-- Mobile Top Hero Banner (< lg) -->
    <div class="relative h-[40vh] min-h-[320px] max-h-[430px] sm:h-[42vh] w-full overflow-hidden shrink-0 lg:hidden">
      <img
        :src="'/login-hero-dog.png'"
        alt=""
        class="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div
        class="pointer-events-none absolute inset-0"
        style="background: linear-gradient(180deg, rgba(15, 41, 34, 0.72) 0%, rgba(15, 41, 34, 0.2) 50%, rgba(15, 41, 34, 0.55) 100%)"
        aria-hidden="true"
      />

      <div class="relative z-10 flex items-center justify-between px-4 pt-4">
        <div class="flex items-center gap-2 text-white">
          <img :src="'/pfa-mark-white.svg'" alt="" width="32" height="32" class="h-8 w-8 shrink-0" />
          <span class="text-lg font-semibold tracking-[1.2px] text-white">PFA</span>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="grid min-h-[44px] min-w-[44px] place-items-center rounded-lg border border-white/30 bg-white/15 text-white backdrop-blur-xs hover:bg-white/25 cursor-pointer"
            :aria-label="$t('common.toggleDark')"
            :aria-pressed="ui.theme === 'dark'"
            @click="ui.setTheme(ui.theme === 'dark' ? 'light' : 'dark')"
          >
            <Sun v-if="ui.theme === 'dark'" class="w-4 h-4" :stroke-width="1.5" aria-hidden="true" />
            <Moon v-else class="w-4 h-4" :stroke-width="1.5" aria-hidden="true" />
          </button>

          <div
            class="inline-flex items-center rounded-full border border-white/30 bg-white/15 p-0.5 backdrop-blur-xs"
            role="group"
            aria-label="Language"
          >
            <button
              type="button"
              class="min-h-[44px] min-w-[44px] rounded-full px-2.5 text-xs font-semibold cursor-pointer"
              :class="locale === 'en' ? 'bg-white text-[#0F2922]' : 'text-white'"
              @click="changeLang('en')"
            >
              EN
            </button>
            <button
              type="button"
              class="min-h-[44px] min-w-[44px] rounded-full px-2.5 text-xs font-semibold cursor-pointer"
              :class="locale === 'hi' ? 'bg-white text-[#0F2922]' : 'text-white'"
              @click="changeLang('hi')"
            >
              हिंदी
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Left Hero Panel (50% on Desktop) -->
    <aside class="relative hidden lg:flex lg:w-1/2 lg:shrink-0 flex-col justify-between overflow-hidden p-10 text-white">
      <img
        :src="'/login-hero-dog.png'"
        alt=""
        class="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div
        class="pointer-events-none absolute inset-0"
        style="background: linear-gradient(180deg, rgba(15, 41, 34, 0.78) 0%, rgba(15, 41, 34, 0.18) 42%, rgba(15, 41, 34, 0.9) 100%)"
        aria-hidden="true"
      />

      <!-- Top Brand -->
      <div class="relative z-10 flex items-center gap-2.5">
        <img :src="'/pfa-mark-white.svg'" alt="" width="36" height="36" class="h-9 w-9 shrink-0" />
        <span class="text-[20px] font-semibold leading-6 tracking-[1.2px] text-white">PFA</span>
      </div>

      <!-- Bottom Hero Copy & Language Pill -->
      <div class="relative z-10 max-w-[520px] space-y-3.5">
        <h2 class="m-0 text-[38px] font-bold leading-[46px] text-white">
          {{ $t('auth.heroTitle') }}
        </h2>
        <p class="m-0 max-w-[480px] text-[16px] leading-6 text-white/95">
          {{ $t('auth.heroSubtitle') }}
        </p>

        <div
          class="inline-flex items-center gap-1 rounded-full border border-white/30 bg-white/15 p-1 backdrop-blur-xs"
          role="group"
          aria-label="Language"
        >
          <button
            type="button"
            class="min-h-[30px] rounded-full px-3 text-xs font-semibold transition-colors cursor-pointer"
            :class="locale === 'en' ? 'bg-white text-[#0F2922]' : 'text-white hover:bg-white/10'"
            @click="changeLang('en')"
          >
            EN
          </button>
          <button
            type="button"
            class="min-h-[30px] rounded-full px-3 text-xs font-medium transition-colors cursor-pointer"
            :class="locale === 'hi' ? 'bg-white text-[#0F2922]' : 'text-white hover:bg-white/10'"
            @click="changeLang('hi')"
          >
            HI
          </button>
        </div>
      </div>
    </aside>

    <!-- Right Form Panel (50% on Desktop) -->
    <div class="relative z-10 -mt-7 flex flex-1 flex-col rounded-t-[28px] bg-[var(--color-surface)] px-6 pt-7 pb-8 lg:mt-0 lg:min-h-screen lg:rounded-none lg:bg-[var(--color-bg)] lg:[background-image:radial-gradient(circle_at_top_right,var(--color-primary-tint),transparent_55%)] lg:px-8 lg:py-6">
      <header class="mx-auto hidden w-full max-w-[460px] lg:max-w-none lg:flex items-center justify-end gap-2">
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
      </header>

      <main class="mx-auto flex w-full max-w-[460px] lg:max-w-[520px] flex-1 flex-col justify-start lg:justify-center lg:py-6">
        <div class="lg:rounded-[24px] lg:border lg:border-[var(--color-border)] lg:bg-[var(--color-surface)] lg:p-10 lg:shadow-[0_12px_32px_-4px_rgba(15,23,42,0.08)]">
          <!-- Mobile Heading (< lg) -->
          <div class="mb-6 space-y-2 lg:hidden">
            <h1 class="m-0 text-[25px] sm:text-[30px] font-bold leading-[32px] sm:leading-[36px] tracking-tight text-[var(--color-ink-dark)]">
              {{ $t('auth.heroTitle') }}
            </h1>
            <p class="m-0 text-[15px] leading-6 text-[var(--color-text-muted)]">
              {{ $t('auth.heroSubtitle') }}
            </p>
          </div>

          <!-- Desktop Card Header (lg+) -->
          <div class="mb-6 hidden lg:flex flex-col items-center gap-2.5 text-center">
            <img
              v-if="ui.theme !== 'dark'"
              :src="'/pfa-mark-dark.svg'"
              alt=""
              width="48"
              height="48"
              class="h-12 w-12"
            />
            <div
              v-else
              class="grid h-12 w-12 place-items-center rounded-xl bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)]"
            >
              <ShieldCheck class="w-7 h-7" :stroke-width="1.75" aria-hidden="true" />
            </div>
            <h1 class="m-0 text-[24px] font-bold leading-8 text-[var(--color-ink-dark)]">
              {{ $t('common.portalTitle') }}
            </h1>
            <p class="m-0 text-[15px] text-[var(--color-text-muted)]">
              {{ $t('auth.signInSubtitle') }}
            </p>
          </div>

          <slot />
        </div>

        <div class="hidden lg:flex items-center justify-center gap-2.5 mt-5 flex-wrap">
          <span class="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] shadow-[var(--shadow-xs)]">
            <Camera class="w-3.5 h-3.5 text-[var(--color-primary)]" aria-hidden="true" />
            <span>{{ $t('auth.featureIntake') }}</span>
          </span>
          <span class="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] shadow-[var(--shadow-xs)]">
            <Syringe class="w-3.5 h-3.5 text-[var(--color-primary)]" aria-hidden="true" />
            <span>{{ $t('auth.featureBooster') }}</span>
          </span>
          <span class="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] shadow-[var(--shadow-xs)]">
            <QrCode class="w-3.5 h-3.5 text-[var(--color-primary)]" aria-hidden="true" />
            <span>{{ $t('auth.featureQr') }}</span>
          </span>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { Camera, Moon, QrCode, ShieldCheck, Sun, Syringe } from 'lucide-vue-next';
import { useI18n } from 'vue-i18n';
import { setLocale } from '@/i18n';
import { useUiStore } from '@/stores/ui';

const ui = useUiStore();
const { locale } = useI18n();

function changeLang(next) {
  setLocale(next);
}
</script>
