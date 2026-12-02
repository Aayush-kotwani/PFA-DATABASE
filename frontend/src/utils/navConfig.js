/**
 * Shared navigation definitions for DesktopSidebar, MobileBottomNav, and MobileMoreDrawer.
 */
export const OPERATIONAL_NAV = [
  { to: '/', labelKey: 'nav.dashboard', icon: 'LayoutGrid' },
  { to: '/dogs', labelKey: 'nav.dogs', icon: 'List' },
  { to: '/dogs/new', labelKey: 'nav.addDog', icon: 'PlusCircle', isCta: true },
  { to: '/vaccinations/due', labelKey: 'nav.vaccinationsDue', icon: 'CalendarClock' },
  { to: '/areas', labelKey: 'nav.areas', icon: 'MapPin' },
];

export const ADMIN_NAV = [
  { to: '/admin/users', labelKey: 'nav.users', icon: 'Users' },
  { to: '/admin/areas', labelKey: 'nav.areaSetup', icon: 'Palette' },
  { to: '/admin/audit', labelKey: 'nav.auditLog', icon: 'FileText' },
  { to: '/admin/reports', labelKey: 'nav.reports', icon: 'Download' },
];

/**
 * Compute up to 2 uppercase initials from a user's display name.
 * @param {string|undefined|null} name
 * @returns {string}
 */
export function getUserInitials(name) {
  if (!name || typeof name !== 'string') return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
