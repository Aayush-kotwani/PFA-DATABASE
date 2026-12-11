<script setup>
import { useI18n } from 'vue-i18n';
import { Plus, Edit, Trash2 } from 'lucide-vue-next';
import { usePermissions } from '@/composables/usePermissions';
import AppButton from '@/components/base/AppButton.vue';
import AppCard from '@/components/base/AppCard.vue';
import EmptyState from '@/components/base/EmptyState.vue';

defineProps({
  cases: { type: Array, default: () => [] },
});

const emit = defineEmits(['add', 'edit', 'delete']);
const { t } = useI18n();
const { canDeleteRecord } = usePermissions();
</script>

<template>
  <div data-testid="dog-cases-tab" class="space-y-4">
    <div class="flex justify-end">
      <AppButton data-testid="add-case-btn" variant="primary" class="min-h-[48px] px-4 text-sm lg:text-base" @click="emit('add')">
        <Plus class="w-5 h-5" aria-hidden="true" />
        <span>{{ t('dogProfile.addCase') }}</span>
      </AppButton>
    </div>

    <EmptyState
      v-if="cases.length === 0"
      :title="t('dogProfile.noCases')"
      :description="t('dogProfile.noCasesDesc')"
    />

    <div v-else class="space-y-3">
      <AppCard v-for="c in cases" :key="c.id" :title="`${t('dogProfile.pickupDate')}: ${c.pickup_date}`">
        <div class="space-y-3 text-base">
          <dl class="grid grid-cols-1 sm:grid-cols-3 gap-3 m-0">
            <div>
              <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogProfile.surgeryDate') }}</dt>
              <dd class="m-0 font-medium">{{ c.surgery_date || t('addDog.none') }}</dd>
            </div>
            <div>
              <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogProfile.dropDate') }}</dt>
              <dd class="m-0 font-medium">{{ c.drop_date || t('addDog.none') }}</dd>
            </div>
            <div>
              <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogProfile.surgeryOutcome') }}</dt>
              <dd class="m-0 font-medium">
                {{ c.surgery_outcome ? t(`dogProfile.outcomes.${c.surgery_outcome}`) : t('addDog.none') }}
              </dd>
            </div>
            <div v-if="c.procedure">
              <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogProfile.procedure') }}</dt>
              <dd class="m-0 font-medium">{{ c.procedure }}</dd>
            </div>
            <div v-if="c.surgeon_name">
              <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogProfile.surgeonName') }}</dt>
              <dd class="m-0 font-medium">{{ c.surgeon_name }}</dd>
            </div>
            <div v-if="c.case_issue" class="sm:col-span-3">
              <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogProfile.caseIssue') }}</dt>
              <dd class="m-0 whitespace-pre-line">{{ c.case_issue }}</dd>
            </div>
            <div v-if="c.post_op_notes" class="sm:col-span-3">
              <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogProfile.postOpNotes') }}</dt>
              <dd class="m-0 whitespace-pre-line">{{ c.post_op_notes }}</dd>
            </div>
          </dl>

          <div class="flex items-center justify-end gap-2 pt-2 border-t border-[var(--color-border-subtle)]">
            <button
              type="button"
              data-testid="edit-case-btn"
              class="inline-flex items-center gap-1.5 min-h-[48px] px-4 rounded-lg border border-[var(--color-border)] text-sm font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)]"
              @click="emit('edit', c)"
            >
              <Edit class="w-5 h-5" aria-hidden="true" />
              <span>{{ t('dogProfile.editAction') }}</span>
            </button>

            <button
              v-if="canDeleteRecord"
              type="button"
              data-testid="delete-case-btn"
              class="inline-flex items-center gap-1.5 min-h-[48px] px-4 rounded-lg border border-[var(--color-border)] text-sm font-semibold text-[var(--color-danger-text)] hover:bg-[var(--color-danger-bg)]"
              @click="emit('delete', c)"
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
