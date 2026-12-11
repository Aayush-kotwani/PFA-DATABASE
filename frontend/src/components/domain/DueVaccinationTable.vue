<script setup>
import { useI18n } from 'vue-i18n';
import { Syringe } from 'lucide-vue-next';
import AppButton from '@/components/base/AppButton.vue';
import AreaChip from '@/components/domain/AreaChip.vue';
import DueStatusPill from '@/components/domain/DueStatusPill.vue';

defineProps({
  items: { type: Array, default: () => [] },
});

const emit = defineEmits(['record']);
const { t } = useI18n();
</script>

<template>
  <div
    data-testid="due-vaccinations-table"
    class="hidden lg:block rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)] overflow-x-auto"
  >
    <table class="w-full border-collapse text-left text-base lg:text-[17px]">
      <thead>
        <tr class="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-sm lg:text-[15px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
          <th class="py-5 px-6">{{ t('vaccinationsDue.colDogCode') }}</th>
          <th class="py-5 px-6">{{ t('vaccinationsDue.colArea') }}</th>
          <th class="py-5 px-6">{{ t('vaccinationsDue.colVaccine') }}</th>
          <th class="py-5 px-6">{{ t('vaccinationsDue.colDateGiven') }}</th>
          <th class="py-5 px-6">{{ t('vaccinationsDue.colNextDue') }}</th>
          <th class="py-5 px-6">{{ t('vaccinationsDue.colStatus') }}</th>
          <th class="py-5 px-6">{{ t('vaccinationsDue.colGivenBy') }}</th>
          <th class="py-5 px-6 text-right">{{ t('vaccinationsDue.colActions') }}</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-[var(--color-border)]">
        <tr
          v-for="item in items"
          :key="item.id"
          class="hover:bg-[var(--color-surface-subtle)] transition-colors"
        >
          <td class="py-5 px-6">
            <RouterLink
              :to="`/dogs/${item.dog_id}?tab=vaccinations`"
              class="inline-flex items-center min-h-[44px] font-mono text-base font-semibold text-[var(--color-primary)] hover:underline"
            >
              {{ item.dog_code }}
            </RouterLink>
          </td>
          <td class="py-5 px-6">
            <AreaChip :name="item.area_name" :color-hex="item.area_color_hex" />
          </td>
          <td class="py-5 px-6 font-medium text-[var(--color-text-primary)]">
            {{ item.vaccine_name }}
          </td>
          <td class="py-5 px-6 tabular-nums text-[var(--color-text-secondary)]">
            {{ item.date_given }}
          </td>
          <td class="py-5 px-6 tabular-nums font-medium text-[var(--color-text-primary)]">
            {{ item.next_due_date }}
          </td>
          <td class="py-5 px-6">
            <DueStatusPill :days-until-due="item.days_until_due" />
          </td>
          <td class="py-5 px-6 text-[var(--color-text-secondary)]">
            {{ item.given_by || '—' }}
          </td>
          <td class="py-5 px-6 text-right">
            <AppButton
              variant="primary"
              class="min-h-[44px] px-4 text-sm"
              :data-testid="`record-dose-btn-${item.id}`"
              @click="emit('record', item)"
            >
              <Syringe class="w-4 h-4" aria-hidden="true" />
              <span>{{ t('vaccinationsDue.recordDose') }}</span>
            </AppButton>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
