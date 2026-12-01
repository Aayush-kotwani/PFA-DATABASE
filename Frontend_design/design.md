# PFA Dog Sterilization & Vaccination App — Design System (`F0-DESIGN`)

> **Product**: Field-ready web & mobile application for People For Animals (PFA) staff, veterinary officers, and admins to track community dog capture, sterilization, vaccination, and release.
> **Character**: Calm, clinical, exact, field-ready.
> **Sources**: `Frontend_design/PFA Dog Sterilization App — Complete Frontend Page & Feature Specification.docx`, `Frontend_design/Pfa app final designs.txt` (Figma Desktop Core App & Mobile UI), `colour scheme.md`, and `unslop.md`.

---

## 1. Colour Tokens

### Brand & Interactive
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-primary` | `#124E3F` | Primary CTA fills, active sidebar pill, floating mobile `+` button, active tab underline/indicator |
| `--color-primary-hover` | `#0E3F33` | Hover state for primary buttons and active nav items |
| `--color-primary-tint` | `#E8F2EF` | Subtle primary tint for icon badges, active chips, hover backgrounds |
| `--color-ink-dark` | `#0F2922` | Deep forest ink for primary headings, hero titles, high-contrast brand marks |
| `--color-accent-teal` | `#0D9488` | Secondary interactive links, focus rings, chart highlights |

### Surfaces & Borders
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-bg` | `#F8FAFC` | Main application canvas background |
| `--color-surface` | `#FFFFFF` | Cards, tables, modals, drawers, sidebar, top header |
| `--color-surface-subtle` | `#F1F5F9` | Table headers, secondary button backgrounds, input wells, segmented control tracks |
| `--color-border` | `#E2E8F0` | Primary card borders, input borders, dividers |
| `--color-border-subtle` | `#F1F5F9` | Inner card dividers, table row hairlines |

### Typography Colours
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-text-primary` | `#0F2922` | Headings, dog codes, primary data values |
| `--color-text-secondary` | `#334155` | Body copy, table cells, form labels |
| `--color-text-muted` | `#64748B` | Captions, timestamps, helper text, secondary metadata |
| `--color-text-placeholder` | `#94A3B8` | Input placeholders, disabled states |

### Semantic Colours
| Role | Background | Foreground / Text | Border | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Success** | `#D1FAE5` | `#065F46` | `#A7F3D0` | Released / Sterilized, Online indicator, successful actions |
| **Warning** | `#FEF3C7` | `#92400E` | `#FDE68A` | Registered / Intake, Due soon (<7 days), caution notices |
| **Info** | `#DBEAFE` | `#1E40AF` | `#BFDBFE` | In Recovery / Surgery Complete, informational banners |
| **Danger** | `#FFE4E6` | `#9F1239` | `#FECDD3` | Deceased / Critical, Overdue vaccinations, destructive actions |

---

## 2. Fixed Status Badge Colour + Icon Pairs

Status badges always pair a **semantic background**, **high-contrast text**, and a **consistent 14px line icon** (`stroke-width: 1.75`). Never use bare colour alone.

| Dog / Clinical Status | Background | Text | Icon (`lucide`) | Label |
| :--- | :--- | :--- | :--- | :--- |
| `registered` | `#FEF3C7` | `#92400E` | `clipboard-list` | Registered |
| `in_recovery` | `#DBEAFE` | `#1E40AF` | `activity` | In Recovery |
| `released` | `#D1FAE5` | `#065F46` | `check-circle-2` | Released |
| `deceased` | `#FFE4E6` | `#9F1239` | `alert-circle` | Deceased |

### Vaccination & Attention Badges
| State | Background | Text | Icon |
| :--- | :--- | :--- | :--- |
| **Overdue** | `#FFE4E6` | `#9F1239` | `alert-triangle` |
| **Due Soon (<7d)** | `#FEF3C7` | `#92400E` | `clock` |
| **Upcoming** | `#D1FAE5` | `#065F46` | `calendar-check` |

---

## 3. Area Colour Rules

Each operational ward/area has a unique `area_color_hex` configured by admins (e.g., Ankur Vihar `#0D9488`, Civil Lines `#2563EB`, Railway Colony `#D97706`, Bus Stand `#7C3AED`).

**Strict Rules:**
1. **Never** theme the app shell, buttons, or full card backgrounds with an area's colour.
2. Area colours appear **only** as contextual indicators:
   - `4px` left-edge accent border on mobile dog cards and area cards.
   - `8px` circular colour dot paired with the area name (`• Ankur Vihar`).
   - Area breakdown chart bars / donut segments.
   - Printable QR collar tag top header band.
3. **Always** pair the colour dot/bar with the readable area name (and ward number where space permits) for colour-blind accessibility.

---

## 4. Typography Scale & Font Stack

- **Primary UI Font**: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
- **Hindi UI Font**: `'IBM Plex Sans Devanagari', 'Inter', sans-serif`
- **Monospace (Dog Codes, Dates, Numeric Counters)**: `'JetBrains Mono', ui-monospace, SFMono-Regular, monospace` with `font-variant-numeric: tabular-nums`
- **Weights**: `400` (Regular), `500` (Medium), `600` (SemiBold), `700` (Bold — reserved for KPI numbers and dog codes).

| Token | Size / Line-Height | Weight | Usage |
| :--- | :--- | :--- | :--- |
| `--text-kpi` | `30px` / `36px` | `700` | Dashboard KPI counters (`1,284`) |
| `--text-h1` | `24px` / `32px` | `600` | Page greeting, Dog Profile hero code (`DEL-ANK-001`) |
| `--text-h2` | `18px` / `24px` | `600` | Card titles, section headers |
| `--text-h3` | `15px` / `22px` | `600` | Sub-section headers, dialog titles |
| `--text-body` | `14px` / `20px` | `400` | Standard body text, table cells, form inputs |
| `--text-label` | `13px` / `18px` | `500` | Form labels, nav items, buttons, tabs |
| `--text-caption` | `12px` / `16px` | `500` | Badges, timestamps, helper text, sidebar group labels |

---

## 5. Spacing Grid, Radii, Shadows & Touch Targets

### 4px Spacing Grid
All margins, paddings, and gaps use multiples of `4px`:
- `4px` (`--sp-1`), `8px` (`--sp-2`), `12px` (`--sp-3`), `16px` (`--sp-4`), `20px` (`--sp-5`), `24px` (`--sp-6`), `32px` (`--sp-8`).

### Border Radii
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--radius-sm` | `6px` | Keyboard shortcut pills (`Ctrl K`), small tags |
| `--radius-md` | `8px` | Buttons, inputs, sidebar nav items, dropdowns |
| `--radius-lg` | `12px` | Cards, modals, drawers, photo thumbnails |
| `--radius-full` | `9999px` | Status badges, area chips, avatars, floating `+` CTA |

### Shadows
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--shadow-xs` | `0 1px 2px rgba(15, 41, 34, 0.04)` | Subtle card elevation |
| `--shadow-sm` | `0 1px 3px rgba(15, 41, 34, 0.08), 0 1px 2px rgba(15, 41, 34, 0.04)` | Interactive hover cards, top bar |
| `--shadow-lg` | `0 10px 25px -5px rgba(15, 41, 34, 0.12), 0 4px 10px -2px rgba(15, 41, 34, 0.05)` | Modals, slide-over drawers, floating mobile `+` button |

### Touch Targets (`>= 44px`)
- All interactive controls (buttons, nav items, tabs, dropdown triggers, checkboxes/toggles, icon buttons) must have a minimum `44px × 44px` hit area on mobile and desktop.
- Critical field actions (e.g., `Record Vaccination`, `Add New Dog`, camera capture) use `44px–48px` height.

---

## 6. Responsive App Shells

### Desktop Shell (`>= 1024px`)
- **Full-Bleed Viewport**: Spans 100% of the browser width and height edge-to-edge (no boxed card frame around the app).
- **Left Sidebar (`256px` expanded / `72px` collapsed)**:
  - Collapsible via the sidebar toggle button in the top header left (persisted across pages). In collapsed mode, displays centered `18px` icons with tooltips and a compact `Online` dot.
  - Brand Header: PFA crest mark + `PFA Sterilization` + `v1.0` pill.
  - `OPERATIONAL` group: `Dashboard`, `Dog Directory`, `Add New Dog`, `Vaccinations Due`, `Area Directory`.
  - `ADMIN` group (hidden for `volunteer` role): `User Management`, `Area Setup & Colors`, `System Audit Log`, `Reports & Exports`.
  - Active nav item: `var(--color-primary)` (`#124E3F`) solid fill, white text & icon, `8px` radius.
  - Footer: `Online` status pill with `#16A34A` dot.
- **Top Header Bar (`64px` sticky)**:
  - Left: Sidebar collapse toggle button + Active route title / breadcrumb (`Dog Directory / DEL-ANK-001`).
  - Right: Global Search button (`Search` + `Ctrl K` badge), `EN / HI` segmented language toggle, User Avatar (`AK`) dropdown menu (shows name, role chip, Profile link, Logout).
- **Content Area**: `28px 32px` padding, fluid width within main column (no footer bar).

### Built-in Theme & Dark Mode Switcher (Production App)
- Note: The dark `F0-DESIGN PREVIEW` bar is for static prototype testing only and will **not** appear in the production app.
- In the production app, users can switch between the **3 colour presets** (`Forest #124E3F`, `Teal #0F766E`, `Ocean #075985`) and toggle **Dark Mode** (`#0B1311` canvas, `#111D1A` card surface, `#233832` borders, `#F1F5F9` primary text) from the **User Avatar Menu / Profile Settings**, persisted in `localStorage`.

### Mobile Shell (`< 1024px`, previewed at `390px`)
- **Top Bar (`56px` sticky)**: Compact PFA logo mark, active page title, compact `EN/HI` toggle, quick profile avatar (`AK`).
- **Fixed Bottom Navigation Bar (`64px` height, `z-index: 50`)**:
  - 5 slots: `Home`, `Dogs`, **Center Elevated `+` Button (`56×56px`, `#124E3F` circle, `-16px` top offset)**, `Due`, `More`.
  - `More` opens a **slide-up bottom drawer** containing `Area Directory`, `My Profile`, `Admin` links (role-filtered), and `Sign Out`.
