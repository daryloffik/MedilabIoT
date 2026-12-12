---
name: MediLab IoT
description: Light clinical telemonitoring dashboard
colors:
  primary: "#006194"
  info: "#e0f2fe"
  info-foreground: "#003351"
  info-solid: "#0284c7"
  success: "#ccfbf1"
  success-foreground: "#115e59"
  success-solid: "#0d9488"
  warning: "#fef3c7"
  warning-foreground: "#78350f"
  warning-solid: "#f59e0b"
  destructive: "#ba1a1a"
  background: "#f8fafc"
  card: "#ffffff"
  muted: "#f1f5f9"
  border: "#e2e8f0"
  foreground: "#0f172a"
  muted-foreground: "#475569"
  subtle-foreground: "#64748b"
typography:
  headline:
    fontFamily: "Plus Jakarta Sans, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
  title:
    fontFamily: "Plus Jakarta Sans, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
  label:
    fontFamily: "Inter, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
  data:
    fontFamily: "Source Code Pro, monospace"
    fontSize: "0.8125rem"
rounded:
  sm: "4.8px"
  md: "6.4px"
  lg: "8px"
  xl: "11.2px"
---

# Design System: MediLab IoT

## Overview

A calm, light, flat clinical dashboard. White surfaces on a cool off-white page, one deep blue
for actions, and color reserved for the state of a patient or a device. UI copy is in French.
Light and dark themes. Only light was designed; dark is derived from it.

## Colors

Token values live in `src/style.css` (`:root` light, `.dark` dark; the values above are light). Use the tokens (`bg-success`, `text-primary`), never raw hex
or Tailwind palette classes such as `bg-teal-100`.

| Role | Tokens | Use for |
| --- | --- | --- |
| Action | `primary` | Primary buttons, logo, key live value |
| Selection / progress | `info`, `info-foreground`, `info-solid` | Active nav and step, live scan, focus ring, progress fill |
| OK | `success`, `success-foreground`, `success-solid` | Online, connected, validated, dose taken, normal reading |
| Pending / late | `warning`, `warning-foreground`, `warning-solid` | Dose due or late, waiting |
| Anomaly | `danger`, `danger-foreground`, `danger-solid` | Soft alert banners, "to check" status, abnormal reading |
| Action danger | `destructive` | Alert counts, errors, destructive actions |
| Charts | `chart-1` (blue), `chart-2` (teal) | One measure per chart |
| Surfaces | `background`, `card`, `muted`, `border` | Page, panels, insets and table heads, dividers |
| Text | `foreground`, `muted-foreground`, `subtle-foreground` | Main, secondary, captions on white only |

**The State Rule.** Green, amber and red mean something about a patient or device. Never decorate with them.

**The Pairing Rule.** Text on a tint uses its own foreground (`bg-success text-success-foreground`).
`*-solid` colors are for dots, borders and fills, not small text.

**The Not-Color-Alone Rule.** Every status also has a word or an icon.

**The One Measure Rule.** `chart-1` and `chart-2` are too close to share a plot, and no chart has two
y-axes. Put each measure in its own chart.

## Typography

Plus Jakarta Sans for headings and large values, Inter for everything else, Source Code Pro for
hardware identifiers (RFID UID, device ID, timestamps).

## Elevation & Depth

Flat. Separation comes from 1px borders and tonal surfaces; no shadows on cards, buttons or inputs.

## Shapes

Base radius 0.5rem. Cards use `rounded-xl`, controls `rounded-md`, badges are full pills.

## Components

The login screen is the one brand surface: a framed split card with a blue mesh panel
(`bg-brand-mesh`), filled 48px fields and larger radii. Do not carry these into the app pages.

shadcn-vue in `src/components/ui`, previewed at `/test`. Local changes to keep if a component is
re-added: Badge `success`/`warning`/`info`/`neutral`/`danger`, Alert `info`/`muted`/`warning`/`danger`, raised active Tab, state-tinted Stepper,
filled Input, tinted table head, no shadows.

## Do's and Don'ts

- Do use `Badge` variants for status instead of custom pills.
- Do use Tabler icons (`@tabler/icons-vue`).
- Don't add raw hex values in components.
- Don't import from `@unovis/vue` directly; use its subpaths (`@unovis/vue/components/line`). The full
  package breaks the Vite dev server on Windows.
