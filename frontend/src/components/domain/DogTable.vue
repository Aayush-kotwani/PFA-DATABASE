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
    <table class="w-full border-collapse text-left text-base lg:text-[17px]">
      <thead>
        <tr class="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-sm lg:text-[15px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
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
              class="inline-flex items-center gap-3 font-mono text-base font-semibold text-[var(--color-primary)] hover:underline min-h-[44px]"
            >
              <span
                class="w-10 h-10 rounded-lg bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)] flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <PawPrint class="w-5 h-5" />
              </span>
              <span>{{ dog.dog_code }}</span>
              <span v-if="dog.dog_name" class="font-sans font-medium text-[var(--color-text-secondary)]">
                ({{ dog.dog_name }})
              </span>
            </RouterLink>
          </td>

          <td class="py-4 px-5">
            <AreaChip
              v-if="dog.area"
              :name="dog.area.name"
              :color-hex="dog.area.color_hex"
            />
          </td>

          <td class="py-4 px-5">
            <StatusBadge :status="dog.status" />
          </td>

          <td class="py-4 px-5 text-base text-[var(--color-text-secondary)]">
            {{ t(`dogs.sex.${dog.sex}`) }}<template v-if="dog.age_group"> · {{ t(`dogs.ageGroup.${dog.age_group}`) }}</template>
          </td>

          <td class="py-4 px-5">
            <span
              class="inline-flex items-center rounded-full px-2.5 py-1 text-sm font-medium"
              :class="
                dog.ear_notch_done
                  ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                  : 'bg-[var(--color-surface-subtle)] text-[var(--color-text-muted)]'
              "
            >
              {{ dog.ear_notch_done ? t('dogs.earNotchYes') : t('dogs.earNotchNo') }}
            </span>
          </td>

          <td class="py-4 px-5">
            <a
              v-if="dog.maps_url"
              :href="dog.maps_url"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 min-h-[44px] text-sm font-medium text-[var(--color-link)] hover:underline"
            >
              <span>{{ t('dogs.openMaps') }}</span>
              <ExternalLink class="w-4 h-4" aria-hidden="true" />
            </a>
            <span v-else class="text-sm text-[var(--color-text-muted)]">—</span>
          </td>

          <td
            v-if="canViewGuardianPhone"
            data-testid="cell-guardian-phone"
            class="py-4 px-5 font-mono text-sm text-[var(--color-text-secondary)]"
          >
            {{ dog.guardian_phone || '—' }}
          </td>

          <td class="py-4 px-5 text-right">
            <RouterLink
              :to="`/dogs/${dog.id}`"
              class="inline-flex items-center justify-center min-h-[44px] px-4 rounded-lg border border-[var(--color-border)] text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"
            >
              {{ t('dogs.viewDog') }}
            </RouterLink>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
