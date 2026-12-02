import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/ibm-plex-sans-devanagari/400.css';
import '@fontsource/ibm-plex-sans-devanagari/500.css';
import '@fontsource/ibm-plex-sans-devanagari/600.css';
import './styles/main.css';

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { VueQueryPlugin } from '@tanstack/vue-query';
import PrimeVue from 'primevue/config';
import Aura from '@primeuix/themes/aura';
import { definePreset } from '@primeuix/themes';

import App from './App.vue';
import { bindApiRouter } from './api/client';
import { queryClient } from './api/queryClient';
import { i18n } from './i18n';
import { router } from './router';
import { useAuthStore } from './stores/auth';
import { useUiStore } from './stores/ui';

const PfaAuraPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#E8F2EF',
      100: '#D1E5DF',
      200: '#A3CBC0',
      300: '#75B1A0',
      400: '#479781',
      500: '#124E3F',
      600: '#0E3F33',
      700: '#0B3229',
      800: '#08251E',
      900: '#051914',
      950: '#030E0B',
    },
  },
});

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);

// Hydrate auth & appearance BEFORE router guards execute on initial navigation
useAuthStore(pinia).hydrate();
useUiStore(pinia).hydrateAppearance();

app.use(router);
app.use(i18n);
app.use(VueQueryPlugin, { queryClient });
app.use(PrimeVue, {
  theme: {
    preset: PfaAuraPreset,
    options: {
      prefix: 'p',
      darkModeSelector: '[data-theme="dark"]',
      cssLayer: false,
    },
  },
});

bindApiRouter(router);
app.mount('#app');
