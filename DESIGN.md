# JodGym UI/UX Design Skill (Anti-AI-Slop Guidelines)

You are designing **JodGym** (จดยิม), a consumer-grade, mobile-first fitness and nutrition tracker built for real people using one hand inside a gym. Follow these rules strictly on EVERY screen and component.

## 1. Anti-Patterns (Strictly Forbidden)
- **NO generic "AI dark dashboard" colors:** Never use neon Tailwind green (`#22c55e`, `border-green-*`), purple gradients, or glowing borders.
- **NO boxy nested cards:** Do not wrap cards inside bordered cards. Use flat surface elevation and whitespace instead.
- **NO dev/technical jargon in UI copy:** Never show words like `(Offline-First)`, `(Quick Start)`, `Progressive Overload & Macro`, `LocalStorage`, or `ในเครื่อง • ผูก Cloud` to users.
- **NO stretched desktop layout:** On desktop/tablet viewports, frame the app as a centered mobile shell (`max-w-[430px] mx-auto min-h-dvh border-x border-white/5`).

## 2. Visual System & Elevation
- **Aesthetic Reference:** Hevy, Strong, Apple Fitness, MacroFactor.
- **Color Palette:**
  - App Canvas: `#09090B` (Deep neutral charcoal, not harsh pure `#000000`)
  - Surface / Card: `#18181B` (Elevated neutral — zero colored border)
  - Surface Pressed / Input: `#27272A`
  - Hairline Divider: `rgba(255, 255, 255, 0.06)` (`border-white/5`)
  - Text Primary: `#FAFAFA`
  - Text Secondary: `#A1A1AA`
  - Primary Action (CTA): High-contrast Monochrome (`#FFFFFF` background, `#09090B` text)
  - Single Restrained Accent: `#FF5C00` (Burnt Orange) — used ONLY for active tab indicator, live timer progress, and PR / Overload highlights. (Alternatively swap to `#D4FF00` Electric Lime if explicitly requested, never both.)
  - Semantic Status (subtle tinted pill, not solid neon):
    - Overloaded / PR: `bg-emerald-500/15 text-emerald-400`
    - Maintained: `bg-amber-500/15 text-amber-400`
    - Regressed: `bg-rose-500/15 text-rose-400`

## 3. Typography & Numbers
- Headings: Tight tracking (`tracking-tight`), bold (`font-semibold` or `font-bold`), clean hierarchy.
- **Mandatory `tabular-nums`:** Apply `tabular-nums` to ALL weights, reps, sets, volume, e1RM, calories, macros, and countdown timers so digits never jitter during updates.
- Line height and spacing: Generous breathing room (`p-4` or `px-5`, `gap-3` / `gap-4`).

## 4. Mobile Ergonomics & Safe Areas
- Minimum tap target: **`44px × 44px`** (`min-h-[44px]`) for all interactive buttons, checkboxes, and set rows (thumb-friendly while sweaty/resting).
- Respect iOS/Android safe areas: `pt-[env(safe-area-inset-top)]` and `pb-[env(safe-area-inset-bottom)]`.
- Bottom Navigation Bar: Fixed inside the mobile shell (`max-w-[430px] mx-auto`), frosted dark backdrop (`bg-[#09090B]/85 backdrop-blur-md border-t border-white/5`), 4 crisp tabs max (`ซ้อม`, `โภชนาการ`, `สถิติ`, `ตั้งค่า`).

## 5. Natural Consumer Copywriting (Thai + Gym English)
Keep labels ultra-short, motivating, and natural:
- App Header: Just `JodGym` (left) + minimal subtle status dot or profile icon (right).
- Main CTA: `เริ่มซ้อม` (instead of `เริ่มซ้อมทันที (Quick Start)`).
- Routine rows: Stacked list items with right chevrons (`Push`, `Pull`, `Legs`, `Upper / Full`) — clean, spacious, single line.
- Workout logging columns: `SET` | `ก่อนหน้า` | `KG` | `REPS` | `✓`
- Rest timer: Large centered tabular countdown (`01:30`) with `-15s`, `+15s`, `ข้าม`.

## 6. Addendum: Visual Reference & Theming (added 2026-12-18)
Reference: a light, bank-style "Cards" screen (soft off-white canvas, one dark textured hero card, a segmented icon action row, a soft rounded list with circular icons, a floating dark pill CTA). This takes priority over the flat-only wording above where they differ.
- **Hero card**: one dark textured card per screen (charcoal gradient + faint diagonal lines + very soft `#FF5C00` glow). No neon green.
- **Surfaces**: soft translucent "glass" panels (`.glass`), `rounded-3xl`, no colored borders. Lists use dividers/spacing, never boxes inside boxes.
- **Action row**: one panel with equal-width icon + label tiles separated by hairlines.
- **List rows**: circular icon on the left, title + secondary line, value on the right, optional chevron.
- **Primary CTA**: floating pill above the tab bar (`bg-primary text-primary-foreground rounded-full`).
- **Themes**: Light (default), Dark, or follow system. Chosen in ตั้งค่า → ธีม. Never hardcode hex/`white` in components; use tokens (`bg-background`, `bg-card`, `bg-fill/10`, `text-muted-foreground`, `text-primary-foreground`). Status text uses `text-X-600 dark:text-X-400`.
