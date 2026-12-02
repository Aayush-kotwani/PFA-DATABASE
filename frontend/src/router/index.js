import { createRouter, createWebHistory } from 'vue-router';
import { registerRouterGuards } from '@/router/guards';
import LoginView from '@/views/auth/LoginView.vue';
import TempLandingView from '@/views/TempLandingView.vue';

const PlaceholderView = {
  template: '<div class="p-8 text-center">Route scaffolded — implemented in upcoming phase.</div>',
};

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { requiresAuth: false, guestOnly: true },
  },
  {
    path: '/',
    name: 'dashboard',
    component: TempLandingView,
    meta: { requiresAuth: true },
  },
  {
    path: '/access-denied',
    name: 'access-denied',
    component: PlaceholderView,
    meta: { requiresAuth: true },
  },
  ...(import.meta.env.DEV
    ? [
        {
          path: '/style-guide',
          name: 'style-guide',
          component: () => import('@/views/StyleGuideView.vue'),
          meta: { requiresAuth: false },
        },
      ]
    : []),
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: PlaceholderView,
    meta: { requiresAuth: false },
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

registerRouterGuards(router);
