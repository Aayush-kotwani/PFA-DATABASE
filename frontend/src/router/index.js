import { createRouter, createWebHistory } from 'vue-router';
import { registerRouterGuards } from '@/router/guards';
import LoginView from '@/views/auth/LoginView.vue';
import AccessDeniedView from '@/views/errors/AccessDeniedView.vue';
import NotFoundView from '@/views/errors/NotFoundView.vue';
import TempLandingView from '@/views/TempLandingView.vue';
import TempProfileView from '@/views/TempProfileView.vue';

const AdminPlaceholderView = {
  template:
    '<div class="p-8 text-center">Admin route placeholder — implemented in P12–P15.</div>',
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
    path: '/profile',
    name: 'profile',
    component: TempProfileView,
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/users',
    name: 'admin-users',
    component: AdminPlaceholderView,
    meta: { requiresAuth: true, requiresAdmin: true },
  },
  {
    path: '/access-denied',
    name: 'access-denied',
    component: AccessDeniedView,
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
    component: NotFoundView,
    meta: { requiresAuth: false },
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

registerRouterGuards(router);
