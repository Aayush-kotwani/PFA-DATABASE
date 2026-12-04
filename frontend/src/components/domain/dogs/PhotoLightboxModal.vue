<script setup>
import { watch, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { X } from 'lucide-vue-next';

const props = defineProps({
  photo: { type: Object, default: null },
});

const emit = defineEmits(['close']);
const { t } = useI18n();

function onKeydown(event) {
  if (props.photo && event.key === 'Escape') {
    event.preventDefault();
    emit('close');
  }
}

watch(
  () => props.photo,
  (val) => {
    if (val) {
      document.addEventListener('keydown', onKeydown);
    } else {
      document.removeEventListener('keydown', onKeydown);
    }
  },
);

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="photo"
      data-testid="photo-lightbox"
      role="dialog"
      aria-modal="true"
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div class="fixed inset-0 bg-black/75" aria-hidden="true" @click="emit('close')" />
      <div class="relative z-10 max-w-3xl w-full rounded-2xl bg-[var(--color-surface)] p-3 shadow-2xl space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-[var(--color-text-muted)] uppercase">
            {{ t(`dogProfile.photoTypes.${photo.photo_type}`) }}
          </span>
          <button
            type="button"
            class="inline-flex items-center justify-center w-11 h-11 rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]"
            :aria-label="t('common.close')"
            @click="emit('close')"
          >
            <X class="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <img
          :src="photo.url"
          :alt="photo.photo_type"
          class="w-full max-h-[75vh] object-contain rounded-xl bg-black/10"
        />
      </div>
    </div>
  </Teleport>
</template>
