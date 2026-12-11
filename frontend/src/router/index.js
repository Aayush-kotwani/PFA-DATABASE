import { createRouter, createWebHistory } from 'vue-router';
import { registerRouterGuards } from '@/router/guards';
import { useUiStore } from '@/stores/ui';
import AppShell from '@/layouts/AppShell.vue';
import LoginView from '@/views/auth/LoginView.vue';
import AccessDeniedView from '@/views/errors/AccessDeniedView.vue';
import NotFoundView from '@/views/errors/NotFoundView.vue';

const PublicDogView = () => import('@/views/public/PublicDogView.vue');
const DashboardView = () => import('@/views/dashboard/DashboardView.vue');
const DogsListView = () => import('@/views/dogs/DogsListView.vue');
const AddDogView = () => import('@/views/dogs/AddDogView.vue');
const DogProfileView = () => import('@/views/dogs/DogProfileView.vue');
const EditDogView = () => import('@/views/dogs/EditDogView.vue');
const DogTagPrintView = () => import('@/views/dogs/DogTagPrintView.vue');
const VaccinationsDueView = () => import('@/views/vaccinations/VaccinationsDueView.vue');
const AreasDirectoryView = () => import('@/views/areas/AreasDirectoryView.vue');
const ProfileView = () => import('@/views/profile/ProfileView.vue');
const AdminUsersView = () => import('@/views/admin/AdminUsersView.vue');
const AdminAreasView = () => import('@/views/admin/AdminAreasView.vue');
const AdminAuditView = () => import('@/views/admin/AdminAuditView.vue');
const AdminReportsView = () => import('@/views/admin/AdminReportsView.vue');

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
        component: AdminReportsView,
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          titleKey: 'nav.reports',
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

function safeUiStore() {
  try {
    return useUiStore();
  } catch {
    return null;
  }
}

let routeLoading = false;

router.beforeEach(() => {
  if (!routeLoading) {
    routeLoading = true;
    safeUiStore()?.startRequest();
  }
});

router.afterEach(() => {
  if (routeLoading) {
    routeLoading = false;
    safeUiStore()?.finishRequest();
  }
});

router.onError(() => {
  if (routeLoading) {
    routeLoading = false;
    safeUiStore()?.finishRequest();
  }
});

registerRouterGuards(router);
