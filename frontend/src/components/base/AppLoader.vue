<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useUiStore } from '@/stores/ui';

const props = defineProps({
  loading: { type: Boolean, default: undefined },
});

const { t } = useI18n();
const ui = useUiStore();
const visible = computed(() => (props.loading !== undefined ? props.loading : ui.isLoading));
</script>

<template>
  <div
    data-testid="app-loader"
    role="status"
    aria-live="polite"
    :aria-hidden="!visible"
    :class="['app-loader', { 'is-done': !visible }]"
  >
    <div class="loader-ring-wrap" aria-hidden="true">
      <div class="loader-ring"></div>
      <div class="loader-crest">
        <svg viewBox="0 0 24 24" class="w-7 h-7 lg:w-14 lg:h-14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <circle cx="12" cy="13" r="2.2" />
          <circle cx="9.2" cy="10" r="1" />
          <circle cx="14.8" cy="10" r="1" />
          <circle cx="12" cy="8.7" r="1" />
        </svg>
      </div>
    </div>
    <p class="loader-title">PFA Sterilization</p>
    <p class="loader-sub">{{ t('common.loading') }}</p>
    <div class="loader-progress" aria-hidden="true">
      <div v-if="visible" class="loader-progress-fill"></div>
    </div>
  </div>
</template>

<style scoped>
.app-loader {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 24px;
  text-align: center;
  background: var(--color-bg);
  transition: opacity 0.35s ease, visibility 0.35s ease;
}

.app-loader.is-done {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

.loader-ring-wrap {
  position: relative;
  width: 72px;
  height: 72px;
  display: grid;
  place-items: center;
  margin-bottom: 18px;
}

.loader-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2.5px solid var(--color-border);
  border-top-color: var(--color-primary);
  animation: loaderSpin 0.9s linear infinite;
}

@keyframes loaderSpin {
  to {
    transform: rotate(360deg);
  }
}

.loader-crest {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: var(--color-primary-tint);
  color: var(--color-primary);
  display: grid;
  place-items: center;
}

.loader-title {
  margin: 0;
  font-size: 16px;
  line-height: 1.3;
  font-weight: 700;
  color: var(--color-text-primary);
  letter-spacing: -0.01em;
}

.loader-sub {
  margin: 0;
  font-size: 10px;
  line-height: 1.4;
  color: var(--color-text-muted);
}

.loader-progress {
  width: 140px;
  height: 3px;
  background: var(--color-border);
  border-radius: 9999px;
  overflow: hidden;
  margin-top: 10px;
}

.loader-progress-fill {
  height: 100%;
  width: 100%;
  background: var(--color-primary);
  border-radius: 9999px;
  transform-origin: left center;
  animation: loaderFill 0.55s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

@keyframes loaderFill {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(0.92);
  }
}

@media (min-width: 1024px) {
  .app-loader {
    gap: 20px;
  }

  .loader-ring-wrap {
    width: 144px;
    height: 144px;
    margin-bottom: 16px;
  }

  .loader-ring {
    border-width: 5px;
  }

  .loader-crest {
    width: 96px;
    height: 96px;
    border-radius: 28px;
  }

  .loader-title {
    font-size: 32px;
    line-height: 1.3;
  }

  .loader-sub {
    font-size: 18px;
    line-height: 1.4;
  }

  .loader-progress {
    width: 280px;
    height: 6px;
    margin-top: 12px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-loader {
    transition: none;
  }
  .loader-ring {
    animation: none;
  }
  .loader-progress-fill {
    animation: none;
    transform: scaleX(0.92);
  }
}
</style>
