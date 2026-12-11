<script setup>
import { useI18n } from 'vue-i18n';
import { PawPrint, ExternalLink, Phone } from 'lucide-vue-next';
import { usePermissions } from '@/composables/usePermissions';
import StatusBadge from '@/components/base/StatusBadge.vue';
import AreaChip from '@/components/domain/AreaChip.vue';

defineProps({
  dog: {
    type: Object,
    required: true,
  },
});

const { t } = useI18n();
const { canViewGuardianPhone } = usePermissions();
</script>

<template>
  <article
    data-testid="dog-mobile-card"
    class="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-xs)] border-l-4 space-y-3"
    :style="{ borderLeftColor: dog.area?.color_hex || 'var(--color-border)' }"
  >
    <div class="flex items-start justify-between gap-2">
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
        <span v-if="dog.dog_name" class="font-sans font-medium text-[var(--color-text-secondary)]">
          ({{ dog.dog_name }})
        </span>
      </RouterLink>

      <StatusBadge :status="dog.status" />
    </div>

    <div class="flex items-center gap-2 flex-wrap">
      <AreaChip
        v-if="dog.area"
        :name="dog.area.name"
        :color-hex="dog.area.color_hex"
      />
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
    </div>

    <div class="text-xs text-[var(--color-text-secondary)] space-y-1">
      <p class="m-0">
        {{ t(`dogs.sex.${dog.sex}`) }}<template v-if="dog.age_group"> · {{ t(`dogs.ageGroup.${dog.age_group}`) }}</template>
      </p>
      <p v-if="dog.landmark" class="m-0 text-[var(--color-text-muted)] truncate">
        {{ dog.landmark }}
      </p>
      <p
        v-if="canViewGuardianPhone && dog.guardian_phone"
        data-testid="card-guardian-phone"
        class="m-0 inline-flex items-center gap-1.5 font-mono text-[var(--color-text-secondary)]"
      >
        <Phone class="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{{ dog.guardian_phone }}</span>
      </p>
    </div>

    <div class="flex items-center justify-between gap-2 pt-1 border-t border-[var(--color-border-subtle)]">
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
      <span v-else />

      <RouterLink
        :to="`/dogs/${dog.id}`"
        class="inline-flex items-center justify-center min-h-[44px] px-3.5 rounded-lg border border-[var(--color-border)] text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"
      >
        {{ t('dogs.viewDog') }}
      </RouterLink>
    </div>
  </article>
</template>
