# Unslop — Frontend Craft & Design Guide

> Based on [unslop](https://heydamir.design/unslop) by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), licensed under CC BY 4.0.
> Skill installed at: `C:\Users\MSI\.gemini\config\skills\unslop\SKILL.md`

---

## Core Principle
Keep chrome quiet and put richness into one or two moments of real product content (like a dog status/photo card, area color badge, or sterilization trend chart). Avoid AI-template tells: purple gradients, glowing borders, gradient text, emoji labels, `New ✨` badges, uppercase tracked labels (`STATUS`), pulsing dots, and arbitrary spacing.

---

## 1. Set Direction Before Coding (5 Lines)
Before building or redesigning a screen, define:
1. **Product**: What it does and for whom in one plain sentence.
2. **Character**: 2–3 concrete words (e.g. `calm, exact, field-ready` — never `modern, sleek, minimal, premium`).
3. **World**: The physical/operational world it belongs to (e.g., field clinic clipboard, municipal map tags, medical intake log).
4. **Moments**: 1–2 focal areas with rich color/material (e.g., dog photo + area color tag, sterilization progress chart).
5. **Signature**: One consistent detail (e.g., the area color swatch pill on every dog code like `CTR-0001`).

---

## 2. The 9 Passes (In Order)
1. **Spacing**: Strict `4px` grid (`4, 8, 12, 16, 20, 24, 32`). Consistent row heights, aligned columns, no arbitrary `mt-[13px]` values.
2. **Color**: One neutral ramp for backgrounds, surfaces, borders (hairlines at 6–10% opacity), and 3 text roles (primary, secondary, muted). One accent in chrome; semantic colors only for real status; zero hue gradients or glows.
3. **Icons**: Single line-icon set (e.g. `lucide-react`), uniform `16px`/`18px` size and `1.5` stroke, inheriting text color. No decorative emojis.
4. **Copy**: Plain, specific labels (`Search`, not `Search anything...`), sentence case, no exclamation marks or hype words, no trailing periods on labels/buttons/headings.
5. **Type**: One UI font + optional monospace for dog codes (`CTR-0001`), dates, and numbers (`tabular-nums`). Weights `400` and `500` (`600` max); hierarchy via size and color, not heavy bolding.
6. **Layout**: Clear visual grouping, scannable tables/cards, mobile-first usability for field volunteers, desktop clarity for admins.
7. **Details**: Consistent radii, crisp focus rings, deliberate empty/loading/error states.
8. **Visuals**: Real product previews, clean photo framing (`object-cover`), accurate area color indicators.
9. **Motion**: Subtle, purposeful transitions only; no gratuitous pulsing or bouncing.
