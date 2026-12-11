/**
 * Canonical backend enums and design constants mirrored from backend/openapi.json.
 * Never invent enum values outside this file.
 */

export const DOG_STATUSES = [
  'registered',
  'picked_up',
  'in_surgery',
  'recovering',
  'released',
  'deceased',
  'lost',
];

export const DOG_SEXES = ['male', 'female', 'unknown'];

export const DOG_AGE_GROUPS = ['puppy', 'young', 'adult', 'senior'];

export const DOG_BODY_CONDITIONS = ['underweight', 'normal', 'overweight'];

export const DOG_TEMPERAMENTS = ['Friendly', 'Calm', 'Shy', 'Fearful', 'Aggressive', 'Unknown'];

export const PHOTO_TYPES = ['intake', 'post_surgery', 'release', 'other'];

export const SURGERY_OUTCOMES = ['success', 'complication', 'death'];

export const USER_ROLES = ['admin', 'volunteer'];

export const AUDIT_ACTIONS = ['create', 'update', 'delete', 'export'];

export const AUDIT_TABLE_NAMES = [
  'dogs',
  'cases',
  'vaccinations',
  'dog_photos',
  'areas',
  'users',
  'export_excel',
  'analytics_export',
];

export const ANALYTICS_FORMATS = ['csv', 'json'];

export const THEME_PRESETS = [
  { id: 'forest', label: 'Forest', hex: '#124E3F' },
  { id: 'teal', label: 'Teal', hex: '#0F766E' },
  { id: 'ocean', label: 'Ocean', hex: '#075985' },
];

/**
 * Status display metadata (Lucide icon name + CSS token class).
 * Icon names verified against lucide-vue-next v1.0.0.
 */
export const STATUS_META = {
  registered: {
    icon: 'ClipboardList',
    bgVar: 'var(--color-status-registered-bg)',
    textVar: 'var(--color-status-registered-text)',
  },
  picked_up: {
    icon: 'Truck',
    bgVar: 'var(--color-status-picked-up-bg)',
    textVar: 'var(--color-status-picked-up-text)',
  },
  in_surgery: {
    icon: 'Scissors',
    bgVar: 'var(--color-status-in-surgery-bg)',
    textVar: 'var(--color-status-in-surgery-text)',
  },
  recovering: {
    icon: 'Activity',
    bgVar: 'var(--color-status-recovering-bg)',
    textVar: 'var(--color-status-recovering-text)',
  },
  released: {
    icon: 'CircleCheck',
    bgVar: 'var(--color-status-released-bg)',
    textVar: 'var(--color-status-released-text)',
  },
  deceased: {
    icon: 'CircleAlert',
    bgVar: 'var(--color-status-deceased-bg)',
    textVar: 'var(--color-status-deceased-text)',
  },
  lost: {
    icon: 'CircleHelp',
    bgVar: 'var(--color-status-lost-bg)',
    textVar: 'var(--color-status-lost-text)',
  },
};
