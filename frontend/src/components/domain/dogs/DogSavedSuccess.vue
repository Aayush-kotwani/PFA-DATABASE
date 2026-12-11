<script setup>
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { CircleCheck, QrCode, Plus, Eye } from 'lucide-vue-next';

const props = defineProps({
  dog: { type: Object, required: true },
  photoUrl: { type: String, default: '' },
});

const emit = defineEmits(['reset']);
const { t } = useI18n();
const photoBroken = ref(false);

watch(
  () => props.photoUrl,
  () => {
    photoBroken.value = false;
  },
);
</script>

<template>
  <div data-testid="dog-saved-success" class="space-y-6 lg:space-y-8">
    <!-- Top Hero Banner Card -->
    <section class="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 sm:p-10 lg:p-14 text-center space-y-4 lg:space-y-6 shadow-[var(--shadow-sm)]">
      <div
        class="mx-auto w-16 h-16 lg:w-28 lg:h-28 rounded-full bg-[var(--color-success-bg)] text-[var(--color-success-text)] flex items-center justify-center"
      >
        <CircleCheck class="w-9 h-9 lg:w-16 lg:h-16" aria-hidden="true" />
      </div>

      <div class="space-y-1.5 lg:space-y-3 max-w-2xl mx-auto">
        <h3 class="m-0 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
          {{ t('addDog.savedSuccessTitle') }}
        </h3>
        <p class="m-0 text-sm sm:text-base lg:text-xl text-[var(--color-text-muted)]">
          {{ t('addDog.savedSuccessSubtitle') }}
        </p>
      </div>
    </section>

    <!-- Two-Column Grid Below -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      <!-- Left Column: Assigned Dog Code & Uploaded Photo -->
      <section class="lg:col-span-7 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8 lg:p-12 shadow-[var(--shadow-sm)]">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-6 lg:gap-8">
          <div class="min-w-0 space-y-2 lg:space-y-3">
            <p class="m-0 text-xs lg:text-lg font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
              {{ t('addDog.savedCodeLabel') }}
            </p>
            <p
              data-testid="saved-dog-code"
              class="m-0 font-mono text-3xl sm:text-4xl lg:text-6xl font-extrabold tabular-nums tracking-tight text-[var(--color-text-primary)] break-all"
            >
              {{ dog.dog_code }}
            </p>
            <p
              v-if="dog.dog_name"
              data-testid="saved-dog-name"
              class="m-0 text-base lg:text-2xl font-semibold text-[var(--color-text-secondary)]"
            >
              {{ dog.dog_name }}
            </p>
            <p class="m-0 text-sm lg:text-lg text-[var(--color-text-muted)] pt-1">
              {{ t('addDog.savedCodeHelper') }}
            </p>
          </div>

          <div class="w-28 h-28 sm:w-36 sm:h-36 lg:w-64 lg:h-64 rounded-xl lg:rounded-2xl border border-[var(--color-border)] shrink-0 overflow-hidden self-start sm:self-center">
            <img
              v-if="photoUrl && !photoBroken"
              data-testid="saved-dog-photo"
              :src="photoUrl"
              :alt="t('addDog.savedPhotoAlt', { code: dog.dog_code })"
              class="w-full h-full object-cover"
              @error="photoBroken = true"
            />
            <div
              v-else
              data-testid="saved-dog-photo-fallback"
              class="w-full h-full bg-[var(--color-surface-subtle)] border-2 border-dashed border-[var(--color-border-control)] flex flex-col items-center justify-center p-3 text-center"
            >
              <svg viewBox="0 0 120 90" class="w-16 h-12 lg:w-28 lg:h-20 text-[var(--color-text-muted)] opacity-60" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M24 72V50c0-10 7-18 16-20l8-14 10 8h14l8-10 8 14c7 4 10 12 10 22v22" />
                <path d="M40 72v-14M80 72v-14M24 54c-6-2-10-8-8-14" />
                <circle cx="52" cy="40" r="2" fill="currentColor" />
                <circle cx="70" cy="40" r="2" fill="currentColor" />
                <path d="M58 48l3 3 3-3" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      <!-- Right Column: Next Steps Card -->
      <aside class="lg:col-span-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8 lg:p-10 shadow-[var(--shadow-sm)] space-y-3 lg:space-y-4">
        <h4 class="m-0 text-lg lg:text-3xl font-bold text-[var(--color-text-primary)]">
          {{ t('addDog.nextStepsTitle') }}
        </h4>

        <RouterLink
          :to="`/dogs/${dog.id}`"
          class="w-full inline-flex items-center justify-center gap-2 lg:gap-3 min-h-[48px] lg:min-h-[72px] px-4 rounded-xl bg-[var(--color-primary)] text-white text-base lg:text-2xl font-semibold hover:bg-[var(--color-primary-hover)]"
        >
          <Eye class="w-5 h-5 lg:w-7 lg:h-7" aria-hidden="true" />
          <span>{{ t('addDog.viewProfile') }}</span>
        </RouterLink>

        <RouterLink
          :to="`/dogs/${dog.id}/tag`"
          class="w-full inline-flex items-center justify-center gap-2 lg:gap-3 min-h-[48px] lg:min-h-[72px] px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-base lg:text-2xl font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)]"
        >
          <QrCode class="w-5 h-5 lg:w-7 lg:h-7" aria-hidden="true" />
          <span>{{ t('addDog.printTag') }}</span>
        </RouterLink>

        <button
          type="button"
          data-testid="add-another-dog-btn"
          class="w-full inline-flex items-center justify-center gap-2 min-h-[44px] lg:min-h-[56px] px-4 rounded-xl text-sm lg:text-xl font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]"
          @click="emit('reset')"
        >
          <Plus class="w-4 h-4 lg:w-6 lg:h-6" aria-hidden="true" />
          <span>{{ t('addDog.addAnother') }}</span>
        </button>
      </aside>
    </div>
  </div>
</template>
