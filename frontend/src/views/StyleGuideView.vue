<template>
  <div class="min-h-screen bg-[var(--color-bg)] p-4 md:p-8">
    <div class="mx-auto max-w-5xl space-y-6">
      <!-- Dev-only Header & Theme/Preset Controls -->
      <AppCard>
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span
              class="inline-block rounded-full bg-[var(--color-primary-tint)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-primary-on-tint)]"
            >
              DEV ONLY — EXCLUDED FROM PROD BUILD
            </span>
            <h1 class="mt-2 mb-0 text-2xl font-semibold text-[var(--color-ink-dark)]">
              PFA Component Style Guide (Fake Sample Data)
            </h1>
            <p class="mt-1 mb-0 text-sm text-[var(--color-text-muted)]">
              All text, codes, and area chips below are fake placeholder examples for visual verification.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <div class="flex items-center gap-1 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface-subtle)] p-1">
              <button
                type="button"
                class="min-h-[44px] md:min-h-[36px] rounded-md px-3 text-xs font-semibold cursor-pointer"
                :class="ui.theme === 'light' ? 'bg-[var(--color-surface)] text-[var(--color-ink-dark)] shadow-[var(--shadow-xs)]' : 'text-[var(--color-text-muted)]'"
                @click="ui.setTheme('light')"
              >
                Light
              </button>
              <button
                type="button"
                class="min-h-[44px] md:min-h-[36px] rounded-md px-3 text-xs font-semibold cursor-pointer"
                :class="ui.theme === 'dark' ? 'bg-[var(--color-surface)] text-[var(--color-ink-dark)] shadow-[var(--shadow-xs)]' : 'text-[var(--color-text-muted)]'"
                @click="ui.setTheme('dark')"
              >
                Dark
              </button>
            </div>

            <div class="flex items-center gap-1 rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface-subtle)] p-1">
              <button
                v-for="p in THEME_PRESETS"
                :key="p.id"
                type="button"
                class="min-h-[44px] md:min-h-[36px] rounded-md px-3 text-xs font-semibold cursor-pointer"
                :class="ui.preset === p.id ? 'bg-[var(--color-primary)] text-white' : 'text-[var(--color-text-muted)]'"
                @click="ui.setPreset(p.id)"
              >
                {{ p.label }}
              </button>
            </div>
          </div>
        </div>
      </AppCard>

      <!-- Buttons & Tabular Code Sample -->
      <AppCard title="Buttons & Tabular Dog Code (FAKE)">
        <div class="flex flex-wrap items-center gap-3">
          <AppButton variant="primary">Primary Action</AppButton>
          <AppButton variant="secondary">Secondary</AppButton>
          <AppButton variant="danger-outline" @click="confirmOpen = true">Remove / Archive (Dialog)</AppButton>
          <AppButton variant="primary" :loading="true">Saving</AppButton>
          <AppButton variant="secondary" size="sm">Compact Action</AppButton>
          <span class="tabular-nums text-lg font-semibold text-[var(--color-ink-dark)]">
            SAMPLE-0001 (FAKE)
          </span>
        </div>
      </AppCard>

      <!-- All 7 Backend Statuses -->
      <AppCard title="7 Backend Status Badges">
        <div class="flex flex-wrap gap-2.5">
          <StatusBadge v-for="s in DOG_STATUSES" :key="s" :status="s" />
        </div>
      </AppCard>

      <!-- Domain Area Chips (Fake Placeholder Colours) -->
      <AppCard title="Area Chips (Fake Placeholder Colours & Names)">
        <div class="flex flex-wrap gap-2.5">
          <AreaChip name="Zone Alpha (FAKE)" color-hex="#059669" ward="Ward 1 (FAKE)" />
          <AreaChip name="Zone Beta (FAKE)" color-hex="#2563EB" ward="Ward 2 (FAKE)" />
          <AreaChip name="Zone Gamma (FAKE)" color-hex="#D97706" ward="Ward 3 (FAKE)" />
          <AreaChip name="Zone Delta (FAKE)" color-hex="#7C3AED" ward="Ward 4 (FAKE)" />
        </div>
      </AppCard>

      <!-- Toasts & Loader Triggers -->
      <AppCard title="Toasts, 429 Countdown & Branded Loader">
        <div class="flex flex-wrap gap-3">
          <AppButton variant="secondary" @click="ui.addToast({ severity: 'success', title: 'Saved', message: 'Sample record updated (FAKE).' })">
            Success Toast
          </AppButton>
          <AppButton variant="secondary" @click="ui.addToast({ severity: 'warning', title: 'Rate Limited', message: 'Rate limited', retryAfter: 12 })">
            Simulate 429 Countdown
          </AppButton>
          <AppButton variant="secondary" @click="ui.addToast({ severity: 'error', title: 'Error', message: 'Sample normalized error (FAKE).' })">
            Error Toast
          </AppButton>
          <AppButton variant="primary" @click="triggerDemoLoader">
            Preview AppLoader (400ms)
          </AppButton>
        </div>
      </AppCard>

      <!-- Skeletons & Empty State -->
      <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
        <AppCard title="Skeleton Placeholders">
          <div class="space-y-3">
            <AppSkeleton height="24px" width="55%" />
            <AppSkeleton height="16px" width="90%" />
            <AppSkeleton height="16px" width="75%" />
          </div>
        </AppCard>

        <EmptyState
          title="No Sample Records (FAKE)"
          description="Placeholder empty state for lists and filtered searches."
        >
          <template #action>
            <AppButton variant="secondary" size="sm">Clear Filters</AppButton>
          </template>
        </EmptyState>
      </div>
    </div>

    <ConfirmDialog
      :open="confirmOpen"
      title="Remove / Archive Record (FAKE)?"
      message="This is a sample soft-delete confirmation dialog with optional typed verification."
      confirm-label="Remove Record"
      require-text="SAMPLE-0001"
      danger
      @cancel="confirmOpen = false"
      @confirm="onConfirmSample"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import AppButton from '@/components/base/AppButton.vue';
import AppCard from '@/components/base/AppCard.vue';
import AppSkeleton from '@/components/base/AppSkeleton.vue';
import ConfirmDialog from '@/components/base/ConfirmDialog.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import StatusBadge from '@/components/base/StatusBadge.vue';
import AreaChip from '@/components/domain/AreaChip.vue';
import { useUiStore } from '@/stores/ui';
import { DOG_STATUSES, THEME_PRESETS } from '@/utils/constants';

const ui = useUiStore();
const confirmOpen = ref(false);

function onConfirmSample() {
  confirmOpen.value = false;
  ui.addToast({
    severity: 'info',
    title: 'Confirmed (FAKE)',
    message: 'Soft-delete action confirmed in Style Guide.',
  });
}

function triggerDemoLoader() {
  ui.startRequest();
  setTimeout(() => ui.finishRequest(), 400);
}
</script>
