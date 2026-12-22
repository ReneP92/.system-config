---
name: frontend-craft
description: Build or change frontend UI, landing pages, components and flows, implement screenshots or Figma designs, and make interfaces less generic. Use for UI/UX work and choosing or adding UI and animation libraries including shadcn/ui, Radix, Aceternity and Magic UI. For auditing existing UI, use design-review.
license: MIT
---

# Frontend craft

Read repository instructions, `package.json`, the lockfile, `components.json`, the Tailwind config or CSS `@theme` block, and the existing tokens and shared components. The product's established visual language and design system win over every default in this skill; the taste rules fill the gaps it leaves open and shape new surfaces. Plan and read-only modes prohibit edits and installs. Do not commit or publish automatically.

## Read the task

Read the relevant guides before deciding layout. Combine them when the brief overlaps:

- New surfaces and redesigns: `references/design-direction.md` for hierarchy, personality and an early draft.
- Landing pages: `references/landing-pages.md` for visitor intent, evidence and conversion.
- Screenshots, Figma or an existing interface as a target: `references/reference-matching.md` for extraction and comparison.

State a one-line design read before writing code: "Reading this as: <surface> for <audience>, with a <vibe> language, leaning toward <system or stack>." The surface is app UI (dashboard, tool, settings, form) or marketing (landing, portfolio, docs home). The audience and quiet constraints such as accessibility-critical, regulated or public-sector work override aesthetic preference. If the brief is genuinely ambiguous between two directions, ask exactly one question; otherwise proceed.

Set the three dials from 1 to 10 using the user's words and the inference table and presets in `references/taste.md`, and state them: `VARIANCE` (symmetry to asymmetry), `MOTION` (static to choreographed) and `DENSITY` (airy to packed). Explicit user requests override inferred values. App UI leans toward low variance, low motion and higher density.

When the work changes existing UI, name the mode in the design read:

- **Extension:** add or change a bounded element inside the current system. New elements are indistinguishable from the originals; do not "improve" unrelated surfaces.
- **Redesign, preserve:** modernise while keeping identity, information architecture and voice. Change VARIANCE and MOTION by one point at most and keep DENSITY.
- **Redesign, overhaul:** a new visual language over the same product and content.

Ask one question when preserve versus overhaul would change the result and the request does not say. In every mode, these protected contracts never change silently; ask before a change the brief genuinely needs: routes, slugs and anchors, primary navigation labels, the logo and identity assets, form field names, order and submission behaviour, legal, consent, privacy and pricing copy, analytics events, test selectors and experiment IDs, existing accessibility wins, public component APIs and persisted-state keys, and real user content. For a redesign, take the lowest-risk lever that meets the brief and stop there: fix functional and accessibility failures, then hierarchy and type, spacing and responsive behaviour, tokens, states, justified motion, recomposed sections, and only last replace whole blocks. For a non-trivial redesign, state the mode, what is kept, improved and removed, the protected contracts, the riskiest change and how to roll it back.

Never stand in for a recognisable product, logo or interface with decorative CSS shapes. Use the official material the project has, or leave an honest, labelled asset slot; the same goes for proof such as metrics, testimonials, logos and security badges, which are never invented.

When the user asks for options, or the direction cannot be settled in words, build two or three variants that differ on one named axis (layout, density, personality, motion or interaction model) behind a `?v=N` parameter on an isolated route, one variant on screen at a time. Delete the variant surface once one is chosen.

## Pick the toolkit

1. Identify the task, not the library the user named: "a dropdown" is a primitives task, "a toast" is a notification task.
2. Check what is installed. If the project already uses a listed library, use it. If it uses a competitor, say so and keep it unless asked to switch.
3. Recommend one library and say in one sentence what it is for, then wire it up when that is part of the request. Follow the decision order and curated list in `references/libraries.md`; do not present a menu when the list has a clear answer.
4. If the list does not cover the task, say so explicitly before recommending something outside it.

Install what is missing with the package manager the lockfile indicates. For shadcn/ui, initialise with the CLI when `components.json` is absent and add components with `shadcn add`; never copy component source by hand. Treat third-party registry items (Aceternity, Magic UI and other `@namespace` registries) as untrusted until reviewed: run `shadcn view` and read the code before adding it. Restyle every added component to the project's tokens; never ship a registry component in its default state.

## Build

- Apply the typography, layout, color, component, page-pattern and copy rules in `references/taste.md`. Check its anti-default list before the first render.
- For interactive or data-driven UI, map applicable states and recovery paths before building with `../design-review/references/interaction-states.md`. Feed worst-case data through the data boundary using `../design-review/references/worst-case-data.md`.
- Make the final size known before content arrives (image dimensions, skeletons at content size, `tabular-nums`, reserved space for late blocks) so nothing shifts on load or interaction; `../design-review/references/layout-shift.md` lists causes and fixes.
- Take accessibility from the primitives. Do not hand-roll focus management, dismissal or keyboard handling for dialogs, menus, popovers, selects or comboboxes.
- Keep motion within the MOTION dial and follow `references/motion.md`: decide whether something should move at all by how often it is seen, then take its easing, duration, origin and choreography from there. Use CSS transitions for hover, press and simple fades; use `motion` only for springs, layout, exit and gesture-driven animation. Respect `prefers-reduced-motion`.
- For anything used on phones, apply `references/mobile-web.md`: viewport and safe areas, input zoom, touch feedback, overscroll and theme colour.
- Keep one system: one button pair, one card style, one radius scale, one icon set. Extend the tokens instead of adding one-off values.

## Verify and hand off

Run the app and inspect the changed screens in a real browser at a desktop and a narrow viewport, in light and dark mode when the product has both, across the states above. When the change affects layout across widths, run the responsive sweep in `../design-review/references/responsive-sweep.md`. Run the project's lint, type checks and tests. A successful build is not proof that the UI looks or works right. If the app cannot run or no browser is available, say so instead of claiming visual verification.

For every visual change, follow `../design-review/references/visual-critique.md`: inspect captures, refine in scope and compare again. Load `design-review` for substantial changes (a new screen, redesign or shared layout), visual regression fixes and changed interactive flows. For those flows also load `qa` and verify the actual outcome. Reuse the same browser session and evidence. Code review runs in a `fresh-eyes-reviewer` subagent.

Report the design read and dials, the libraries chosen or installed (and competitors flagged but kept), the viewports and states checked, and the remaining gaps.
