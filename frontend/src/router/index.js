import { createRouter, createWebHistory } from 'vue-router';
import { registerRouterGuards } from '@/router/guards';
import AppShell from '@/layouts/AppShell.vue';
import LoginView from '@/views/auth/LoginView.vue';
import PublicDogView from '@/views/public/PublicDogView.vue';
import AccessDeniedView from '@/views/errors/AccessDeniedView.vue';
import NotFoundView from '@/views/errors/NotFoundView.vue';
import DashboardView from '@/views/dashboard/DashboardView.vue';
import DogsListView from '@/views/dogs/DogsListView.vue';
import AddDogView from '@/views/dogs/AddDogView.vue';
import DogProfileView from '@/views/dogs/DogProfileView.vue';
import EditDogView from '@/views/dogs/EditDogView.vue';
import DogTagPrintView from '@/views/dogs/DogTagPrintView.vue';
import VaccinationsDueView from '@/views/vaccinations/VaccinationsDueView.vue';
import AreasDirectoryView from '@/views/areas/AreasDirectoryView.vue';
import ProfileView from '@/views/profile/ProfileView.vue';
import AdminUsersView from '@/views/admin/AdminUsersView.vue';
import AdminAreasView from '@/views/admin/AdminAreasView.vue';
import AdminAuditView from '@/views/admin/AdminAuditView.vue';
import TempRoutePlaceholderView from '@/views/TempRoutePlaceholderView.vue';

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { requiresAuth: false, guestOnly: true },
  },
  {
    path: '/d/:token',
    name: 'public-dog',
    component: PublicDogView,
    meta: { requiresAuth: false },
  },
  {
    path: '/',
    component: AppShell,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'dashboard',
        component: DashboardView,
        meta: { requiresAuth: true, titleKey: 'nav.dashboard' },
      },
      {
        path: 'dogs',
        name: 'dogs',
        component: DogsListView,
        meta: { requiresAuth: true, titleKey: 'nav.dogs' },
      },
      {
        path: 'dogs/new',
        name: 'dog-create',
        component: AddDogView,
        meta: { requiresAuth: true, titleKey: 'nav.addDog' },
      },
      {
        path: 'dogs/:id',
        name: 'dog-detail',
        component: DogProfileView,
        meta: { requiresAuth: true, titleKey: 'nav.dogs' },
      },
      {
        path: 'dogs/:id/edit',
        name: 'dog-edit',
        component: EditDogView,
        meta: { requiresAuth: true, titleKey: 'editDog.title' },
      },
      {
        path: 'dogs/:id/tag',
        name: 'dog-tag',
        component: DogTagPrintView,
        meta: { requiresAuth: true, titleKey: 'dogTag.title' },
      },
      {
        path: 'vaccinations/due',
        name: 'vaccinations-due',
        component: VaccinationsDueView,
        meta: { requiresAuth: true, titleKey: 'nav.vaccinationsDue' },
      },
      {
        path: 'areas',
        name: 'areas',
        component: AreasDirectoryView,
        meta: { requiresAuth: true, titleKey: 'nav.areas' },
      },
      {
        path: 'profile',
        name: 'profile',
        component: ProfileView,
        meta: { requiresAuth: true, titleKey: 'nav.profile' },
      },
      {
        path: 'admin/users',
        name: 'admin-users',
        component: AdminUsersView,
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          titleKey: 'nav.users',
        },
      },
      {
        path: 'admin/areas',
        name: 'admin-areas',
        component: AdminAreasView,
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          titleKey: 'nav.areaSetup',
        },
      },
      {
        path: 'admin/audit',
        name: 'admin-audit',
        component: AdminAuditView,
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          titleKey: 'nav.auditLog',
        },
      },
      {
        path: 'admin/reports',
        name: 'admin-reports',
        component: TempRoutePlaceholderView,
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          titleKey: 'nav.reports',
          readyInStep: 'P15',
        },
      },
    ],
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
