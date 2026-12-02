<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[200] flex items-center justify-center bg-[#0F2922]/50 p-4"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      @click.self="emit('cancel')"
      @keydown="onKeydown"
    >
      <div
        ref="dialogRef"
        tabindex="-1"
        class="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-lg)] outline-none"
      >
        <div class="mb-3 flex items-center justify-between gap-2">
          <h3 :id="titleId" class="m-0 text-[17px] font-semibold text-[var(--color-ink-dark)]">
            {{ title }}
          </h3>
          <button
            type="button"
            class="grid min-h-[44px] min-w-[44px] md:min-h-[36px] md:min-w-[36px] place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] cursor-pointer"
            :aria-label="$t('common.close')"
            @click="emit('cancel')"
          >
            <X class="w-4 h-4" :stroke-width="1.75" aria-hidden="true" />
          </button>
        </div>

        <p class="m-0 text-sm text-[var(--color-text-secondary)]">
          {{ message }}
        </p>

        <div v-if="requireText" class="mt-4">
          <label
            :for="inputId"
            class="mb-1.5 block text-[13px] font-medium text-[var(--color-text-secondary)]"
          >
            Type <strong class="tabular-nums">{{ requireText }}</strong> to confirm
          </label>
          <input
            :id="inputId"
            v-model="typedValue"
            type="text"
            class="min-h-[44px] w-full rounded-lg border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-ink-dark)]"
            :placeholder="requireText"
          />
        </div>

        <div class="mt-5 flex justify-end gap-2.5">
          <AppButton variant="secondary" @click="emit('cancel')">
            {{ cancelLabel || $t('common.cancel') }}
          </AppButton>
          <AppButton
            :variant="danger ? 'danger' : 'primary'"
            :disabled="!canConfirm"
            :loading="loading"
            @click="emit('confirm')"
          >
            {{ confirmLabel || $t('common.confirm') }}
          </AppButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { X } from 'lucide-vue-next';
import AppButton from './AppButton.vue';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, required: true },
  message: { type: String, required: true },
  confirmLabel: { type: String, default: '' },
  cancelLabel: { type: String, default: '' },
  danger: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  requireText: { type: String, default: '' },
});

const emit = defineEmits(['confirm', 'cancel']);

const dialogRef = ref(null);
const typedValue = ref('');
let previousFocus = null;
const uid = Math.random().toString(36).slice(2, 8);
const titleId = `confirm-title-${uid}`;
const inputId = `confirm-input-${uid}`;

function onDocumentKeydown(e) {
  if (props.open && e.key === 'Escape') {
    e.preventDefault();
    emit('cancel');
  }
}

function onKeydown(e) {
  if (e.key === 'Escape') {
    e.preventDefault();
    emit('cancel');
    return;
  }
  if (e.key !== 'Tab' || !dialogRef.value) return;

  const focusables = Array.from(dialogRef.value.querySelectorAll(FOCUSABLE_SELECTOR));
  if (focusables.length === 0) {
    e.preventDefault();
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];

  if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.value)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      previousFocus = document.activeElement;
      document.addEventListener('keydown', onDocumentKeydown);
      await nextTick();
      dialogRef.value?.focus();
    } else {
      document.removeEventListener('keydown', onDocumentKeydown);
      typedValue.value = '';
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
      previousFocus = null;
    }
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onDocumentKeydown);
});

const canConfirm = computed(() =>
  props.requireText ? typedValue.value.trim() === props.requireText : true
);
</script>
