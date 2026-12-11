export const pwaOptions = {
  registerType: 'autoUpdate',
  includeAssets: [
    'pwa-icon.svg',
    'pwa-192x192.png',
    'pwa-512x512.png',
    'login-hero-dog.png',
    'pfa-mark-white.svg',
    'pfa-mark-dark.svg',
  ],
  manifest: {
    name: 'PFA Dog Sterilization & Vaccination',
    short_name: 'PFA Dogs',
    description: 'Field-ready community dog sterilization, vaccination, and QR tracking portal.',
    theme_color: '#124E3F',
    background_color: '#F8FAFC',
    display: 'standalone',
    start_url: '/',
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/pwa-icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any maskable',
      },
    ],
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
    navigateFallback: 'index.html',
    navigateFallbackDenylist: [/^\/api\//, /^\/media\//],
  },
};
