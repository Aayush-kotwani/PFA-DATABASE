<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { ExternalLink, Stethoscope, Syringe } from 'lucide-vue-next';
import { usePermissions } from '@/composables/usePermissions';
import AppCard from '@/components/base/AppCard.vue';
import StatusBadge from '@/components/base/StatusBadge.vue';

const props = defineProps({
  dog: { type: Object, required: true },
  cases: { type: Array, default: () => [] },
  vaccinations: { type: Array, default: () => [] },
});

const emit = defineEmits(['open-tab']);
const { t } = useI18n();
const { canViewGuardianPhone } = usePermissions();

const latestCase = computed(() => props.cases[0] || null);
const latestVaccination = computed(() => props.vaccinations[0] || null);
</script>

<template>
  <div data-testid="dog-overview-tab" class="grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-5 items-start">
    <!-- Left Column: Next Action / Status, Medical Summary, Location Details -->
    <div class="space-y-5">
      <AppCard :title="t('dogs.statusLabel')">
        <div class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <StatusBadge :status="dog.status" />
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                class="inline-flex items-center gap-2 min-h-[48px] px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-sm lg:text-base font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]"
                @click="emit('open-tab', 'cases')"
              >
                <Stethoscope class="w-5 h-5" aria-hidden="true" />
                <span>{{ t('dogProfile.tabs.cases') }} ({{ cases.length }})</span>
              </button>
              <button
                type="button"
                class="inline-flex items-center gap-2 min-h-[48px] px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-sm lg:text-base font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]"
                @click="emit('open-tab', 'vaccinations')"
              >
                <Syringe class="w-5 h-5" aria-hidden="true" />
                <span>{{ t('dogProfile.tabs.vaccinations') }} ({{ vaccinations.length }})</span>
              </button>
            </div>
          </div>

          <dl class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-base m-0 pt-2 border-t border-[var(--color-border-subtle)]">
            <div>
              <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogProfile.tabs.cases') }}</dt>
              <dd class="m-0 font-medium text-[var(--color-text-primary)]">
                {{ latestCase ? `${latestCase.pickup_date} (${latestCase.surgery_outcome ? t(`dogProfile.outcomes.${latestCase.surgery_outcome}`) : t(`status.${dog.status}`)})` : t('dogProfile.noCases') }}
              </dd>
            </div>
            <div>
              <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogProfile.tabs.vaccinations') }}</dt>
              <dd class="m-0 font-medium text-[var(--color-text-primary)]">
                {{ latestVaccination ? `${latestVaccination.vaccine_name} (${latestVaccination.date_given})` : t('dogProfile.noVaccinations') }}
              </dd>
            </div>
          </dl>
        </div>
      </AppCard>

      <AppCard :title="t('dogProfile.medicalDetails')">
        <dl class="space-y-4 text-base lg:text-[17px] m-0">
          <div>
            <dt class="text-sm lg:text-base font-semibold text-[var(--color-text-muted)]">{{ t('addDog.medicalConditions') }}</dt>
            <dd class="m-0 mt-0.5 whitespace-pre-line text-[var(--color-text-primary)]">{{ dog.medical_conditions || t('addDog.none') }}</dd>
          </div>
          <div>
            <dt class="text-sm lg:text-base font-semibold text-[var(--color-text-muted)]">{{ t('addDog.medicalHistory') }}</dt>
            <dd class="m-0 mt-0.5 whitespace-pre-line text-[var(--color-text-primary)]">{{ dog.medical_history || t('addDog.none') }}</dd>
          </div>
        </dl>
      </AppCard>

      <AppCard :title="t('dogProfile.locationDetails')">
        <dl class="space-y-4 text-base lg:text-[17px] m-0">
          <div>
            <dt class="text-sm lg:text-base font-semibold text-[var(--color-text-muted)]">{{ t('addDog.captureAddress') }}</dt>
            <dd class="m-0 mt-0.5 font-medium text-[var(--color-text-primary)]">{{ dog.capture_address || t('addDog.none') }}</dd>
          </div>
          <div>
            <dt class="text-sm lg:text-base font-semibold text-[var(--color-text-muted)]">{{ t('addDog.landmark') }}</dt>
            <dd class="m-0 mt-0.5 font-medium text-[var(--color-text-primary)]">{{ dog.landmark || t('addDog.none') }}</dd>
          </div>
          <div>
            <dt class="text-sm lg:text-base font-semibold text-[var(--color-text-muted)]">{{ t('dogProfile.coordinates') }}</dt>
            <dd class="m-0 mt-0.5 font-mono text-sm lg:text-base text-[var(--color-text-primary)]">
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
              class="inline-flex items-center gap-2 min-h-[48px] text-sm lg:text-base font-semibold text-[var(--color-link)] hover:underline"
            >
              <span>{{ t('dogs.openMaps') }}</span>
              <ExternalLink class="w-5 h-5" aria-hidden="true" />
            </a>
          </div>
        </dl>
      </AppCard>
    </div>

    <!-- Right Column: Physical Details, Guardian -->
    <div class="space-y-5">
      <AppCard :title="t('dogProfile.physicalTraits')">
        <dl class="grid grid-cols-2 gap-4 text-base lg:text-[17px] m-0">
          <div>
            <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogs.sexLabel') }}</dt>
            <dd class="m-0 mt-0.5 font-medium text-[var(--color-text-primary)]">{{ t(`dogs.sex.${dog.sex}`) }}</dd>
          </div>
          <div>
            <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('addDog.ageGroup') }}</dt>
            <dd class="m-0 mt-0.5 font-medium text-[var(--color-text-primary)]">
              {{ dog.age_group ? t(`dogs.ageGroup.${dog.age_group}`) : t('addDog.none') }}
            </dd>
          </div>
          <div>
            <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('addDog.approxAge') }}</dt>
            <dd class="m-0 mt-0.5 font-medium text-[var(--color-text-primary)]">{{ dog.approx_age || t('addDog.none') }}</dd>
          </div>
          <div>
            <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('addDog.weightKg') }}</dt>
            <dd class="m-0 mt-0.5 font-medium text-[var(--color-text-primary)]">
              {{ dog.weight_kg !== null && dog.weight_kg !== undefined ? `${dog.weight_kg} kg` : t('addDog.none') }}
            </dd>
          </div>
          <div>
            <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('addDog.bodyCondition') }}</dt>
            <dd class="m-0 mt-0.5 font-medium text-[var(--color-text-primary)]">
              {{ dog.body_condition ? t(`addDog.bodyConditions.${dog.body_condition}`) : t('addDog.none') }}
            </dd>
          </div>
          <div>
            <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogs.colEarNotch') }}</dt>
            <dd class="m-0 mt-0.5 font-medium text-[var(--color-text-primary)]">
              {{ dog.ear_notch_done ? t('dogs.earNotchYes') : t('dogs.earNotchNo') }}
            </dd>
          </div>
          <div class="col-span-2">
            <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('addDog.coatDescription') }}</dt>
            <dd class="m-0 mt-0.5 font-medium text-[var(--color-text-primary)]">{{ dog.coat_description || t('addDog.none') }}</dd>
          </div>
          <div class="col-span-2">
            <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('addDog.temperament') }}</dt>
            <dd class="m-0 mt-0.5 font-medium text-[var(--color-text-primary)]">{{ dog.temperament || t('addDog.none') }}</dd>
          </div>
        </dl>
      </AppCard>

      <AppCard :title="t('dogProfile.guardianDetails')">
        <dl class="space-y-4 text-base lg:text-[17px] m-0">
          <div>
            <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('addDog.guardianName') }}</dt>
            <dd class="m-0 mt-0.5 font-medium text-[var(--color-text-primary)]">{{ dog.guardian_name || t('addDog.none') }}</dd>
          </div>
          <div v-if="canViewGuardianPhone" data-testid="overview-guardian-phone">
            <dt class="text-sm font-semibold text-[var(--color-text-muted)]">{{ t('dogs.colGuardianPhone') }}</dt>
            <dd class="m-0 mt-0.5 font-mono text-base font-medium text-[var(--color-text-primary)]">
              {{ dog.guardian_phone || t('addDog.none') }}
            </dd>
          </div>
        </dl>
      </AppCard>
    </div>
  </div>
</template>
