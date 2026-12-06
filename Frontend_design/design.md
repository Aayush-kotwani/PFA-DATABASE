# PFA Dog Sterilization & Vaccination App — Design System (`F0-DESIGN`)

> **Product**: Field-ready web & mobile application for People For Animals (PFA) staff, veterinary officers, and admins to track community dog capture, sterilization, vaccination, and release.
> **Character**: Calm, clinical, exact, field-ready.
> **Sources**: `Frontend_design/PFA Dog Sterilization App — Complete Frontend Page & Feature Specification.docx`, `Frontend_design/Pfa app final designs.txt`, `colour scheme.md`, and `unslop.md`.

---

## 1. Theme & Preset Architecture (Pure CSS Variables)

Dark mode and colour presets are implemented **purely through CSS custom properties** on `<html>` (`:root`) using two root attributes:
- `data-theme="light" | "dark"` — defaults to the device setting (`window.matchMedia('(prefers-color-scheme: dark)')`) and persists in `localStorage` (`pfa_theme`).
- `data-preset="forest" | "teal" | "ocean"` — chosen in **My Profile (`/profile`) → Preferences / Appearance** (never in the avatar menu) and persisted in `localStorage` (`pfa_preset`).

**Strict Isolation Rule**: Presets never alter status colours or area colours. In light mode, presets change only the 6 brand/interactive tokens (`--color-primary`, `--color-primary-hover`, `--color-primary-tint`, `--color-primary-on-tint`, `--color-link`, `--color-accent`). In dark mode, `teal` and `ocean` also override dark surfaces and borders (`--color-bg`, `--color-surface`, `--color-surface-subtle`, `--color-border`, `--color-border-subtle`, `--color-border-control`) for cohesive dark-mode palettes while preserving text contrast (`>= 4.5:1`).

### Brand Presets (`data-preset`)
| Preset | `--color-primary` | `--color-primary-hover` | `--color-primary-tint` (Light / Dark) | `--color-primary-on-tint` (Light / Dark) | `--color-link` (Light / Dark) | `--color-accent` (Non-text UI / Charts) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `forest` (Default) | `#124E3F` | `#0E3F33` | `#E8F2EF` / `#132E29` | `#124E3F` / `#5EEAD4` | `#124E3F` / `#2DD4BF` | `#0D9488` |
| `teal` | `#0F766E` | `#115E59` | `#CCFBF1` / `#113538` | `#0F766E` / `#5EEAD4` | `#0F766E` / `#2DD4BF` | `#0D9488` |
| `ocean` | `#075985` | `#0369A1` | `#E0F2FE` / `#0F2942` | `#075985` / `#7DD3FC` | `#075985` / `#38BDF8` | `#0284C7` |

### Neutral & Surface Tokens (`data-theme`)
| Token | Light (`data-theme="light"`) | Dark Forest (`data-theme="dark"`) | Dark Teal (`data-preset="teal"`) | Dark Ocean (`data-preset="ocean"`) | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--color-bg` | `#F8FAFC` | `#0B1311` | `#081416` | `#08111D` | Main application canvas |
| `--color-surface` | `#FFFFFF` | `#111D1A` | `#0D1E22` | `#0E1B2D` | Cards, tables, modals, drawers, sidebar, top header |
| `--color-surface-subtle` | `#F1F5F9` | `#182824` | `#132A2F` | `#15263D` | Input wells, segmented tracks, table headers |
| `--color-border` | `#E2E8F0` | `#233832` | `#1E3E44` | `#203754` | Decorative card hairlines and dividers |
| `--color-border-subtle` | `#F1F5F9` | `#1B2D28` | `#163136` | `#182C45` | Subtle internal row/section dividers |
| `--color-border-control` | `#7C8B9E` | `#527269` | `#4A7880` | `#4C6F96` | Interactive control borders (inputs, selects, secondary buttons; >= 3:1 contrast) |
| `--color-ink-dark` | `#0F2922` | `#F1F5F9` | Headings, dog codes, primary data values |
| `--color-text-secondary` | `#334155` | `#CBD5E1` | Body copy, table cells, form labels |
| `--color-text-muted` | `#475569` | `#9FB0C4` | Captions, timestamps, helper text (passes 4.5:1 even on subtle surfaces) |
| `--color-text-placeholder` | `#526275` | `#94A3B8` | Input placeholders (>= 4.5:1 contrast) |

---

## 2. WCAG 2.1 Contrast Verification (Before & After)

All text/background pairs must pass **>= 4.5:1** (normal text and placeholders) and all UI component borders/focus rings/icons must pass **>= 3.0:1**.

### Summary of Fixes Applied
| Pair | Before (Ratio) | Before Status | After (Ratio) | After Status |
| :--- | :--- | :--- | :--- | :--- |
| Muted text on subtle (`#F1F5F9`) | `#64748B` (`4.34:1`) | FAIL | `#475569` (`6.92:1`) | PASS |
| Light placeholder on `#FFFFFF` | `#94A3B8` (`2.56:1`) | FAIL | `#526275` (`6.24:1`) | PASS |
| Dark placeholder on `#111D1A` | `#64748B` (`3.63:1`) | FAIL | `#94A3B8` (`6.74:1`) | PASS |
| Light control border on `#FFFFFF` | `#E2E8F0` (`1.23:1`) | FAIL | `#7C8B9E` (`3.47:1`) | PASS |
| Light control border on `#F8FAFC` | `#E2E8F0` (`1.18:1`) | FAIL | `#7C8B9E` (`3.32:1`) | PASS |
| Dark control border on `#111D1A` | `#233832` (`1.39:1`) | FAIL | `#527269` (`3.27:1`) | PASS |
| Light link text on `#FFFFFF` | `#0D9488` (`3.74:1`) | FAIL | `var(--color-primary)` (`5.47:1`–`9.60:1`) | PASS |

### Full Contrast Matrix (After Fixes)
| Element / Pair | Light Mode Ratio | Dark Mode Ratio | Requirement | Status |
| :--- | :--- | :--- | :--- | :--- |
| Primary text on canvas (`--color-ink-dark` on `--color-bg`) | `14.75:1` | `17.18:1` | >= 4.5:1 | PASS |
| Secondary text on surface (`--color-text-secondary` on `--color-surface`) | `10.35:1` | `11.65:1` | >= 4.5:1 | PASS |
| Muted text on subtle (`--color-text-muted` on `--color-surface-subtle`) | `6.92:1` | `6.93:1` | >= 4.5:1 | PASS |
| Placeholder on surface (`--color-text-placeholder` on `--color-surface`) | `6.24:1` | `6.74:1` | >= 4.5:1 | PASS |
| Control border on surface (`--color-border-control` on `--color-surface`) | `3.47:1` | `3.27:1` | >= 3.0:1 | PASS |
| Focus ring on surface (`--color-link` / `--color-primary` on `--color-surface`) | `5.47:1`–`9.60:1` | `8.07:1`–`9.29:1` | >= 3.0:1 | PASS |
| White text on `forest` primary (`#FFFFFF` on `#124E3F`) | `9.60:1` | `9.60:1` | >= 4.5:1 | PASS |
| White text on `teal` primary (`#FFFFFF` on `#0F766E`) | `5.47:1` | `5.47:1` | >= 4.5:1 | PASS |
| White text on `ocean` primary (`#FFFFFF` on `#075985`) | `7.56:1` | `7.56:1` | >= 4.5:1 | PASS |
| Primary text on tint (`forest` / `teal` / `ocean`) | `8.40:1` / `4.86:1` / `6.59:1` | `9.79:1` / `9.79:1` / `9.01:1` | >= 4.5:1 | PASS |
| Link text on surface (`forest` / `teal` / `ocean`) | `9.60:1` / `5.47:1` / `7.56:1` | `9.29:1` / `9.29:1` / `8.07:1` | >= 4.5:1 | PASS |

---

## 3. All 7 Backend Statuses (Badge Colour + Icon Pairs)

> **Note**: *Values to be confirmed in `F0a` against `backend/openapi.json`.*

Every status badge pairs a distinct semantic background, a high-contrast foreground text/icon colour (>= 4.5:1 in both Light and Dark modes), and a `14px` Lucide line icon (`stroke-width: 1.5`).

| Backend Status | Human Label | Lucide Icon | Light Mode (Bg / Text) | Light Ratio | Dark Mode (Bg / Text) | Dark Ratio |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `registered` | Registered | `clipboard-list` | `#FEF3C7` / `#78350F` | `8.15:1` PASS | `#451A03` / `#FDE68A` | `12.03:1` PASS |
| `picked_up` | Picked Up | `truck` | `#E0E7FF` / `#312E81` | `9.27:1` PASS | `#1E1B4B` / `#C7D2FE` | `10.72:1` PASS |
| `in_surgery` | In Surgery | `scissors` | `#CFFAFE` / `#155E75` | `6.49:1` PASS | `#083344` / `#A5F3FC` | `10.74:1` PASS |
| `recovering` | Recovering | `activity` | `#DBEAFE` / `#1E3A8A` | `8.49:1` PASS | `#172554` / `#BFDBFE` | `10.34:1` PASS |
| `released` | Released | `check-circle-2` | `#D1FAE5` / `#064E3B` | `8.57:1` PASS | `#022C22` / `#A7F3D0` | `11.81:1` PASS |
| `deceased` | Deceased | `alert-circle` | `#FFE4E6` / `#881337` | `7.97:1` PASS | `#4C0519` / `#FECDD3` | `11.08:1` PASS |
| `lost` | Lost | `help-circle` | `#F3E8FF` / `#581C87` | `9.22:1` PASS | `#3B0764` / `#E9D5FF` | `11.02:1` PASS |

> **Why Cyan for `in_surgery`:** Cyan (`185.1°`) sits `170.5°` opposite `deceased` (`355.6°`), `35.8°` from `released` (`149.3°`), and `29.2°` from `recovering` (`214.3°`), whereas Orange (`~33°`) would crowd `registered` (`48.0°`) at only `15°` apart.
> **Icon Verification Note:** Icon names are indicative. F0b must verify every icon name against the installed `lucide-vue-next` version and use the current name or the nearest equivalent.

### Status Hue-Distinctness Check
| Status (Ordered by Hue) | Light Background | Hue Angle | Gap to Next Status |
| :--- | :--- | :--- | :--- |
| `registered` | `#FEF3C7` | `48.0°` | `101.3°` (to `released`) |
| `released` | `#D1FAE5` | `149.3°` | `35.8°` (to `in_surgery`) |
| `in_surgery` | `#CFFAFE` | `185.1°` | `29.2°` (to `recovering`) |
| `recovering` | `#DBEAFE` | `214.3°` | `12.2°` (to `picked_up`) * |
| `picked_up` | `#E0E7FF` | `226.5°` | `42.2°` (to `lost`) |
| `lost` | `#F3E8FF` | `268.7°` | `86.9°` (to `deceased`) |
| `deceased` | `#FFE4E6` | `355.6°` | `52.4°` (wraps to `registered`) |

*\*Exception (`recovering` `214.3°` vs `picked_up` `226.5°`, `12.2°` gap): Blue vs Indigo share cool undertones; distinct Lucide icons (`activity` vs `truck`) and explicit labels (`Recovering` vs `Picked Up`) compensate so they are never confused.*

---

## 4. Area Colour Rules

**PLACEHOLDER SAMPLE DATA** (used in static previews only — real area names and hex colours always come from `area.color_hex` in the backend):
- `Ankur Vihar` (Ward 14): `#059669` *(changed from `#0D9488` so no sample area colour collides with `--color-accent`)*
- `Civil Lines` (Ward 12): `#2563EB`
- `Railway Colony` (Ward 8): `#D97706`
- `Bus Stand` (Ward 3): `#7C3AED`

**Strict Rules:**
1. **Never** theme the app shell, buttons, or full card backgrounds with an area's colour.
2. Area colours appear **only** as contextual indicators: `4px` left-edge accent borders on cards, `8px` circular dots, chart bars/segments, and printable QR tag top bands.
3. **Thin Neutral Outline**: Every area dot must include a thin neutral outline (`1px solid rgba(15, 41, 34, 0.25)` in Light mode; `1px solid rgba(241, 245, 249, 0.35)` in Dark mode) so the dot remains clearly visible on light, dark, and tinted backgrounds.
4. **Always Paired**: Area colours are always paired with the readable area name.

Area sample colours are placeholders and may resemble status colours, so area dots are always paired with the area name and carry a neutral outline.

---

## 5. Typography, 4px Spacing Grid, Radii, Shadows & Touch Targets

### Fonts (Self-Hosted / Preloaded, `font-display: swap`, Subsetted)
- **Production App (`frontend/`)**: Self-hosts `Inter` (weights `400`, `500`, `600`; Latin subset) and `IBM Plex Sans Devanagari` (weights `400`, `500`, `600`; Devanagari subset) with `font-display: swap`.
- **Static Previews (`Frontend_design/preview/`)**: Zero external network calls — uses local `Inter` if installed, falling back to `system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`.
- **Tabular Numbers & Dog Codes**: Monospace font dropped — `Inter` with `font-variant-numeric: tabular-nums` is used for dog codes (`DEL-ANK-001 (PLACEHOLDER)`), dates, and KPI counters to keep bundle size small and character shapes uniform.

| Token | Size / Line-Height | Weight | Usage |
| :--- | :--- | :--- | :--- |
| `--text-kpi` | `30px` / `36px` | `600` | Dashboard KPI counters (`tabular-nums`) |
| `--text-h1` | `24px` / `32px` | `600` | Page greeting, Dog Profile hero code |
| `--text-h2` | `18px` / `24px` | `600` | Card titles, section headers |
| `--text-h3` | `15px` / `22px` | `600` | Sub-section headers, dialog titles |
| `--text-body` | `14px` / `20px` | `400` | Standard body text, table cells, form inputs |
| `--text-label` | `13px` / `18px` | `500` | Form labels, nav items, buttons, tabs |
| `--text-caption` | `12px` / `16px` | `500` | Badges, timestamps, helper text, sidebar group labels |

### 4px Spacing Grid, Radii, Shadows & Touch Targets
- **Spacing**: `4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`.
- **Radii**: `6px` (`--radius-sm`), `8px` (`--radius-md`), `12px` (`--radius-lg`), `9999px` (`--radius-full`).
- **Touch Targets**: `44px` minimum hit area (`min-height` and `min-width`) on mobile and touch devices (`max-width: 1023px` and `pointer: coarse`), including `.lang-btn`, `.btn-sm`, and `.icon-close-btn`. On desktop with a mouse, dense table row buttons may be visually smaller as long as the clickable area stays at least `36px`. Focusable elements display a visible `2px` focus-visible ring (`>= 3:1` contrast).

### Shadows
| Token | Light Mode (`data-theme="light"`) | Dark Mode (`data-theme="dark"`) | Usage |
| :--- | :--- | :--- | :--- |
| `--shadow-xs` | `0 1px 2px rgba(15, 41, 34, 0.04)` | `0 1px 2px rgba(0, 0, 0, 0.25)` | Subtle card elevation |
| `--shadow-sm` | `0 1px 3px rgba(15, 41, 34, 0.08), 0 1px 2px rgba(15, 41, 34, 0.04)` | `0 2px 6px rgba(0, 0, 0, 0.35)` | Hover cards, top bar, tooltips |
| `--shadow-lg` | `0 10px 25px -5px rgba(15, 41, 34, 0.12), 0 4px 10px -2px rgba(15, 41, 34, 0.05)` | `0 10px 25px -5px rgba(0, 0, 0, 0.45), 0 4px 10px -2px rgba(0, 0, 0, 0.3)` | Modals, slide-over drawers, floating mobile `+` button |

---

## 6. Component Inventory & Responsive App Shells

### Component Inventory
- **Shell**: `DesktopSidebar` (`256px` / `72px` collapsible), `DesktopTopBar` (`64px`), `MobileTopBar` (`56px`), `MobileBottomNav` (`64px` + `56×56px` `+` FAB), `MobileMoreDrawer`.
- **Feedback & Overlays**: `AppLoader`, `ToastStack`, `ConfirmDialog`, `ModalDialog`, `LightboxModal`, `EmptyState`, `SkeletonLoader`.
- **Domain Components**: `StatCard`, `SterilizationTrendChart`, `AreaBreakdownBars`, `AttentionRow`, `DogStatusBadge` (7 statuses), `AreaChip` (outlined dot + name), `CaseTimeline`, `VaccinationRow`, `PhotoGalleryGrid`, `QrTagPreview`, `AppearanceSettingsPanel` (`/profile`).

### Desktop Shell (`>= 1024px`)
- **Full-Bleed Viewport**: Spans 100% of browser width and height edge-to-edge.
- **Left Sidebar (`256px` expanded / `72px` collapsed)**:
  - Collapsible via the toggle button in the top header left (persisted in `localStorage`).
  - `Operational` group: `Dashboard`, `Dog Directory`, `Add New Dog`, `Vaccinations Due`, `Area Directory`.
  - `Admin` group (hidden for `volunteer`): `User Management`, `Area Setup & Colors`, `System Audit Log`, `Reports & Exports`.
  - Footer: `Online` status pill.
- **Top Header Bar (`64px` sticky)**:
  - Left: Sidebar collapse toggle + Active route title / breadcrumb (`Dog Directory / DEL-ANK-001 (PLACEHOLDER)`).
  - Right: Global Search button (`Search` + `Ctrl K`), `EN / HI` language toggle, **Dark Mode one-tap Sun/Moon toggle** (persisted in `localStorage`, defaults to `prefers-color-scheme`), and **User Avatar (`AK`) dropdown menu** (displays user name, role chip, `My Profile` link, and `Sign Out` — **no** colour presets inside the avatar menu).

### Mobile Shell (`< 1024px`, previewed at `390px`)
- **Top Bar (`56px` sticky)**: Compact PFA logo mark, active page title, **Dark Mode one-tap Sun/Moon toggle**, compact `EN / HI` toggle, quick profile avatar (`AK`).
- **Fixed Bottom Navigation Bar (`64px`, `z-index: 50`)**: `Home`, `Dogs`, **Center Elevated `+` Button (`56×56px`)**, `Due`, `More` (opens slide-up drawer with `Area Directory`, `My Profile`, role-filtered `Admin` links, and `Sign Out`).
- **Zero Horizontal Overflow Rule**: Mobile grids use `minmax(0, 1fr)`, cards/columns use `min-width: 0`, and scrollable content uses `overflow-x: hidden`.

---

## 7. Motion, Data-Driven Charts & Unified Real-Time Loader

### Unified Branded Loader (`AppLoader`)
- **Real-Time Backend Sync**: `AppLoader` binds directly to real **TanStack Vue Query** loading states (`isPending` / active API fetches). If a fetch takes 5 seconds, the loader displays for 5 seconds; if 10 seconds, 10 seconds.
- **Anti-Flicker Minimum Only (~300ms)**: No forced 3-second login delay. A small `~300ms` minimum display prevents visual flash on fast responses.
- **Reduced Motion**: Respects `@media (prefers-reduced-motion: reduce)` by disabling loader spinner rotation, progress bar animation, and chart entrance animations.

### Data-Driven Charts
- All bar charts, area breakdowns, and Groww-style interactive KDE/trend curves are computed dynamically from live backend API responses via **TanStack Vue Query**.
- **Interactive Scrub**: Hovering or touching anywhere on the Sterilizations chart shows a vertical crosshair, curve dot, and floating tooltip (`Month • N sterilizations`).
- **Reduced Motion**: When `prefers-reduced-motion: reduce` is active, bars and curves render immediately at full scale with no motion.
