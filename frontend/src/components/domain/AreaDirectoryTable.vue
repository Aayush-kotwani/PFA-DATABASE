<script setup>
import { RouterLink } from 'vue-router';
import { useI18n } from 'vue-i18n';

defineProps({
  items: { type: Array, required: true },
});

const { t } = useI18n();
</script>

<template>
  <div
    data-testid="areas-table-wrap"
    class="overflow-x-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]"
  >
    <table class="w-full border-collapse text-left text-base lg:text-[17px]">
      <thead>
        <tr class="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-sm lg:text-[15px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
          <th scope="col" class="px-4 py-3">{{ t('nav.areas') }}</th>
          <th scope="col" class="px-4 py-3">{{ t('areas.codeLabel') }}</th>
          <th scope="col" class="px-4 py-3">{{ t('areas.wardLabel') }}</th>
          <th scope="col" class="px-4 py-3">{{ t('areas.landmarkLabel') }}</th>
          <th scope="col" class="px-4 py-3">{{ t('areas.feederLabel') }}</th>
          <th scope="col" class="px-4 py-3 text-right">{{ t('areas.dogsCoded') }}</th>
          <th scope="col" class="px-4 py-3">{{ t('areas.statusLabel') }}</th>
          <th scope="col" class="px-4 py-3 text-right">{{ t('vaccinationsDue.colActions') }}</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-[var(--color-border)]">
        <tr
          v-for="area in items"
          :key="area.id"
          :data-testid="`area-row-${area.id}`"
          class="hover:bg-[var(--color-surface-subtle)] transition-colors"
        >
          <td class="px-4 py-3 font-semibold text-[var(--color-text-primary)]">
            <div class="flex items-center gap-3">
              <span
                class="h-4 w-4 shrink-0 rounded-full border border-[var(--color-dot-outline)]"
                :style="{ backgroundColor: area.color_hex }"
                aria-hidden="true"
              />
              <span>{{ area.name }}</span>
              <span class="text-sm font-normal text-[var(--color-text-muted)]">({{ area.color_name }})</span>
            </div>
          </td>
          <td class="px-4 py-3 font-mono text-sm lg:text-base font-semibold text-[var(--color-text-secondary)]">
            {{ area.short_code }}
          </td>
          <td class="px-4 py-3 text-[var(--color-text-secondary)]">{{ area.ward_no }}</td>
          <td class="px-4 py-3 text-[var(--color-text-secondary)]">
            {{ area.landmark || t('areas.noLandmark') }}
          </td>
          <td class="px-4 py-3 text-[var(--color-text-secondary)]">
            <div>{{ area.animal_lover_name || t('areas.noFeeder') }}</div>
            <div v-if="area.animal_lover_phone" class="text-sm text-[var(--color-text-muted)]">
              {{ area.animal_lover_phone }}
            </div>
          </td>
          <td class="px-4 py-3 text-right font-bold text-[var(--color-text-primary)] tabular-nums">
            {{ area.last_dog_number }}
          </td>
          <td class="px-4 py-3">
            <span
              class="inline-flex items-center rounded-full px-3.5 py-1.5 text-sm font-semibold"
              :class="
                area.is_active
                  ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                  : 'bg-[var(--color-surface-subtle)] text-[var(--color-text-muted)]'
              "
            >
              {{ area.is_active ? t('areas.activeBadge') : t('areas.inactiveBadge') }}
            </span>
          </td>
          <td class="px-4 py-3 text-right">
            <RouterLink
              :to="{ path: '/dogs', query: { area_id: String(area.id) } }"
              class="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]"
            >
              {{ t('areas.viewDogs') }}
            </RouterLink>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
