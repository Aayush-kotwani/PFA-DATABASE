// Shared state & shell interactivity for F0-DESIGN static preview pages

window.PFA_STATE = {
  viewport: 'desktop', // 'desktop' | 'mobile'
  role: 'admin',       // 'admin' | 'volunteer'
  lang: 'en',          // 'en' | 'hi'
};

const I18N = {
  en: {
    nav_dashboard: 'Dashboard',
    nav_dogs: 'Dog Directory',
    nav_add: 'Add New Dog',
    nav_due: 'Vaccinations Due',
    nav_areas: 'Area Directory',
    nav_users: 'User Management',
    nav_area_setup: 'Area Setup & Colors',
    nav_audit: 'System Audit Log',
    nav_reports: 'Reports & Exports',
    greeting: 'Good afternoon, Aayush',
    subtitle_dash: 'Here’s what needs attention today.',
    kpi_total: 'Total Dogs Registered',
    kpi_month: 'Sterilized This Month',
    kpi_recovery: 'Currently In Recovery',
    kpi_due: 'Vaccinations Due / Overdue',
    chart_title: 'Sterilizations — last 6 months',
    needs_attention: 'Needs attention',
    dogs_by_area: 'Dogs by area',
    recent_activity: 'Recent activity',
    next_action: 'Next action',
    medical_summary: 'Medical summary',
    physical_details: 'Physical details',
    guardian: 'Guardian',
    location: 'Capture location',
  },
  hi: {
    nav_dashboard: 'डैशबोर्ड',
    nav_dogs: 'डॉग डायरेक्टरी',
    nav_add: 'नया डॉग जोड़ें',
    nav_due: 'टीकाकरण देय',
    nav_areas: 'क्षेत्र सूची',
    nav_users: 'यूज़र प्रबंधन',
    nav_area_setup: 'क्षेत्र और रंग सेटअप',
    nav_audit: 'सिस्टम ऑडिट लॉग',
    nav_reports: 'रिपोर्ट और एक्सपोर्ट',
    greeting: 'नमस्ते, आयुष',
    subtitle_dash: 'आज ध्यान देने योग्य मुख्य कार्य।',
    kpi_total: 'कुल पंजीकृत डॉग्स',
    kpi_month: 'इस माह नसबंदी',
    kpi_recovery: 'रिकवरी में',
    kpi_due: 'टीकाकरण देय / बकाया',
    chart_title: 'नसबंदी — पिछले 6 महीने',
    needs_attention: 'तत्काल ध्यान दें',
    dogs_by_area: 'क्षेत्र के अनुसार संख्या',
    recent_activity: 'हाल की गतिविधि',
    next_action: 'अगला कदम',
    medical_summary: 'चिकित्सा सारांश',
    physical_details: 'शारीरिक विवरण',
    guardian: 'देखभालकर्ता (गार्जियन)',
    location: 'कैप्चर स्थान',
  }
};

function showToast(message) {
  let stack = document.getElementById('toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'toast-stack';
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function setViewport(mode) {
  window.PFA_STATE.viewport = mode;
  const frame = document.getElementById('device-frame');
  const stage = document.getElementById('preview-stage');
  if (!frame) return;
  frame.classList.toggle('mode-desktop', mode === 'desktop');
  frame.classList.toggle('mode-mobile', mode === 'mobile');
  if (stage) {
    stage.classList.toggle('is-mobile-stage', mode === 'mobile');
  }

  document.querySelectorAll('[data-viewport-btn]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.viewportBtn === mode);
  });
}

function toggleSidebar() {
  const sidebar = document.getElementById('desktop-sidebar');
  if (!sidebar) return;
  const collapsed = sidebar.classList.toggle('collapsed');
  try {
    localStorage.setItem('pfa_preview_sidebar_collapsed', collapsed ? '1' : '0');
  } catch (_) {}
}

function setTheme(theme) {
  const themes = {
    forest: { primary: '#124E3F', hover: '#0E3F33', tint: '#E8F2EF', ink: '#0F2922', accent: '#0D9488' },
    teal:   { primary: '#0F766E', hover: '#115E59', tint: '#CCFBF1', ink: '#111827', accent: '#0D9488' },
    ocean:  { primary: '#075985', hover: '#0369A1', tint: '#E0F2FE', ink: '#0C4A6E', accent: '#0EA5E9' },
  };
  const t = themes[theme] || themes.forest;
  const root = document.documentElement.style;
  root.setProperty('--color-primary', t.primary);
  root.setProperty('--color-primary-hover', t.hover);
  if (document.documentElement.dataset.colorMode !== 'dark') {
    root.setProperty('--color-primary-tint', t.tint);
    root.setProperty('--color-ink-dark', t.ink);
  }
  root.setProperty('--color-accent-teal', t.accent);
  document.querySelectorAll('[data-theme-btn]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.themeBtn === theme);
  });
  try { localStorage.setItem('pfa_preview_theme', theme); } catch (_) {}
}

function toggleDarkMode() {
  const isDark = document.documentElement.dataset.colorMode === 'dark';
  const next = isDark ? 'light' : 'dark';
  document.documentElement.dataset.colorMode = next;
  const root = document.documentElement.style;
  if (next === 'dark') {
    root.removeProperty('--color-primary-tint');
    root.removeProperty('--color-ink-dark');
  } else {
    setTheme((() => { try { return localStorage.getItem('pfa_preview_theme') || 'forest'; } catch (_) { return 'forest'; } })());
  }
  document.querySelectorAll('[data-dark-btn]').forEach(btn => {
    btn.classList.toggle('active', next === 'dark');
  });
  try { localStorage.setItem('pfa_preview_dark', next); } catch (_) {}
}

document.addEventListener('DOMContentLoaded', () => {
  try {
    if (localStorage.getItem('pfa_preview_sidebar_collapsed') === '1') {
      const sidebar = document.getElementById('desktop-sidebar');
      if (sidebar) sidebar.classList.add('collapsed');
    }
    const savedTheme = localStorage.getItem('pfa_preview_theme');
    if (savedTheme) setTheme(savedTheme);
    if (localStorage.getItem('pfa_preview_dark') === 'dark') {
      toggleDarkMode();
    }
  } catch (_) {}
});

function setRole(role) {
  window.PFA_STATE.role = role;
  document.querySelectorAll('[data-role-btn]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.roleBtn === role);
  });
  document.querySelectorAll('[data-admin-only]').forEach(el => {
    el.classList.toggle('hidden-role', role !== 'admin');
  });
  const roleChip = document.getElementById('user-role-chip');
  if (roleChip) {
    roleChip.textContent = role === 'admin' ? 'Admin' : 'Volunteer';
  }
  showToast(`Switched preview role to ${role === 'admin' ? 'Admin' : 'Volunteer'}`);
}

function setLang(lang) {
  window.PFA_STATE.lang = lang;
  document.querySelectorAll('[data-lang-btn]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.langBtn === lang);
  });
  const dict = I18N[lang] || I18N.en;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  });
}

function toggleAvatarMenu() {
  const menu = document.getElementById('avatar-dropdown');
  if (menu) menu.classList.toggle('open');
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}

function openMobileMore() {
  const el = document.getElementById('mobile-more-drawer');
  if (el) el.classList.add('open');
}

function closeMobileMore() {
  const el = document.getElementById('mobile-more-drawer');
  if (el) el.classList.remove('open');
}

document.addEventListener('click', (e) => {
  const avatarWrap = document.getElementById('avatar-wrap');
  const menu = document.getElementById('avatar-dropdown');
  if (avatarWrap && menu && !avatarWrap.contains(e.target)) {
    menu.classList.remove('open');
  }
});

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openModal('search-modal');
  }
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
    closeMobileMore();
  }
});
