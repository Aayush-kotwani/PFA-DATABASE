<script setup>
import { useI18n } from 'vue-i18n';
import { Plus, Edit, Trash2 } from 'lucide-vue-next';
import { usePermissions } from '@/composables/usePermissions';
import AppButton from '@/components/base/AppButton.vue';
import AppCard from '@/components/base/AppCard.vue';
import EmptyState from '@/components/base/EmptyState.vue';

defineProps({
  vaccinations: { type: Array, default: () => [] },
});

const emit = defineEmits(['add', 'edit', 'delete']);
const { t } = useI18n();
const { canDeleteRecord } = usePermissions();
</script>

<template>
  <div data-testid="dog-vaccinations-tab" class="space-y-4">
    <div class="flex justify-end">
      <AppButton data-testid="add-vaccination-btn" variant="primary" class="min-h-[48px] px-4 text-sm lg:text-base" @click="emit('add')">
        <Plus class="w-5 h-5" aria-hidden="true" />
        <span>{{ t('dogProfile.addVaccination') }}</span>
      </AppButton>
    </div>

    <EmptyState
      v-if="vaccinations.length === 0"
      :title="t('dogProfile.noVaccinations')"
      :description="t('dogProfile.noVaccinationsDesc')"
    />

    <div v-else class="space-y-3">
      <AppCard v-for="v in vaccinations" :key="v.id" :title="v.vaccine_name">
        <div class="space-y-3 text-base">
          <dl class="grid grid-cols-1 sm:grid-cols-3 gap-3 m-0">
            <div>
              <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogProfile.dateGiven') }}</dt>
              <dd class="m-0 font-medium">{{ v.date_given }}</dd>
            </div>
            <div>
              <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogProfile.nextDueDate') }}</dt>
              <dd class="m-0 font-medium">{{ v.next_due_date || t('addDog.none') }}</dd>
            </div>
            <div>
              <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogProfile.batchNo') }}</dt>
              <dd class="m-0 font-mono text-sm">{{ v.batch_no || t('addDog.none') }}</dd>
            </div>
            <div v-if="v.given_by">
              <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogProfile.givenBy') }}</dt>
              <dd class="m-0 font-medium">{{ v.given_by }}</dd>
            </div>
            <div v-if="v.notes" class="sm:col-span-3">
              <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogProfile.notes') }}</dt>
              <dd class="m-0 whitespace-pre-line">{{ v.notes }}</dd>
            </div>
          </dl>

          <div class="flex items-center justify-end gap-2 pt-2 border-t border-[var(--color-border-subtle)]">
            <button
              type="button"
              data-testid="edit-vaccination-btn"
              class="inline-flex items-center gap-1.5 min-h-[48px] px-4 rounded-lg border border-[var(--color-border)] text-sm font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)]"
              @click="emit('edit', v)"
            >
              <Edit class="w-5 h-5" aria-hidden="true" />
              <span>{{ t('dogProfile.editAction') }}</span>
            </button>

            <button
              v-if="canDeleteRecord"
              type="button"
              data-testid="delete-vaccination-btn"
              class="inline-flex items-center gap-1.5 min-h-[48px] px-4 rounded-lg border border-[var(--color-border)] text-sm font-semibold text-[var(--color-danger-text)] hover:bg-[var(--color-danger-bg)]"
              @click="emit('delete', v)"
            >
              <Trash2 class="w-5 h-5" aria-hidden="true" />
              <span>{{ t('dogProfile.deleteAction') }}</span>
            </button>
          </div>
        </div>
      </AppCard>
    </div>
  </div>
</template>
