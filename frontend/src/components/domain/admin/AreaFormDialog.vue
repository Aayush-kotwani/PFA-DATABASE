<script setup>
import { computed, nextTick, onUnmounted, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { X } from 'lucide-vue-next';
import { HEX_COLOR_REGEX, validateAreaForm } from '@/forms/areaSchema';
import { suggestColorName, suggestShortCode } from '@/utils/areaHelpers';
import AppButton from '@/components/base/AppButton.vue';
import AreaChip from '@/components/domain/AreaChip.vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  area: { type: Object, default: null },
  existingShortCodes: { type: Array, default: () => [] },
  saving: { type: Boolean, default: false },
  serverError: { type: String, default: '' },
});

const emit = defineEmits(['close', 'submit']);
const { t } = useI18n();

const dialogRef = ref(null);
const errors = ref({});
const shortCodeManual = ref(false);
const colorNameManual = ref(false);
let prevFocused = null;

const emptyForm = () => ({
  name: '',
  short_code: '',
  ward_no: '',
  color_name: suggestColorName('#0D9488'),
  color_hex: '#0D9488',
  landmark: '',
  animal_lover_name: '',
  animal_lover_phone: '',
  is_active: true,
});

const form = reactive(emptyForm());
const isEdit = computed(() => Boolean(props.area));
const isShortCodeLocked = computed(() => Boolean(props.area && props.area.last_dog_number > 0));
const previewHex = computed(() => (HEX_COLOR_REGEX.test(form.color_hex) ? form.color_hex.toUpperCase() : '#0D9488'));

function onNameInput() {
  if (!isShortCodeLocked.value && !shortCodeManual.value) {
    form.short_code = suggestShortCode(
      form.name,
      props.existingShortCodes,
      props.area?.short_code || '',
    );
  }
}

function onShortCodeInput() {
  shortCodeManual.value = form.short_code.trim().length > 0;
}

function onColorNameInput() {
  colorNameManual.value = form.color_name.trim().length > 0;
}

function syncColorNameFromHex(hex) {
  if (!colorNameManual.value && HEX_COLOR_REGEX.test(hex)) {
    form.color_name = suggestColorName(hex);
  }
}

function onPickerInput(event) {
  form.color_hex = String(event.target.value || '').toUpperCase();
  syncColorNameFromHex(form.color_hex);
}

function onHexInput(event) {
  form.color_hex = String(event.target.value || '').toUpperCase();
  syncColorNameFromHex(form.color_hex);
}

function onKeydown(event) {
  if (!props.open) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    emit('close');
    return;
  }
  if (event.key === 'Tab' && dialogRef.value) {
    const els = Array.from(dialogRef.value.querySelectorAll('button:not([disabled]), input:not([disabled])'));
    if (!els.length) return;
    if (event.shiftKey && document.activeElement === els[0]) {
      event.preventDefault();
      els[els.length - 1].focus();
    } else if (!event.shiftKey && document.activeElement === els[els.length - 1]) {
      event.preventDefault();
      els[0].focus();
    }
  }
}

watch(
  () => [props.open, props.area],
  async ([isOpen, area]) => {
    if (isOpen) {
      prevFocused = document.activeElement;
      shortCodeManual.value = false;
      colorNameManual.value = false;
      Object.assign(
        form,
        area
          ? {
              name: area.name || '',
              short_code: area.short_code || '',
              ward_no: area.ward_no || '',
              color_name: area.color_name || '',
              color_hex: String(area.color_hex || '#0D9488').toUpperCase(),
              landmark: area.landmark || '',
              animal_lover_name: area.animal_lover_name || '',
              animal_lover_phone: area.animal_lover_phone || '',
              is_active: Boolean(area.is_active),
            }
          : emptyForm(),
      );
      errors.value = {};
      document.addEventListener('keydown', onKeydown);
      await nextTick();
      dialogRef.value?.querySelector('input:not([disabled])')?.focus();
    } else {
      document.removeEventListener('keydown', onKeydown);
      prevFocused?.focus?.();
    }
  },
);

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown);
});

function handleSubmit() {
  const result = validateAreaForm({ ...form });
  if (!result.valid) {
    errors.value = result.errors;
    return;
  }
  errors.value = {};
  const payload = { ...result.data };
  if (!isEdit.value) delete payload.is_active;
  if (isShortCodeLocked.value) delete payload.short_code;
  emit('submit', payload);
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="area-form-dialog-title"
      @click.self="emit('close')"
    >
      <div
        ref="dialogRef"
        data-testid="area-form-dialog"
        class="w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-lg)] space-y-4 my-auto"
      >
        <div class="flex items-center justify-between gap-2">
          <h2 id="area-form-dialog-title" class="m-0 text-lg font-semibold text-[var(--color-text-primary)]">
            {{ isEdit ? t('adminAreas.editArea') : t('adminAreas.addArea') }}
          </h2>
          <button type="button" class="grid min-h-[44px] min-w-[44px] place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]" :aria-label="t('common.close')" @click="emit('close')">
            <X class="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p v-if="serverError" data-testid="area-form-error" role="alert" class="m-0 rounded-lg bg-[var(--color-danger-bg)] px-3 py-2 text-xs font-medium text-[var(--color-danger-text)]">
          {{ serverError }}
        </p>

        <form class="space-y-3" novalidate @submit.prevent="handleSubmit">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="sm:col-span-2">
              <label for="area-name-input" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">{{ t('adminAreas.nameLabel') }}</label>
              <input id="area-name-input" v-model="form.name" data-testid="area-name-input" type="text" class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]" @input="onNameInput" />
              <p v-if="errors.name" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">{{ errors.name }}</p>
            </div>
            <div>
              <label for="area-short-code-input" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">{{ t('adminAreas.shortCodeLabel') }}</label>
              <input id="area-short-code-input" v-model="form.short_code" data-testid="area-short-code-input" type="text" :disabled="isShortCodeLocked" class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm font-mono uppercase text-[var(--color-text-primary)] disabled:opacity-60 disabled:cursor-not-allowed" @input="onShortCodeInput" />
              <p v-if="errors.short_code" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">{{ errors.short_code }}</p>
            </div>
            <div>
              <label for="area-ward-input" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">{{ t('adminAreas.wardNoLabel') }}</label>
              <input id="area-ward-input" v-model="form.ward_no" data-testid="area-ward-input" type="text" class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]" />
              <p v-if="errors.ward_no" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">{{ errors.ward_no }}</p>
            </div>
          </div>

          <p v-if="isShortCodeLocked" data-testid="short-code-locked-note" class="m-0 rounded-lg bg-[var(--color-warning-bg)] px-3 py-2 text-xs font-medium text-[var(--color-warning-text)]">
            {{ t('adminAreas.shortCodeLockedNote', { count: area.last_dog_number }) }}
          </p>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
            <div>
              <label for="area-color-name-input" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">{{ t('adminAreas.colorNameLabel') }}</label>
              <input id="area-color-name-input" v-model="form.color_name" data-testid="area-color-name-input" type="text" class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]" @input="onColorNameInput" />
              <p v-if="errors.color_name" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">{{ errors.color_name }}</p>
            </div>
            <div>
              <label for="area-color-picker" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">{{ t('adminAreas.colorPickerLabel') }}</label>
              <input id="area-color-picker" data-testid="area-color-picker" type="color" :value="previewHex" class="w-full min-h-[44px] cursor-pointer rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] p-1" @input="onPickerInput" />
            </div>
            <div>
              <label for="area-color-hex-input" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">{{ t('adminAreas.colorHexLabel') }}</label>
              <input id="area-color-hex-input" data-testid="area-color-hex-input" type="text" :value="form.color_hex" class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm font-mono uppercase text-[var(--color-text-primary)]" @input="onHexInput" />
              <p v-if="errors.color_hex" role="alert" class="mt-1 mb-0 text-xs text-[var(--color-danger-text)]">{{ errors.color_hex }}</p>
            </div>
          </div>

          <div class="flex items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3 py-2">
            <span class="text-xs font-semibold text-[var(--color-text-muted)]">{{ t('adminAreas.previewLabel') }}</span>
            <AreaChip data-testid="area-chip-preview" :name="form.name || t('adminAreas.previewPlaceholder')" :color-hex="previewHex" :ward="form.ward_no" />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="sm:col-span-2">
              <label for="area-landmark-input" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">{{ t('adminAreas.landmarkLabel') }}</label>
              <input id="area-landmark-input" v-model="form.landmark" type="text" class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]" />
            </div>
            <div>
              <label for="area-feeder-name-input" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">{{ t('adminAreas.feederNameLabel') }}</label>
              <input id="area-feeder-name-input" v-model="form.animal_lover_name" type="text" class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]" />
            </div>
            <div>
              <label for="area-feeder-phone-input" class="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">{{ t('adminAreas.feederPhoneLabel') }}</label>
              <input id="area-feeder-phone-input" v-model="form.animal_lover_phone" type="tel" class="w-full min-h-[44px] rounded-xl border border-[var(--color-border-control)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)]" />
            </div>
          </div>

          <label v-if="isEdit" for="area-active-checkbox" class="inline-flex items-center gap-2 min-h-[44px] text-sm text-[var(--color-text-primary)] cursor-pointer">
            <input id="area-active-checkbox" v-model="form.is_active" type="checkbox" class="h-4 w-4 accent-[var(--color-primary)]" />
            <span>{{ t('adminAreas.activeLabel') }}</span>
          </label>

          <div class="flex justify-end gap-2 pt-2">
            <AppButton type="button" variant="secondary" @click="emit('close')">{{ t('common.cancel') }}</AppButton>
            <AppButton type="submit" data-testid="area-form-submit" :loading="saving">{{ isEdit ? t('adminAreas.saveChanges') : t('adminAreas.createSubmit') }}</AppButton>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>
