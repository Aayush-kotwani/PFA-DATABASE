import { createRouter, createWebHistory } from 'vue-router';
import { registerRouterGuards } from '@/router/guards';

const PlaceholderView = {
  template: '<div class="p-8 text-center">Route scaffolded — implemented in upcoming phase.</div>',
};

const routes = [
  {
    path: '/login',
    name: 'login',
    component: PlaceholderView,
    meta: { requiresAuth: false },
  },
  {
    path: '/',
    name: 'dashboard',
    component: PlaceholderView,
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
