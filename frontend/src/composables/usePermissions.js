import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth';

/**
 * Single source of truth for UI role and permission checks.
 * Backend enforces all permissions server-side regardless of client state.
 */
export function usePermissions() {
  const auth = useAuthStore();

  const isAdmin = computed(() => auth.role === 'admin');
  const isVolunteer = computed(() => auth.role === 'volunteer');

  const canViewGuardianPhone = computed(() => isAdmin.value);
  const canEditGuardianPhone = computed(() => isAdmin.value);
  const canDeleteRecord = computed(() => isAdmin.value);
  const canRotateQrToken = computed(() => isAdmin.value);
  const canManageUsers = computed(() => isAdmin.value);
  const canManageAreas = computed(() => isAdmin.value);
  const canViewAuditLogs = computed(() => isAdmin.value);
  const canExportData = computed(() => isAdmin.value);

  return {
    isAdmin,
    isVolunteer,
    canViewGuardianPhone,
    canEditGuardianPhone,
    canDeleteRecord,
    canRotateQrToken,
    canManageUsers,
    canManageAreas,
    canViewAuditLogs,
    canExport: canExportData,
    canExportData,
  };
}
