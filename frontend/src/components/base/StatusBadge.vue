<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold leading-4"
    :style="{
      backgroundColor: meta.bgVar,
      color: meta.textVar,
    }"
  >
    <component :is="iconComponent" class="w-3.5 h-3.5 shrink-0" :stroke-width="1.5" aria-hidden="true" />
    <span>{{ label }}</span>
  </span>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  Activity,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  ClipboardList,
  Scissors,
  Truck,
} from 'lucide-vue-next';
import { STATUS_META } from '@/utils/constants';

const ICONS = {
  ClipboardList,
  Truck,
  Scissors,
  Activity,
  CircleCheck,
  CircleAlert,
  CircleHelp,
};

const props = defineProps({
  status: {
    type: String,
    required: true,
  },
});

const { t } = useI18n();

const meta = computed(
  () =>
    STATUS_META[props.status] || {
      icon: 'CircleHelp',
      bgVar: 'var(--color-surface-subtle)',
      textVar: 'var(--color-text-secondary)',
    }
);

const iconComponent = computed(() => ICONS[meta.value.icon] || CircleHelp);
const label = computed(() =>
  STATUS_META[props.status] ? t(`status.${props.status}`) : props.status
);
</script>
