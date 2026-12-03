<script setup>
import { useI18n } from 'vue-i18n';
import { PawPrint, ExternalLink } from 'lucide-vue-next';
import { usePermissions } from '@/composables/usePermissions';
import StatusBadge from '@/components/base/StatusBadge.vue';
import AreaChip from '@/components/domain/AreaChip.vue';

defineProps({
  dogs: {
    type: Array,
    default: () => [],
  },
});

const { t } = useI18n();
const { canViewGuardianPhone } = usePermissions();
</script>

<template>
  <div
    data-testid="dogs-table-wrapper"
    class="hidden lg:block rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)] overflow-x-auto"
  >
    <table class="w-full border-collapse text-left text-sm">
      <thead>
        <tr class="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-text-muted)]">
          <th class="py-3 px-4">{{ t('dogs.colCode') }}</th>
          <th class="py-3 px-4">{{ t('dogs.colArea') }}</th>
          <th class="py-3 px-4">{{ t('dogs.colStatus') }}</th>
          <th class="py-3 px-4">{{ t('dogs.colSexAge') }}</th>
          <th class="py-3 px-4">{{ t('dogs.colEarNotch') }}</th>
          <th class="py-3 px-4">{{ t('dogs.colMaps') }}</th>
          <th v-if="canViewGuardianPhone" data-testid="col-guardian-phone" class="py-3 px-4">
            {{ t('dogs.colGuardianPhone') }}
          </th>
          <th class="py-3 px-4 text-right">{{ t('dogs.colActions') }}</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-[var(--color-border)]">
        <tr
          v-for="dog in dogs"
          :key="dog.id"
          class="hover:bg-[var(--color-surface-subtle)] transition-colors"
        >
          <td class="py-3 px-4">
            <RouterLink
              :to="`/dogs/${dog.id}`"
              class="inline-flex items-center gap-2.5 font-mono text-sm font-semibold text-[var(--color-primary)] hover:underline min-h-[44px]"
            >
              <span
                class="w-8 h-8 rounded-lg bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)] flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <PawPrint class="w-4 h-4" />
              </span>
              <span>{{ dog.dog_code }}</span>
            </RouterLink>
          </td>

          <td class="py-3 px-4">
            <AreaChip
              v-if="dog.area"
              :name="dog.area.name"
              :color-hex="dog.area.color_hex"
            />
          </td>

          <td class="py-3 px-4">
            <StatusBadge :status="dog.status" />
          </td>

          <td class="py-3 px-4 text-[var(--color-text-secondary)]">
            {{ t(`dogs.sex.${dog.sex}`) }}<template v-if="dog.age_group"> · {{ t(`dogs.ageGroup.${dog.age_group}`) }}</template>
          </td>

          <td class="py-3 px-4">
            <span
              class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
              :class="
                dog.ear_notch_done
                  ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                  : 'bg-[var(--color-surface-subtle)] text-[var(--color-text-muted)]'
              "
            >
              {{ dog.ear_notch_done ? t('dogs.earNotchYes') : t('dogs.earNotchNo') }}
            </span>
          </td>

          <td class="py-3 px-4">
            <a
              v-if="dog.maps_url"
              :href="dog.maps_url"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 min-h-[44px] text-xs font-medium text-[var(--color-link)] hover:underline"
            >
              <span>{{ t('dogs.openMaps') }}</span>
              <ExternalLink class="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <span v-else class="text-xs text-[var(--color-text-muted)]">—</span>
          </td>

          <td
            v-if="canViewGuardianPhone"
            data-testid="cell-guardian-phone"
            class="py-3 px-4 font-mono text-xs text-[var(--color-text-secondary)]"
          >
            {{ dog.guardian_phone || '—' }}
          </td>

          <td class="py-3 px-4 text-right">
            <RouterLink
              :to="`/dogs/${dog.id}`"
              class="inline-flex items-center justify-center min-h-[44px] px-3 rounded-lg border border-[var(--color-border)] text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"
            >
              {{ t('dogs.viewDog') }}
            </RouterLink>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
