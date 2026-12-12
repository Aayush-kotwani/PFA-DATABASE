<script setup>
import { useI18n } from 'vue-i18n';
import { KeyRound, Pencil } from 'lucide-vue-next';

defineProps({
  items: { type: Array, required: true },
  currentUserId: { type: [Number, String], default: null },
  canManage: { type: Boolean, default: false },
});

const emit = defineEmits(['edit', 'reset-password']);
const { t } = useI18n();

function initials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDate(iso) {
  if (!iso) return '—';
  return String(iso).slice(0, 10);
}
</script>

<template>
  <div>
    <!-- Desktop Table (>= 1024px) -->
    <div
      data-testid="users-table-wrap"
      class="hidden lg:block overflow-x-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]"
    >
      <table class="w-full border-collapse text-left text-base lg:text-[17px]">
        <thead>
          <tr class="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-sm lg:text-[15px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
            <th scope="col" class="px-4 py-3">{{ t('adminUsers.colUser') }}</th>
            <th scope="col" class="px-4 py-3">{{ t('adminUsers.colEmail') }}</th>
            <th scope="col" class="px-4 py-3">{{ t('adminUsers.colRole') }}</th>
            <th scope="col" class="px-4 py-3">{{ t('adminUsers.colStatus') }}</th>
            <th scope="col" class="px-4 py-3">{{ t('adminUsers.colCreated') }}</th>
            <th v-if="canManage" scope="col" class="px-4 py-3 text-right">{{ t('adminUsers.colActions') }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[var(--color-border)]">
          <tr
            v-for="user in items"
            :key="user.id"
            :data-testid="`user-row-${user.id}`"
            class="hover:bg-[var(--color-surface-subtle)] transition-colors"
          >
            <td class="px-4 py-3">
              <div class="flex items-center gap-3.5">
                <span
                  class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--color-primary-tint)] text-sm font-bold text-[var(--color-primary-on-tint)]"
                  aria-hidden="true"
                >
                  {{ initials(user.name) }}
                </span>
                <div class="flex items-center gap-2.5 font-semibold text-[var(--color-text-primary)]">
                  <span>{{ user.name }}</span>
                  <span
                    v-if="user.id === currentUserId"
                    class="rounded-full bg-[var(--color-info-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--color-info-text)]"
                  >
                    {{ t('adminUsers.youBadge') }}
                  </span>
                </div>
              </div>
            </td>
            <td class="px-4 py-3 text-[var(--color-text-secondary)]">{{ user.email }}</td>
            <td class="px-4 py-3">
              <span
                class="inline-flex items-center rounded-full px-3.5 py-1.5 text-sm font-semibold"
                :class="
                  user.role === 'admin'
                    ? 'bg-[var(--color-primary-tint)] text-[var(--color-primary-on-tint)]'
                    : 'bg-[var(--color-surface-subtle)] text-[var(--color-text-secondary)]'
                "
              >
                {{ user.role === 'admin' ? t('adminUsers.roleAdmin') : t('adminUsers.roleVolunteer') }}
              </span>
            </td>
            <td class="px-4 py-3">
              <span
                class="inline-flex items-center rounded-full px-3.5 py-1.5 text-sm font-semibold"
                :class="
                  user.is_active
                    ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                    : 'bg-[var(--color-danger-bg)] text-[var(--color-danger-text)]'
                "
              >
                {{ user.is_active ? t('adminUsers.activeBadge') : t('adminUsers.inactiveBadge') }}
              </span>
            </td>
            <td class="px-4 py-3 text-sm lg:text-base text-[var(--color-text-muted)] tabular-nums">
              {{ formatDate(user.created_at) }}
            </td>
            <td v-if="canManage" class="px-4 py-3">
              <div class="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  :data-testid="`edit-user-btn-${user.id}`"
                  class="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)]"
                  @click="emit('edit', user)"
                >
                  <Pencil class="w-4 h-4" aria-hidden="true" />
                  <span>{{ t('adminUsers.editAction') }}</span>
                </button>
                <button
                  type="button"
                  :data-testid="`reset-password-btn-${user.id}`"
                  class="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-xs font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)]"
                  @click="emit('reset-password', user)"
                >
                  <KeyRound class="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{{ t('adminUsers.resetPassword') }}</span>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Cards (< 1024px) -->
    <div data-testid="users-cards-list" class="grid grid-cols-1 gap-3 lg:hidden">
      <article
        v-for="user in items"
        :key="`card-${user.id}`"
        :data-testid="`user-card-${user.id}`"
        class="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-xs)] space-y-3"
      >
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-center gap-3 min-w-0">
            <span
              class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--color-primary-tint)] text-xs font-bold text-[var(--color-primary-on-tint)]"
              aria-hidden="true"
            >
              {{ initials(user.name) }}
            </span>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <h2 class="m-0 text-sm font-semibold text-[var(--color-text-primary)] truncate">{{ user.name }}</h2>
                <span
                  v-if="user.id === currentUserId"
                  class="rounded-full bg-[var(--color-info-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-info-text)]"
                >
                  {{ t('adminUsers.youBadge') }}
                </span>
              </div>
              <p class="m-0 text-xs text-[var(--color-text-muted)] truncate">{{ user.email }}</p>
            </div>
          </div>

          <span
            class="shrink-0 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
            :class="
              user.is_active
                ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                : 'bg-[var(--color-danger-bg)] text-[var(--color-danger-text)]'
            "
          >
            {{ user.is_active ? t('adminUsers.activeBadge') : t('adminUsers.inactiveBadge') }}
          </span>
        </div>

        <div class="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
          <span>{{ user.role === 'admin' ? t('adminUsers.roleAdmin') : t('adminUsers.roleVolunteer') }}</span>
          <span class="tabular-nums">{{ formatDate(user.created_at) }}</span>
        </div>

        <div v-if="canManage" class="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--color-border)]">
          <button
            type="button"
            class="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-text-primary)]"
            @click="emit('edit', user)"
          >
            <Pencil class="w-3.5 h-3.5" aria-hidden="true" />
            <span>{{ t('adminUsers.editAction') }}</span>
          </button>
          <button
            type="button"
            class="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-text-primary)]"
            @click="emit('reset-password', user)"
          >
            <KeyRound class="w-3.5 h-3.5" aria-hidden="true" />
            <span>{{ t('adminUsers.resetPassword') }}</span>
          </button>
        </div>
      </article>
    </div>
  </div>
</template>
