<script setup>
import { useI18n } from 'vue-i18n';
import { Ban, Pencil } from 'lucide-vue-next';

defineProps({
  items: { type: Array, required: true },
  canManage: { type: Boolean, default: false },
});

const emit = defineEmits(['edit', 'deactivate']);
const { t } = useI18n();
</script>

<template>
  <div>
    <!-- Desktop Table (>= 1024px) -->
    <div
      data-testid="admin-areas-table-wrap"
      class="hidden lg:block overflow-x-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]"
    >
      <table class="w-full border-collapse text-left text-base lg:text-[17px]">
        <thead>
          <tr class="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-sm lg:text-[15px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
            <th scope="col" class="px-6 py-5">{{ t('nav.areas') }}</th>
            <th scope="col" class="px-6 py-5">{{ t('areas.codeLabel') }}</th>
            <th scope="col" class="px-6 py-5">{{ t('areas.wardLabel') }}</th>
            <th scope="col" class="px-6 py-5">{{ t('areas.landmarkLabel') }}</th>
            <th scope="col" class="px-6 py-5">{{ t('areas.feederLabel') }}</th>
            <th scope="col" class="px-6 py-5 text-right">{{ t('areas.dogsCoded') }}</th>
            <th scope="col" class="px-6 py-5">{{ t('areas.statusLabel') }}</th>
            <th v-if="canManage" scope="col" class="px-6 py-5 text-right">{{ t('adminUsers.colActions') }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[var(--color-border)]">
          <tr
            v-for="area in items"
            :key="area.id"
            :data-testid="`admin-area-row-${area.id}`"
            class="hover:bg-[var(--color-surface-subtle)] transition-colors"
          >
            <td class="px-6 py-5">
              <div class="flex items-center gap-3">
                <span
                  class="h-4 w-4 shrink-0 rounded-full border border-[var(--color-dot-outline)]"
                  :style="{ backgroundColor: area.color_hex }"
                  aria-hidden="true"
                />
                <div>
                  <div class="font-semibold text-[var(--color-text-primary)]">{{ area.name }}</div>
                  <div class="text-sm text-[var(--color-text-muted)]">
                    {{ area.color_name }} • <span class="font-mono">{{ area.color_hex }}</span>
                  </div>
                </div>
              </div>
            </td>
            <td class="px-6 py-5 font-mono text-sm lg:text-base font-semibold text-[var(--color-text-secondary)]">
              {{ area.short_code }}
            </td>
            <td class="px-6 py-5 text-[var(--color-text-secondary)]">{{ area.ward_no }}</td>
            <td class="px-6 py-5 text-[var(--color-text-secondary)]">
              {{ area.landmark || t('areas.noLandmark') }}
            </td>
            <td class="px-6 py-5 text-[var(--color-text-secondary)]">
              <div>{{ area.animal_lover_name || t('areas.noFeeder') }}</div>
              <div v-if="area.animal_lover_phone" class="text-sm text-[var(--color-text-muted)]">
                {{ area.animal_lover_phone }}
              </div>
            </td>
            <td class="px-6 py-5 text-right font-bold text-[var(--color-text-primary)] tabular-nums">
              {{ area.last_dog_number }}
            </td>
            <td class="px-6 py-5">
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
            <td v-if="canManage" class="px-6 py-5">
              <div class="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  :data-testid="`edit-area-btn-${area.id}`"
                  class="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)]"
                  @click="emit('edit', area)"
                >
                  <Pencil class="w-4 h-4" aria-hidden="true" />
                  <span>{{ t('adminUsers.editAction') }}</span>
                </button>
                <button
                  v-if="area.is_active"
                  type="button"
                  :data-testid="`deactivate-area-btn-${area.id}`"
                  class="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm font-semibold text-[var(--color-danger-text)] hover:bg-[var(--color-danger-bg)]"
                  @click="emit('deactivate', area)"
                >
                  <Ban class="w-4 h-4" aria-hidden="true" />
                  <span>{{ t('adminAreas.deactivate') }}</span>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Cards (< 1024px) -->
    <div data-testid="admin-areas-cards-list" class="grid grid-cols-1 gap-3 lg:hidden">
      <article
        v-for="area in items"
        :key="`card-${area.id}`"
        :data-testid="`admin-area-card-${area.id}`"
        class="rounded-xl border border-[var(--color-border)] border-l-4 bg-[var(--color-surface)] p-4 shadow-[var(--shadow-xs)] space-y-3"
        :style="{ borderLeftColor: area.color_hex }"
      >
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span
                class="h-3 w-3 shrink-0 rounded-full border border-[var(--color-dot-outline)]"
                :style="{ backgroundColor: area.color_hex }"
                aria-hidden="true"
              />
              <h2 class="m-0 text-sm font-semibold text-[var(--color-text-primary)] truncate">{{ area.name }}</h2>
            </div>
            <p class="mt-1 mb-0 text-xs text-[var(--color-text-muted)]">
              <span class="font-mono font-semibold">{{ area.short_code }}</span> • {{ area.ward_no }} • {{ area.color_name }} ({{ area.color_hex }})
            </p>
          </div>
          <span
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

        <div class="flex items-center justify-between text-xs text-[var(--color-text-secondary)]">
          <span>{{ area.animal_lover_name || t('areas.noFeeder') }}</span>
          <span class="font-bold tabular-nums">{{ t('areas.dogsCoded') }}: {{ area.last_dog_number }}</span>
        </div>

        <div v-if="canManage" class="flex items-center gap-2 pt-2 border-t border-[var(--color-border)]">
          <button
            type="button"
            class="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-text-primary)]"
            @click="emit('edit', area)"
          >
            <Pencil class="w-3.5 h-3.5" aria-hidden="true" />
            <span>{{ t('adminUsers.editAction') }}</span>
          </button>
          <button
            v-if="area.is_active"
            type="button"
            class="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-danger-text)]"
            @click="emit('deactivate', area)"
          >
            <Ban class="w-3.5 h-3.5" aria-hidden="true" />
            <span>{{ t('adminAreas.deactivate') }}</span>
          </button>
        </div>
      </article>
    </div>
  </div>
</template>
