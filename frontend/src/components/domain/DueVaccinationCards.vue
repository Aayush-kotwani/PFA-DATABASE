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
  <div data-testid="due-vaccinations-cards" class="lg:hidden space-y-3">
    <article
      v-for="item in items"
      :key="item.id"
      class="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-xs)] space-y-3"
      :style="{ borderLeftWidth: '4px', borderLeftColor: item.area_color_hex }"
    >
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0 space-y-1">
          <RouterLink
            :to="`/dogs/${item.dog_id}?tab=vaccinations`"
            class="inline-flex items-center min-h-[44px] font-mono text-base font-bold text-[var(--color-primary)] hover:underline"
          >
            {{ item.dog_code }}
          </RouterLink>
          <div>
            <AreaChip :name="item.area_name" :color-hex="item.area_color_hex" />
          </div>
        </div>
        <DueStatusPill :days-until-due="item.days_until_due" />
      </div>

      <div class="grid grid-cols-2 gap-2 text-xs">
        <div>
          <span class="block text-[var(--color-text-muted)]">{{ t('vaccinationsDue.colVaccine') }}</span>
          <span class="font-semibold text-[var(--color-text-primary)]">{{ item.vaccine_name }}</span>
        </div>
        <div>
          <span class="block text-[var(--color-text-muted)]">{{ t('vaccinationsDue.colGivenBy') }}</span>
          <span class="font-medium text-[var(--color-text-secondary)]">{{ item.given_by || '—' }}</span>
        </div>
        <div>
          <span class="block text-[var(--color-text-muted)]">{{ t('vaccinationsDue.colDateGiven') }}</span>
          <span class="tabular-nums text-[var(--color-text-secondary)]">{{ item.date_given }}</span>
        </div>
        <div>
          <span class="block text-[var(--color-text-muted)]">{{ t('vaccinationsDue.colNextDue') }}</span>
          <span class="tabular-nums font-semibold text-[var(--color-text-primary)]">{{ item.next_due_date }}</span>
        </div>
      </div>

      <AppButton
        variant="primary"
        class="w-full"
        :data-testid="`record-dose-card-btn-${item.id}`"
        @click="emit('record', item)"
      >
        <Syringe class="w-4 h-4" aria-hidden="true" />
        <span>{{ t('vaccinationsDue.recordDose') }}</span>
      </AppButton>
    </article>
  </div>
</template>
