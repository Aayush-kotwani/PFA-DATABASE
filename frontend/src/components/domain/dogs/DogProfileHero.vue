<script setup>
import { useI18n } from 'vue-i18n';
import { PawPrint, Edit, QrCode, Trash2 } from 'lucide-vue-next';
import { usePermissions } from '@/composables/usePermissions';
import StatusBadge from '@/components/base/StatusBadge.vue';
import AreaChip from '@/components/domain/AreaChip.vue';

defineProps({
  dog: { type: Object, required: true },
  primaryPhoto: { type: Object, default: null },
});

const emit = defineEmits(['open-photo', 'delete-dog']);
const { t } = useI18n();
const { canDeleteRecord } = usePermissions();
</script>

<template>
  <section
    data-testid="dog-profile-hero"
    class="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8 lg:p-9 shadow-[var(--shadow-xs)] border-l-4"
    :style="{ borderLeftColor: dog.area?.color_hex || 'var(--color-border)' }"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
      <div class="flex items-center gap-5 min-w-0">
        <button
          v-if="primaryPhoto?.url"
          type="button"
          data-testid="hero-photo-btn"
          class="w-28 h-28 sm:w-32 sm:h-32 lg:w-36 lg:h-36 rounded-2xl overflow-hidden border border-[var(--color-border)] shrink-0 hover:opacity-90"
          :aria-label="dog.dog_code"
          @click="emit('open-photo', primaryPhoto)"
        >
          <img
            :src="primaryPhoto.url"
            :alt="dog.dog_code"
            class="w-full h-full object-cover"
          />
        </button>
        <div
          v-else
          class="w-28 h-28 sm:w-32 sm:h-32 lg:w-36 lg:h-36 rounded-2xl bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)] flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <PawPrint class="w-12 h-12" />
        </div>

        <div class="min-w-0 space-y-2.5">
          <div class="flex items-center gap-3 flex-wrap">
            <h2 class="m-0 font-mono text-3xl sm:text-4xl lg:text-[42px] leading-tight font-extrabold tracking-tight text-[var(--color-text-primary)]">
              {{ dog.dog_code }}
            </h2>
            <span
              v-if="dog.dog_name"
              data-testid="hero-dog-name"
              class="text-xl sm:text-2xl lg:text-3xl font-bold text-[var(--color-text-secondary)]"
            >
              · {{ dog.dog_name }}
            </span>
            <StatusBadge :status="dog.status" />
          </div>

          <div class="flex items-center gap-3 flex-wrap">
            <AreaChip
              v-if="dog.area"
              :name="dog.area.name"
              :color-hex="dog.area.color_hex"
              :ward="dog.area.ward || ''"
            />
            <span class="text-base lg:text-lg text-[var(--color-text-muted)]">
              {{ t(`dogs.sex.${dog.sex}`) }}<template v-if="dog.age_group"> · {{ t(`dogs.ageGroup.${dog.age_group}`) }}</template>
            </span>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-3 flex-wrap">
        <RouterLink
          :to="`/dogs/${dog.id}/edit`"
          class="inline-flex items-center gap-2 min-h-[52px] px-5 rounded-xl border border-[var(--color-border)] text-base font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)]"
        >
          <Edit class="w-5 h-5" aria-hidden="true" />
          <span>{{ t('dogProfile.editDog') }}</span>
        </RouterLink>

        <RouterLink
          :to="`/dogs/${dog.id}/tag`"
          class="inline-flex items-center gap-2 min-h-[52px] px-5 rounded-xl border border-[var(--color-border)] text-base font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)]"
        >
          <QrCode class="w-5 h-5" aria-hidden="true" />
          <span>{{ t('dogProfile.printTag') }}</span>
        </RouterLink>

        <button
          v-if="canDeleteRecord"
          type="button"
          data-testid="delete-dog-btn"
          class="inline-flex items-center gap-2 min-h-[52px] px-5 rounded-xl border border-[var(--color-border)] text-base font-semibold text-[var(--color-danger-text)] hover:bg-[var(--color-danger-bg)]"
          @click="emit('delete-dog')"
        >
          <Trash2 class="w-5 h-5" aria-hidden="true" />
          <span>{{ t('dogProfile.deleteDog') }}</span>
        </button>
      </div>
    </div>
  </section>
</template>
