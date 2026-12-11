<script setup>
import { reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { Plus, Star, Trash2 } from 'lucide-vue-next';
import { usePermissions } from '@/composables/usePermissions';
import AppButton from '@/components/base/AppButton.vue';
import EmptyState from '@/components/base/EmptyState.vue';

const MAX_PHOTOS_PER_DOG = 15;

defineProps({
  photos: { type: Array, default: () => [] },
  busyId: { type: [Number, String, null], default: null },
});

const emit = defineEmits(['add', 'open', 'set-primary', 'delete', 'refresh-urls']);
const { t } = useI18n();
const { canDeleteRecord } = usePermissions();

const retriedPhotoIds = reactive(new Set());

function onImageError(photoId) {
  if (retriedPhotoIds.has(photoId)) return;
  retriedPhotoIds.add(photoId);
  emit('refresh-urls');
}
</script>

<template>
  <div data-testid="dog-photos-tab" class="space-y-4">
    <div class="flex items-center justify-between gap-3 flex-wrap">
      <span data-testid="photo-count-badge" class="text-sm font-semibold text-[var(--color-text-muted)]">
        {{ photos.length }} / {{ MAX_PHOTOS_PER_DOG }}
      </span>

      <AppButton
        data-testid="add-photo-btn"
        variant="primary"
        class="min-h-[48px] px-4 text-sm lg:text-base"
        :disabled="photos.length >= MAX_PHOTOS_PER_DOG"
        @click="emit('add')"
      >
        <Plus class="w-5 h-5" aria-hidden="true" />
        <span>{{ t('dogProfile.addPhoto') }}</span>
      </AppButton>
    </div>

    <EmptyState
      v-if="photos.length === 0"
      :title="t('dogProfile.noPhotos')"
      :description="t('dogProfile.noPhotosDesc')"
    />

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <article
        v-for="photo in photos"
        :key="photo.id"
        class="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden shadow-[var(--shadow-xs)] flex flex-col"
      >
        <button
          type="button"
          class="aspect-[4/3] w-full bg-[var(--color-surface-subtle)] overflow-hidden"
          :aria-label="t(`dogProfile.photoTypes.${photo.photo_type}`)"
          @click="emit('open', photo)"
        >
          <img
            :src="photo.url"
            :alt="photo.photo_type"
            class="w-full h-full object-cover"
            @error="onImageError(photo.id)"
          />
        </button>

        <div class="p-3 space-y-2 flex-1 flex flex-col justify-between">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-semibold text-[var(--color-text-secondary)]">
              {{ t(`dogProfile.photoTypes.${photo.photo_type}`) }}
            </span>
            <span
              v-if="photo.is_primary"
              class="inline-flex items-center gap-1 rounded-full bg-[var(--color-success-bg)] text-[var(--color-success-text)] px-2 py-0.5 text-[11px] font-semibold"
            >
              <Star class="w-3 h-3" aria-hidden="true" />
              <span>{{ t('dogProfile.primaryBadge') }}</span>
            </span>
          </div>

          <div class="flex items-center justify-between gap-2 pt-1 border-t border-[var(--color-border-subtle)]">
            <button
              v-if="!photo.is_primary"
              type="button"
              data-testid="set-primary-photo-btn"
              :disabled="busyId === photo.id"
              class="min-h-[44px] px-2.5 rounded-lg text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-50"
              @click="emit('set-primary', photo)"
            >
              {{ t('dogProfile.setPrimary') }}
            </button>
            <span v-else />

            <button
              v-if="canDeleteRecord"
              type="button"
              data-testid="delete-photo-btn"
              :disabled="busyId === photo.id"
              class="inline-flex items-center gap-1 min-h-[44px] px-2.5 rounded-lg text-xs font-semibold text-[var(--color-danger-text)] hover:bg-[var(--color-danger-bg)] disabled:opacity-50"
              @click="emit('delete', photo)"
            >
              <Trash2 class="w-3.5 h-3.5" aria-hidden="true" />
              <span>{{ t('dogProfile.deleteAction') }}</span>
            </button>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>
