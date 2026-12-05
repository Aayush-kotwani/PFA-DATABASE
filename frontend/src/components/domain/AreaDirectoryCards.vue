<script setup>
import { RouterLink } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { MapPin, Phone, UserRound } from 'lucide-vue-next';

defineProps({
  items: { type: Array, required: true },
});

const { t } = useI18n();

function telHref(phone) {
  return `tel:${String(phone || '').replace(/[^\d+]/g, '')}`;
}
</script>

<template>
  <div data-testid="areas-cards-grid" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
    <article
      v-for="area in items"
      :key="area.id"
      :data-testid="`area-card-${area.id}`"
      class="flex flex-col justify-between gap-3 rounded-xl border border-[var(--color-border)] border-l-4 bg-[var(--color-surface)] p-4 shadow-[var(--shadow-xs)]"
      :style="{ borderLeftColor: area.color_hex }"
    >
      <div class="space-y-3">
        <!-- Title + Colour Dot + Active Pill -->
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span
                data-testid="area-color-dot"
                class="h-3 w-3 shrink-0 rounded-full border border-[var(--color-dot-outline)]"
                :style="{ backgroundColor: area.color_hex }"
                aria-hidden="true"
              />
              <h2 class="m-0 text-base font-semibold text-[var(--color-text-primary)] truncate">
                {{ area.name }}
              </h2>
            </div>
            <p class="mt-1 mb-0 text-xs text-[var(--color-text-muted)]">
              <span class="font-mono font-semibold text-[var(--color-text-secondary)]">{{ area.short_code }}</span>
              <span> • {{ area.ward_no }}</span>
              <span> • {{ area.color_name }}</span>
            </p>
          </div>

          <span
            :data-testid="`area-status-${area.id}`"
            class="shrink-0 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
            :class="
              area.is_active
                ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                : 'bg-[var(--color-surface-subtle)] text-[var(--color-text-muted)]'
            "
          >
            {{ area.is_active ? t('areas.activeBadge') : t('areas.inactiveBadge') }}
          </span>
        </div>

        <!-- Landmark & Feeder Contact -->
        <dl class="m-0 space-y-1.5 text-xs text-[var(--color-text-secondary)]">
          <div class="flex items-start gap-2">
            <MapPin class="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--color-text-muted)]" aria-hidden="true" />
            <dt class="sr-only">{{ t('areas.landmarkLabel') }}</dt>
            <dd class="m-0">
              {{ area.landmark || t('areas.noLandmark') }}
            </dd>
          </div>

          <div class="flex items-start gap-2">
            <UserRound class="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--color-text-muted)]" aria-hidden="true" />
            <dt class="sr-only">{{ t('areas.feederLabel') }}</dt>
            <dd class="m-0 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>{{ area.animal_lover_name || t('areas.noFeeder') }}</span>
              <a
                v-if="area.animal_lover_phone"
                :href="telHref(area.animal_lover_phone)"
                class="inline-flex items-center gap-1 font-medium text-[var(--color-link)] hover:underline"
              >
                <Phone class="w-3 h-3" aria-hidden="true" />
                <span>{{ area.animal_lover_phone }}</span>
              </a>
            </dd>
          </div>
        </dl>
      </div>

      <!-- Footer: Dogs Coded + View Dogs Link -->
      <div class="flex items-center justify-between gap-2 pt-3 border-t border-[var(--color-border)]">
        <div>
          <p class="m-0 text-[11px] uppercase tracking-wide text-[var(--color-text-muted)]">
            {{ t('areas.dogsCoded') }}
          </p>
          <p
            :data-testid="`area-dogs-coded-${area.id}`"
            class="m-0 text-base font-bold text-[var(--color-text-primary)] tabular-nums"
          >
            {{ area.last_dog_number }}
          </p>
        </div>

        <RouterLink
          :to="{ path: '/dogs', query: { area_id: String(area.id) } }"
          :data-testid="`area-view-dogs-${area.id}`"
          class="inline-flex items-center justify-center min-h-[44px] px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)] transition-colors"
        >
          {{ t('areas.viewDogs') }}
        </RouterLink>
      </div>
    </article>
  </div>
</template>
