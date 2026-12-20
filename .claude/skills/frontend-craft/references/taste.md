# Taste rules

Adapted from taste-skill, jakubkrehel/skills and garden-skills (see `NOTICE.txt`). These rules shape new surfaces and fill gaps in an existing design system; they never override a system the product already has. A deliberate, consistent project convention is a preference, not a defect. A user's explicit request beats any rule here.

## Dials

Each dial runs from 1 to 10. Every layout, motion and density decision below is gated by them.

**VARIANCE** (layout symmetry)
- 1-3: symmetric 12-column grid, centred content, equal padding.
- 4-7: offsets and overlap, mixed image aspect ratios, left-aligned headings over centred data.
- 8-10: asymmetric grids (`2fr 1fr 1fr`), masonry, large deliberate empty zones.
- From 4 up, the layout must collapse to a single column where the content stops fitting on a phone. Nothing may scroll horizontally at 320px.

**MOTION** (animation intensity)
- 1-3: no automatic animation; hover and press states only.
- 4-7: CSS transitions on transform and opacity, short cascades on load.
- 8-10: choreographed scroll and layout animation with `motion` or scroll-driven CSS. Never `window.addEventListener('scroll')` or scroll position in React state.

**DENSITY** (information per screen)
- 1-3: airy, large section gaps, few elements per view.
- 4-7: normal app spacing.
- 8-10: compact padding, no card boxes, 1px dividers, monospaced or `tabular-nums` figures.

**Inference** from the user's words:

| Signal | VARIANCE | MOTION | DENSITY |
| --- | --- | --- | --- |
| minimalist, clean, calm, editorial, Linear-style | 5-6 | 3-4 | 2-3 |
| premium consumer, Apple-like, luxury, brand | 7-8 | 5-7 | 3-4 |
| playful, experimental, agency, Awwwards | 9-10 | 8-10 | 3-4 |
| landing page, portfolio, marketing site | 7-9 | 6-8 | 3-5 |
| trust-first, public sector, regulated, accessibility-critical | 3-4 | 2-3 | 4-5 |
| redesign that preserves | existing, 1 point at most | existing, 1 point at most | match existing |
| redesign that overhauls | existing +2 | existing +2 | match existing |

**Presets:**

| Use case | VARIANCE | MOTION | DENSITY |
| --- | --- | --- | --- |
| App UI: dashboard, admin, internal tool | 3 | 3 | 7 |
| App UI: settings, forms, onboarding | 3 | 3 | 5 |
| SaaS landing | 7 | 6 | 4 |
| Agency or creative landing | 9 | 8 | 3 |
| Developer portfolio | 6 | 5 | 4 |
| Editorial or blog | 6 | 4 | 3 |
| Public-sector service | 3 | 2 | 5 |

When dials conflict, accessibility constraints win over every aesthetic dial, and high VARIANCE with high DENSITY keeps a stable navigation and grid and concentrates the experiment in one layer.

## Anti-defaults

These are the statistical defaults that make UI look machine-made. Do not reach for them without a reason from the design read:

- Purple or blue "AI" gradients, neon glows, gradient text on large headings.
- A centred hero over a dark mesh background (banned outright when VARIANCE is above 4).
- A row of three equal feature cards.
- Glassmorphism everywhere; infinite micro-animations on everything.
- Inter with slate-900 as the whole identity.
- An unmodified shadcn/ui theme.

## Page patterns

Failure modes that show up across whole pages. Each is a strong default with exceptions; detect it, then repair it. Report only the ones that matter in the result.

**Marketing and multi-section pages**
- **One offer, one audience, one primary action.** The first screen states the outcome for the audience, one primary call to action and one proof signal. The primary action is visible in the first viewport and display text never clips.
- **Repeated section formula.** The same small eyebrow, headline and paragraph stack in most sections reads as a template. Remove low-information labels and vary hierarchy with a lead sentence, image, number or quote. Exception: manuals and deliberately indexed editorial systems.
- **Zigzag monotony.** Three or more consecutive left and right image-text splits, where mirroring is the only difference. Break the run with a full-width proof point, a comparison, a diagram or a focused text section.
- **Split-header filler.** A large left headline beside a small floating right paragraph that communicates nothing by being split. Stack it, or give the second column a real visual, action or evidence role.
- **CTA drift.** "Get started", "Try free" and "Create account" leading to the same place. One intent gets one label, unless the outcomes genuinely differ.
- **Bento without rhythm.** Every cell needs content and a compositional role. No blank filler cells or arbitrary spans.
- **Cardification.** Every paragraph, metric and icon in its own rounded box. Group with space, alignment and dividers; use a surface only when grouping, selection or elevation means something.
- **Repeated spectacle.** Several marquees, pinned chapters or ambient loops on one page. Keep one signature moment and quiet the rest.

**Product UI**
- **Marketing styling on operational screens.** Giant headlines, excess whitespace and cinematic cards on dashboards slow scanning. Raise density, stabilise the grid and put task state first.
- **Decorative data visualisation.** Gradients, 3D, shadows or animation that obscure comparison. Label data directly instead of through a legend, keep gridlines faint, colour by meaning, and give an accessible alternative.
- **Happy-path-only components.** Only the populated success state exists. Add the loading, empty, error, permission, disabled and overflow states.

## Typography

- Start with one family or a display and text pair. Choose for brand, legibility, language coverage and available weights. A serif can fit a reading app; dense controls need clear shapes at small sizes.
- Try a 1.3 heading scale for spacious layouts. In dense UI, distinguish levels with weight, spacing and contrast. Check real line breaks before tightening display tracking.
- Body text 16px or larger, lines capped near 65ch. Nothing under 13px, and no weight below 400 under 18px.
- Line height by role: display about 1.1, headings 1.2 to 1.3, body 1.5 to 1.6. Any text that wraps to three or more lines needs at least 1.4.
- `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs; never balance a paragraph.
- Input, select and textarea text is at least 16px on phones, or iOS zooms the page on focus; `text-base sm:text-sm` or a `(pointer: coarse)` override keeps a smaller desktop size.
- Use `tabular-nums` for figures that change or align in columns. Prefer `font-weight` and `font-variant-numeric` to raw `font-variation-settings` and `font-feature-settings`.
- Set `lang` on the document, `dir` where the language needs it, and wrap user values of unknown direction in `<bdi>`.
- Sentence case everywhere. No tracked all-caps labels.
- Typographic punctuation in copy: curly quotes, an en dash for ranges, `…` for an ellipsis. Never an em dash.

## Spacing and layout

- Use a 4/8-based scale (4, 8, 12, 16, 24, 32, 48, 64, 96, 128) and consistent gutters. No arbitrary one-off values.
- The gap between groups is at least twice the gap inside one. Group with space first, then a shared surface, then a line.
- Keep left and right content edges equal and aligned across sections.
- Use CSS Grid for structure instead of flex percentage math such as `calc(33% - 1rem)`. Write fluid tracks as `minmax(0, 1fr)`.
- Fixed-size items in a flex row get `shrink-0` (icons, avatars, checkboxes); their text sibling gets `min-w-0`, without which ellipsis never triggers.
- Never give a text container a fixed height; size it with `min-height` and `max-width`, because translated strings grow.
- Breakpoints come from the content: keep the layout until it stops fitting, then collapse. Never add a breakpoint at a device width. Prefer container queries for component-level adaptation.
- Heights: `svh` for heroes and full-height sections, `dvh` only for app shells and full-screen overlays, never `100vh` or `h-screen`. Use `width: 100%`, never `100vw`, which includes the scrollbar.
- Use logical properties (`ms-`, `pe-`, `text-start`) so layouts mirror in right-to-left languages; mirror only direction-bound icons.
- Sticky headers set `scroll-padding-block-start` to their height so anchors and focused fields land below them.
- Content past a scroll edge or behind a disclosure needs a visible cue: a peek of the next item or a named control ("Show 12 more").
- Use cards only when elevation communicates hierarchy; otherwise group with spacing, `divide-y` or a single top border. Tint any elevation shadow toward the background.
- Nest boxes two deep at most. Nested radii are concentric: the outer radius equals the inner radius plus the padding between them.
- Do not use z-index outside real layers (sticky navigation, overlays, modals).

## Color

- Start with neutral surfaces, near-black ink and one action accent. Add color where the brand, grouping or data requires it. Keep action and status meanings distinguishable in every theme.
- Define tokens in OKLCH through the shadcn theme variables, in two layers: primitives (the ramps) and semantic tokens (surface, text, border, accent, status) that alias them. Components use semantic tokens only, never a primitive such as `bg-blue-600`, so a rebrand changes only the primitives.
- One hue means one thing across the interface. Status hues sit at least 15 degrees of OKLCH hue away from the accent; otherwise give the destructive action a distinct treatment.
- Check contrast as rendered, in every theme: 4.5:1 for body text, 3:1 for large text, UI boundaries and the focus ring against every colour next to it. Text on a translucent or blurred surface is measured against what is actually behind it, or moved onto a solid token. To fix contrast, change lightness first.
- Support dark mode through tokens, not by duplicating components, with one switching mechanism. Dark mode is not the light ramp reversed: lower the accent's chroma and re-measure every pair.
- Gradients interpolate `in oklab`; use `in oklch` only when a two-hue gradient turns gray in the middle.
- Declare the sRGB value first and any P3 value inside `@media (color-gamut: p3)`.
- Honour `prefers-contrast: more` and `prefers-reduced-transparency` with solid, higher-contrast fallbacks.

## Components and forms

- Prefer a clear primary action per task. Independent tasks may have their own actions; read-only views may need none. Reuse button styles consistently.
- One radius scale (for example sharp 4/6/8 for developer and finance tools, soft 8/12/20 by default), assigned by component role and applied everywhere.
- Labels sit above inputs, errors below, helper text in between. Never use a placeholder as the label; a placeholder shows an example in the field's format.
- Keep submit enabled and validate on submit; disabled-until-valid hides why it is disabled. On error set `aria-invalid`, link the message with `aria-describedby`, focus the first invalid field, and never signal an error with a red border alone. Use `novalidate` when rendering your own messages.
- Keep a pending submit's label and announce progress. Use native `disabled` for unavailable controls. When focus must stay on the button, use `aria-disabled="true"` with explicit styling and block pointer, keyboard and implicit submissions in code. Guard the form handler against duplicate requests.
- Give fields `autocomplete` tokens and the right `inputmode`; never block paste.
- Targets are at least 24 by 24 CSS pixels (WCAG 2.5.8). Aim for 44 by 44 on touch and 40 by 40 on desktop where density allows; extend a small control's hit area with a pseudo-element rather than growing it.
- Visible focus ring: 2px with a 2px offset, at 3:1 against adjacent colours; use `:focus-visible`, never a bare `outline: none`.
- Loading uses skeletons shaped like the content, not a lone spinner. Empty states say how to fill them.
- One icon set. Icons use `currentColor`, outline by default and filled for the active state, sized about 1 to 1.25em inline, with stroke following the text weight beside them: about 1.5px next to regular (400) text, 2px next to medium and semibold, 2.5px next to bold (with Lucide, set `strokeWidth` and `absoluteStrokeWidth` so the number means rendered pixels). Lucide is shadcn's default and fine; Phosphor is the alternative. Never emojis in UI, copy or alt text.
- Images get a 1px inset outline of black or white at about 10% alpha so they do not bleed into a matching background.

## Motion

Values, choreography, gestures and performance rules live in `references/motion.md`. The essentials:

- How often something is seen decides whether it moves: keyboard-triggered and 100-times-a-day interactions do not animate.
- Animate `transform` and `opacity` (plus `clip-path`, small blur and measured accordion heights); never `transition: all` or layout properties.
- Ease-out for enter and exit, never ease-in; UI under 300ms except modals, drawers and toasts; exits faster than enters.
- Hover lift and image zoom only from MOTION 5; app UI hover is a colour or opacity change. Hover sits behind `(hover: hover) and (pointer: fine)`.
- Every animation honours `prefers-reduced-motion`, and no state is carried by motion alone. Do not fade in every section on scroll, parallax text or hijack scrolling.

## Copy and content

- Headings contain a noun and say what the thing is. The first screen of a marketing page states what is offered and one concrete fact.
- Buttons are a verb plus an object ("Create invoice"), never "Learn more", "Discover" or "Click here". At most two actions in a hero. Link text makes sense out of context.
- Ban filler: elevate, unlock, unleash, empower, seamless, effortless, cutting-edge, next-gen, world-class, revolutionary, leverage, robust, powerful, supercharge, game-changer, "in today's fast-paced world".
- Prefer undo to confirmation for frequent, reversible actions. A confirmation's title names the action and the object ("Delete 3 invoices?"), never "Are you sure?". Deleting an account, workspace or repository asks the user to type its name.
- Status copy is parallel and plain: "Saving changes…" then "Changes saved". No "successfully" and no "Please".
- Errors say what happened and how to fix it, next to the field ("Upload failed. The file is over 20 MB.").
- A toggle's label names what it turns on.
- Never concatenate translated fragments; one message per sentence. Format plurals, numbers, dates and lists with `Intl` (`PluralRules`, `NumberFormat`, `DateTimeFormat`, `ListFormat`). Relative times switch to an absolute date after about a week.
- Never invent stats, testimonials, customer logos, security badges or quotes. No "Acme", "Nexus" or "John Doe" placeholders and no suspiciously round numbers such as 99.99%; use realistic, clearly marked sample data, or an honest labelled gap.
- No em dashes, exclamation marks or emojis in UI copy.
- No decorative tells: section-number eyebrows (`001 / Capabilities`), version labels in the hero, decorative status dots, scroll cues, locale or weather strips, fake product UI built from styled divs.

## Pre-flight

- Design read and dials stated, and the result matches them.
- Mobile collapse holds at 390px and 320px and at 200% zoom with no horizontal scroll.
- Applicable states and transitions were exercised with real or representative data and worst-case fixtures.
- Keyboard path works and the focus ring is visible.
- Reduced motion respected; no layout shift on load or interaction.
- One system: buttons, cards, radii, icons and tokens are consistent; no default-state registry components remain.
- Copy passes the filler and placeholder bans.
