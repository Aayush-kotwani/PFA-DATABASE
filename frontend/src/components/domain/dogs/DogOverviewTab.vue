<script setup>
import { useI18n } from 'vue-i18n';
import { ExternalLink } from 'lucide-vue-next';
import { usePermissions } from '@/composables/usePermissions';
import AppCard from '@/components/base/AppCard.vue';

defineProps({
  dog: { type: Object, required: true },
});

const { t } = useI18n();
const { canViewGuardianPhone } = usePermissions();
</script>

<template>
  <div data-testid="dog-overview-tab" class="grid grid-cols-1 lg:grid-cols-2 gap-4">
    <AppCard :title="t('dogProfile.physicalTraits')">
      <dl class="grid grid-cols-2 gap-3 text-sm m-0">
        <div>
          <dt class="text-xs text-[var(--color-text-muted)]">{{ t('dogs.sexLabel') }}</dt>
          <dd class="m-0 font-medium">{{ t(`dogs.sex.${dog.sex}`) }}</dd>
        </div>
        <div>
          <dt class="text-xs text-[var(--color-text-muted)]">{{ t('addDog.ageGroup') }}</dt>
          <dd class="m-0 font-medium">
            {{ dog.age_group ? t(`dogs.ageGroup.${dog.age_group}`) : t('addDog.none') }}
          </dd>
        </div>
        <div>
          <dt class="text-xs text-[var(--color-text-muted)]">{{ t('addDog.approxAge') }}</dt>
          <dd class="m-0 font-medium">{{ dog.approx_age || t('addDog.none') }}</dd>
        </div>
        <div>
          <dt class="text-xs text-[var(--color-text-muted)]">{{ t('addDog.weightKg') }}</dt>
          <dd class="m-0 font-medium">
            {{ dog.weight_kg !== null && dog.weight_kg !== undefined ? `${dog.weight_kg} kg` : t('addDog.none') }}
          </dd>
        </div>
        <div>
          <dt class="text-xs text-[var(--color-text-muted)]">{{ t('addDog.bodyCondition') }}</dt>
          <dd class="m-0 font-medium">
            {{ dog.body_condition ? t(`addDog.bodyConditions.${dog.body_condition}`) : t('addDog.none') }}
          </dd>
        </div>
        <div>
          <dt class="text-xs text-[var(--color-text-muted)]">{{ t('dogs.colEarNotch') }}</dt>
          <dd class="m-0 font-medium">
            {{ dog.ear_notch_done ? t('dogs.earNotchYes') : t('dogs.earNotchNo') }}
          </dd>
        </div>
        <div class="col-span-2">
          <dt class="text-xs text-[var(--color-text-muted)]">{{ t('addDog.coatDescription') }}</dt>
          <dd class="m-0 font-medium">{{ dog.coat_description || t('addDog.none') }}</dd>
        </div>
        <div class="col-span-2">
          <dt class="text-xs text-[var(--color-text-muted)]">{{ t('addDog.temperament') }}</dt>
          <dd class="m-0 font-medium">{{ dog.temperament || t('addDog.none') }}</dd>
        </div>
      </dl>
    </AppCard>

    <AppCard :title="t('dogProfile.locationDetails')">
      <dl class="space-y-3 text-sm m-0">
        <div>
          <dt class="text-xs text-[var(--color-text-muted)]">{{ t('addDog.captureAddress') }}</dt>
          <dd class="m-0 font-medium">{{ dog.capture_address || t('addDog.none') }}</dd>
        </div>
        <div>
          <dt class="text-xs text-[var(--color-text-muted)]">{{ t('addDog.landmark') }}</dt>
          <dd class="m-0 font-medium">{{ dog.landmark || t('addDog.none') }}</dd>
        </div>
        <div>
          <dt class="text-xs text-[var(--color-text-muted)]">{{ t('dogProfile.coordinates') }}</dt>
          <dd class="m-0 font-mono text-xs">
            {{
              dog.latitude !== null && dog.longitude !== null
                ? `${dog.latitude}, ${dog.longitude}`
                : t('addDog.none')
            }}
          </dd>
        </div>
        <div v-if="dog.maps_url">
          <a
            :href="dog.maps_url"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 min-h-[44px] text-xs font-semibold text-[var(--color-link)] hover:underline"
          >
            <span>{{ t('dogs.openMaps') }}</span>
            <ExternalLink class="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </dl>
    </AppCard>

    <AppCard :title="t('dogProfile.guardianDetails')">
      <dl class="space-y-3 text-sm m-0">
        <div>
          <dt class="text-xs text-[var(--color-text-muted)]">{{ t('addDog.guardianName') }}</dt>
          <dd class="m-0 font-medium">{{ dog.guardian_name || t('addDog.none') }}</dd>
        </div>
        <div v-if="canViewGuardianPhone" data-testid="overview-guardian-phone">
          <dt class="text-xs text-[var(--color-text-muted)]">{{ t('dogs.colGuardianPhone') }}</dt>
          <dd class="m-0 font-mono text-sm font-medium">
            {{ dog.guardian_phone || t('addDog.none') }}
          </dd>
        </div>
      </dl>
    </AppCard>

    <AppCard :title="t('dogProfile.medicalDetails')">
      <dl class="space-y-3 text-sm m-0">
        <div>
          <dt class="text-xs text-[var(--color-text-muted)]">{{ t('addDog.medicalConditions') }}</dt>
          <dd class="m-0 whitespace-pre-line">{{ dog.medical_conditions || t('addDog.none') }}</dd>
        </div>
        <div>
          <dt class="text-xs text-[var(--color-text-muted)]">{{ t('addDog.medicalHistory') }}</dt>
          <dd class="m-0 whitespace-pre-line">{{ dog.medical_history || t('addDog.none') }}</dd>
        </div>
      </dl>
    </AppCard>
  </div>
</template>
