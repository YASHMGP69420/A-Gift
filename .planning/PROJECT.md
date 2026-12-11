# Sipra Mohanty — Editorial Model Showcase & Birthday-Mode Portfolio

## What This Is

A modern, responsive, single-page personal portfolio and model showcase for **Sipra Mohanty** built with React, Vite, and Tailwind CSS, featuring date-based mode switching anchored to her birthday (**January 7 / `01/07`**). On regular days it operates as a sleek, reduced-bio, high-contrast brutalist & kinetic portfolio showcasing her multiple hero looks, projects, photo gallery, and contacts; on `01/07` (or via `?preview=birthday` / a discreet footer toggle) it expands into a refined, editorial Birthday Mode with celebratory hero copy, subtle confetti, expanded personal tribute content, and an interactive "Make a Wish / Blow Out the Candles" 3D/motion surprise.

## Core Value

Deliver an Awwwards-caliber, editorial model & project showcase whose visual palette dynamically adapts in real time to the dominant dress colors of Sipra's auto-switching (2s) hero portraits, while seamlessly transforming between a lean portfolio on regular days and an elevated, non-childish birthday celebration on `01/07`.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] **Date-Based Mode Switching (`01/07`):** Check user's local date (`new Date()`); activate Birthday Mode on Month `01`, Day `07`, Regular Mode on all other days, plus `?preview=birthday` URL param and a discreet footer preview toggle.
- [ ] **Multi-Look Hero with 2s Auto-Switch & Live Dress-Color Extraction:** Hero portrait cycles through multiple looks every 2 seconds (with pause/manual look selection support) and extracts the dominant/accent colors from the active hero image via Canvas to dynamically update site-wide CSS custom properties (`--accent-primary`, `--accent-secondary`, etc.).
- [ ] **Mode-Adaptive Content Density:** Regular Mode keeps personal/birthday bio minimal while maintaining full visual impact (headline: "Sipra Mohanty", subtle live countdown to Jan 7); Birthday Mode expands personal tribute content, triggers a refined confetti/particle moment, and unlocks the interactive surprise.
- [ ] **Editorial React Bits & Reference-Grade Motion:** Implement high-contrast brutalist/kinetic typography (`SplitText`, `BlurText`, `ScrollVelocity`, `VariableProximity`), atmospheric professional React Bits background (`Silk`/`Grainient`/`Threads` tinted by dress colors), Lenis inertia smooth scroll, GSAP ScrollTrigger choreography, custom magnetic cursor, and 3D `TiltedCard`/liquid-glass interactions.
- [ ] **Scroll, Hover & Touch Interactivity:** Full pointer hover effects (magnetic links, 3D perspective tilt, specular sheen, cursor state labels) and mobile/touch parity (touch-drag spatial gallery, tap-to-open project case study drawer, touch-friendly candle interaction).
- [ ] **Core Page Sections:**
  - Hero Section (dynamic headline, 2s multi-look portrait switcher, live countdown in Regular Mode)
  - Projects Showcase (interactive cards/case studies with placeholder-ready data file for user to populate later)
  - Interactive Photo Gallery / Lookbook (responsive/spatial layout with dates, captions, hover/touch reveals)
  - Interactive Surprise in Birthday Mode ("Make a Wish / Blow Out the Candles" 3D/motion moment)
  - Contacts Section & Discreet Preview Toggle Footer
- [ ] **Clean Data & Asset Config:** Central, clearly commented data/config files with clean placeholder image URLs and project entries so Sipra can swap in her own photos, projects, and contact links effortlessly.

### Out of Scope

- Childish or kitschy birthday visuals (cartoon balloons, comic fonts, clashing party clipart) — all celebration elements must remain editorial and luxury-grade.
- Backend database or server-side CMS — all content lives in clean, typed client-side config/data modules for static deployment.
- Multi-page routing — strictly a cohesive single-page narrative experience with modal/drawer case-study views.

## Context

- **Design Benchmarks (strictly anchored):**
  - `pivenilya.com` — Dark cinematic atmosphere, narrative scroll choreography (GSAP + Lenis), custom cursor feedback, varied-aspect-ratio case studies.
  - `leandropuca.it` — Luxury editorial grid discipline, high-contrast typography, intentional restrained motion.
  - `askane.agency` — Interactive draggable/spatial showcase patterns, liquid-glass/refractive hover lens, subtle particle/WebGL craft.
  - `DavidHDev/react-bits` — Modular React + Tailwind kinetic typography, `TiltedCard`, `Magnet`, and atmospheric WebGL/Canvas backgrounds.
- **Tech Stack:** React + Vite + Tailwind CSS (TypeScript), GSAP + Lenis, Canvas color extraction, React Bits components.
- **Placeholder Strategy:** Projects details will be provided later by the user; build with realistic, well-commented placeholder case studies and portrait/gallery image slots.

## Constraints

- **Visual Professionalism**: Every section, including Birthday Mode and React Bits backgrounds, must feel editorial, high-contrast, and refined — never childish.
- **Performance & Accessibility**: Smooth 60fps animations on desktop and mobile; respect `prefers-reduced-motion` and provide touch equivalents for all hover-only interactions.
- **Zero-Backend Static Ready**: Must build cleanly via Vite to static assets with no required server runtime.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Personal portfolio + model showcase with `01/07` Birthday Mode | Blends everyday portfolio utility with a special birthday experience for Sipra Mohanty | — Pending |
| React + Vite + Tailwind CSS | Enables React Bits components, GSAP/Lenis, 3D/WebGL backgrounds, and modular state | — Pending |
| High-contrast brutalist & kinetic typography | Matches user's "crazy model showcase" goal and the 4 reference benchmarks | — Pending |
| 2-second auto-switching hero looks with live dominant dress-color extraction | Creates an unmistakable, fashion-editorial signature where the UI palette mirrors each outfit | — Pending |
| Reduced personal bio on regular days; expanded tribute + "Blow Out the Candles" on `01/07` | Keeps the portfolio sharp and professional year-round while making her birthday feel unforgettable | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-12-11 after initialization*
