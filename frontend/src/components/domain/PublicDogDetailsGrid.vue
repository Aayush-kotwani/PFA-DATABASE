<script setup>
import { useI18n } from 'vue-i18n';
import {
  ShieldCheck,
  Clock,
  Syringe,
  MapPin,
  Phone,
  ExternalLink,
  Stethoscope,
  Scissors,
  UserCheck,
} from 'lucide-vue-next';

defineProps({
  dog: { type: Object, required: true },
});

const { t } = useI18n();
</script>

<template>
  <div class="space-y-4">
    <!-- Guardian & Emergency Contact (Prominent for Lost Dog Recovery) -->
    <section class="rounded-xl border-2 border-[var(--color-primary)] bg-[var(--color-primary-tint)] p-4 space-y-2">
      <h2 class="m-0 text-xs font-extrabold uppercase tracking-wider text-[var(--color-primary-on-tint)] flex items-center gap-1.5">
        <UserCheck class="w-4 h-4" aria-hidden="true" />
        <span>{{ t('dogProfile.guardianDetails') }}</span>
      </h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div>
          <p class="m-0 text-xs font-semibold text-[var(--color-text-muted)]">{{ t('addDog.guardianName') }}</p>
          <p data-testid="public-guardian-name" class="m-0 text-base font-extrabold text-[var(--color-ink-dark)]">
            {{ dog.guardian_name || t('addDog.none') }}
          </p>
        </div>
        <div>
          <p class="m-0 text-xs font-semibold text-[var(--color-text-muted)]">{{ t('dogs.colGuardianPhone') }}</p>
          <p data-testid="public-guardian-phone" class="m-0 text-base font-extrabold tabular-nums text-[var(--color-ink-dark)] flex items-center gap-1.5">
            <Phone class="w-4 h-4 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
            <span>{{ dog.guardian_phone || t('addDog.none') }}</span>
          </p>
        </div>
      </div>
    </section>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <!-- Physical Traits -->
      <section class="rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4 space-y-2.5">
        <h2 class="m-0 text-xs font-extrabold uppercase tracking-wider text-[var(--color-text-muted)]">
          {{ t('dogProfile.physicalTraits') }}
        </h2>
        <dl class="grid grid-cols-2 gap-2.5 text-sm m-0">
          <div>
            <dt class="text-xs font-semibold text-[var(--color-text-muted)]">{{ t('dogs.sexLabel') }}</dt>
            <dd class="m-0 font-extrabold text-[var(--color-text-primary)]">{{ t(`dogs.sex.${dog.sex}`) }}</dd>
          </div>
          <div>
            <dt class="text-xs font-semibold text-[var(--color-text-muted)]">{{ t('addDog.ageGroup') }}</dt>
            <dd class="m-0 font-extrabold text-[var(--color-text-primary)]">
              {{ dog.age_group ? t(`dogs.ageGroup.${dog.age_group}`) : t('addDog.none') }}
            </dd>
          </div>
          <div>
            <dt class="text-xs font-semibold text-[var(--color-text-muted)]">{{ t('addDog.approxAge') }}</dt>
            <dd class="m-0 font-bold text-[var(--color-text-primary)]">{{ dog.approx_age || t('addDog.none') }}</dd>
          </div>
          <div>
            <dt class="text-xs font-semibold text-[var(--color-text-muted)]">{{ t('addDog.weightKg') }}</dt>
            <dd class="m-0 font-bold text-[var(--color-text-primary)]">
              {{ dog.weight_kg !== null && dog.weight_kg !== undefined ? `${dog.weight_kg} kg` : t('addDog.none') }}
            </dd>
          </div>
          <div>
            <dt class="text-xs font-semibold text-[var(--color-text-muted)]">{{ t('addDog.bodyCondition') }}</dt>
            <dd class="m-0 font-bold text-[var(--color-text-primary)]">
              {{ dog.body_condition ? t(`addDog.bodyConditions.${dog.body_condition}`) : t('addDog.none') }}
            </dd>
          </div>
          <div>
            <dt class="text-xs font-semibold text-[var(--color-text-muted)]">{{ t('dogs.colEarNotch') }}</dt>
            <dd class="m-0 font-bold text-[var(--color-text-primary)]">
              {{ dog.ear_notch_done ? t('dogs.earNotchYes') : t('dogs.earNotchNo') }}
            </dd>
          </div>
          <div class="col-span-2">
            <dt class="text-xs font-semibold text-[var(--color-text-muted)]">{{ t('addDog.coatDescription') }}</dt>
            <dd class="m-0 font-bold text-[var(--color-text-primary)]">{{ dog.coat_description || t('addDog.none') }}</dd>
          </div>
          <div class="col-span-2">
            <dt class="text-xs font-semibold text-[var(--color-text-muted)]">{{ t('addDog.temperament') }}</dt>
            <dd class="m-0 font-bold text-[var(--color-text-primary)]">{{ dog.temperament || t('addDog.none') }}</dd>
          </div>
        </dl>
      </section>

      <!-- Location -->
      <section class="rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4 space-y-2.5">
        <h2 class="m-0 text-xs font-extrabold uppercase tracking-wider text-[var(--color-text-muted)] flex items-center gap-1.5">
          <MapPin class="w-3.5 h-3.5" aria-hidden="true" />
          <span>{{ t('dogProfile.locationDetails') }}</span>
        </h2>
        <dl class="space-y-2 text-sm m-0">
          <div>
            <dt class="text-xs font-semibold text-[var(--color-text-muted)]">{{ t('addDog.captureAddress') }}</dt>
            <dd class="m-0 font-extrabold text-[var(--color-text-primary)]">{{ dog.capture_address || t('addDog.none') }}</dd>
          </div>
          <div>
            <dt class="text-xs font-semibold text-[var(--color-text-muted)]">{{ t('addDog.landmark') }}</dt>
            <dd class="m-0 font-bold text-[var(--color-text-primary)]">{{ dog.landmark || t('addDog.none') }}</dd>
          </div>
          <div>
            <dt class="text-xs font-semibold text-[var(--color-text-muted)]">{{ t('dogProfile.coordinates') }}</dt>
            <dd class="m-0 text-xs font-bold tabular-nums text-[var(--color-text-primary)]">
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
              class="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-link)] underline"
            >
              <span>{{ t('dogs.openMaps') }}</span>
              <ExternalLink class="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </dl>
      </section>

      <!-- Sterilization & Cases -->
      <section class="rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4 space-y-2.5">
        <h2 class="m-0 text-xs font-extrabold uppercase tracking-wider text-[var(--color-text-muted)] flex items-center gap-1.5">
          <Scissors class="w-3.5 h-3.5" aria-hidden="true" />
          <span>{{ t('publicDog.sterilizationLabel') }}</span>
        </h2>
        <div
          data-testid="public-sterilization-badge"
          class="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-extrabold"
          :class="
            dog.sterilized
              ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
              : 'bg-[var(--color-warning-bg)] text-[var(--color-warning-text)]'
          "
        >
          <component :is="dog.sterilized ? ShieldCheck : Clock" class="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{{ dog.sterilized ? t('publicDog.sterilizedYes') : t('publicDog.sterilizedNo') }}</span>
        </div>

        <ul v-if="dog.cases?.length" class="m-0 p-0 list-none space-y-1.5 text-xs text-[var(--color-text-secondary)]">
          <li v-for="(c, idx) in dog.cases.slice(0, 3)" :key="idx" class="font-medium">
            <span class="font-bold">{{ c.pickup_date }}</span>
            <span v-if="c.surgery_date"> · {{ t('dogProfile.surgeryDate') }}: {{ c.surgery_date }}</span>
            <span v-if="c.drop_date"> · {{ t('dogProfile.dropDate') }}: {{ c.drop_date }}</span>
          </li>
        </ul>
      </section>

      <!-- Vaccinations -->
      <section class="rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4 space-y-2.5">
        <h2 class="m-0 text-xs font-extrabold uppercase tracking-wider text-[var(--color-text-muted)] flex items-center gap-1.5">
          <Syringe class="w-3.5 h-3.5" aria-hidden="true" />
          <span>{{ t('dogProfile.tabs.vaccinations') }}</span>
        </h2>
        <ul v-if="dog.vaccinations?.length" class="m-0 p-0 list-none space-y-1.5 text-sm">
          <li v-for="(v, idx) in dog.vaccinations.slice(0, 4)" :key="idx">
            <span class="font-extrabold text-[var(--color-text-primary)]">{{ v.vaccine_name }}</span>
            <span class="text-xs font-semibold text-[var(--color-text-muted)]">
              — {{ v.date_given }}<template v-if="v.next_due_date">{{ t('publicDog.nextDue', { date: v.next_due_date }) }}</template>
            </span>
          </li>
        </ul>
        <p v-else class="m-0 text-sm font-semibold text-[var(--color-text-muted)]">
          {{ t('publicDog.noVaccination') }}
        </p>
      </section>

      <!-- Medical Notes -->
      <section class="sm:col-span-2 rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4 space-y-2">
        <h2 class="m-0 text-xs font-extrabold uppercase tracking-wider text-[var(--color-text-muted)] flex items-center gap-1.5">
          <Stethoscope class="w-3.5 h-3.5" aria-hidden="true" />
          <span>{{ t('dogProfile.medicalDetails') }}</span>
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <p class="m-0 text-xs font-semibold text-[var(--color-text-muted)]">{{ t('addDog.medicalConditions') }}</p>
            <p class="m-0 font-bold text-[var(--color-text-primary)] whitespace-pre-line">
              {{ dog.medical_conditions || t('addDog.none') }}
            </p>
          </div>
          <div>
            <p class="m-0 text-xs font-semibold text-[var(--color-text-muted)]">{{ t('addDog.medicalHistory') }}</p>
            <p class="m-0 font-bold text-[var(--color-text-primary)] whitespace-pre-line">
              {{ dog.medical_history || t('addDog.none') }}
            </p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
