<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  changes: { type: [Object, Array, String, Number, Boolean], default: null },
});

const { t } = useI18n();

function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function isDiffPair(val) {
  return isPlainObject(val) && ('old' in val || 'new' in val);
}

function formatScalar(val) {
  if (val === null || val === undefined) return 'null';
  if (typeof val === 'boolean') return val ? t('adminAudit.flagTrue') : t('adminAudit.flagFalse');
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

const entries = computed(() => {
  if (!isPlainObject(props.changes)) return [];
  return Object.entries(props.changes).map(([key, val]) => {
    if (isDiffPair(val)) {
      return { key, kind: 'diff', oldVal: formatScalar(val.old), newVal: formatScalar(val.new) };
    }
    if (typeof val === 'boolean') {
      return { key, kind: 'flag', boolVal: val, text: formatScalar(val) };
    }
    return { key, kind: 'value', text: formatScalar(val) };
  });
});
</script>

<template>
  <div data-testid="audit-changes-viewer" class="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3 text-xs">
    <p v-if="entries.length === 0" data-testid="audit-changes-empty" class="m-0 italic text-[var(--color-text-muted)]">
      {{ t('adminAudit.noChanges') }}
    </p>

    <dl v-else class="m-0 space-y-2">
      <div
        v-for="item in entries"
        :key="item.key"
        class="flex flex-col gap-1 border-b border-[var(--color-border)] pb-2 last:border-b-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-3"
      >
        <dt class="font-mono font-semibold text-[var(--color-text-secondary)] shrink-0">
          {{ item.key }}
        </dt>

        <dd v-if="item.kind === 'diff'" class="m-0 flex flex-wrap items-center gap-2">
          <span class="inline-flex items-center gap-1 rounded-md bg-[var(--color-danger-bg)] px-2 py-0.5 text-[var(--color-danger-text)]">
            <span class="font-semibold">{{ t('adminAudit.oldValue') }}:</span>
            <span>{{ item.oldVal }}</span>
          </span>
          <span class="inline-flex items-center gap-1 rounded-md bg-[var(--color-success-bg)] px-2 py-0.5 text-[var(--color-success-text)]">
            <span class="font-semibold">{{ t('adminAudit.newValue') }}:</span>
            <span>{{ item.newVal }}</span>
          </span>
        </dd>

        <dd v-else-if="item.kind === 'flag'" class="m-0">
          <span
            class="inline-flex items-center rounded-full px-2.5 py-0.5 font-semibold"
            :class="
              item.boolVal
                ? 'bg-[var(--color-info-bg)] text-[var(--color-info-text)]'
                : 'bg-[var(--color-surface)] text-[var(--color-text-muted)]'
            "
          >
            {{ item.text }}
          </span>
        </dd>

        <dd v-else class="m-0 font-medium text-[var(--color-text-primary)] break-all">
          {{ item.text }}
        </dd>
      </div>
    </dl>
  </div>
</template>
