---
name: design-review
description: Audit visual and interaction quality of an implemented web interface. Use for design polish, visual QA, inconsistent spacing or typography, responsive layout problems, layout shift, worst-case data, motion quality, accessibility and interaction-state reviews. Supports fixes when requested, with before/after evidence.
license: MIT
---

# Visual and interaction review

Read repository instructions, existing design guidance, tokens and shared components. Identify the requested page or journey; use changed UI paths when a diff is the target. Preserve the product's visual language: a deliberate, consistent project choice is a preference, not a finding, and the same detail done two ways in one project is. Review by default; repair when asked to polish/fix or when `--fix` is supplied. `--report-only` and Plan/read-only modes prohibit edits.

## Capture the baseline

Before any test that changes data or triggers a transaction, verify where its effects land. Use isolated fixtures in a local or designated test environment. If isolation is unavailable, report that path as unverified and continue with non-mutating checks.

Open the actual interface with available browser tools and record viewport, route and state. Inspect a representative desktop and narrow viewport plus important loading, empty, error, disabled, focused and populated states. Use screenshots for visible defects and console/network evidence for interaction failures.

If the interface cannot run or browser access is unavailable, report that limitation. Source inspection or a supplied screenshot can support a limited review, not a claim that live interactions and responsive layouts were tested.

## When the target is a diff

Read the removed lines as well as the added ones. A change can silently drop a signal:

| Removed | What to check |
| --- | --- |
| `aria-*`, `role=`, `alt=`, `<label`, `htmlFor` | The control or region lost its accessible name, description or association |
| `<button>`, `<a>`, `<nav>`, `<ul>` replaced by `div` or `span` | Keyboard and screen-reader behaviour traded for styling |
| `:focus-visible`, `outline`, `tabindex` | Keyboard users lost the focus indicator or the tab order |
| `prefers-reduced-motion`, `prefers-contrast` | The user's system preference is now ignored |
| Logical properties replaced by `left`/`right`, `lang=`, `dir=` | Direction or language handling dropped |
| `text-wrap`, `line-clamp`, `overflow-wrap`, `tabular-nums` | Wrapping, truncation or numeral alignment changed |
| A token replaced by a literal value | The value left the system |

A removal is fine when the added lines carry an equivalent, such as `aria-label` replaced by `aria-labelledby` or `outline` replaced by a `:focus-visible` ring. Check that the change is complete: every state, sibling control and translation entry it should touch. Mark each finding Introduced (this change caused it), Regression (this change broke something that worked) or Pre-existing (present before and untouched); judge by cause, not by which lines it sits on.

For a redesign, confirm the protected contracts survived unless the brief changed them: routes, slugs and anchors, primary navigation labels, the logo and identity assets, form field names, order and submission behaviour, legal, consent, privacy and pricing copy, analytics events, test selectors and experiment IDs, existing accessibility wins, public component APIs and persisted-state keys, and real user content.

## Audit

- **Hierarchy:** follow `references/visual-critique.md` for reading order, grouping, density and comparison with the brief or supplied reference.
- **Typography:** consistent scale, weights, line height, line length, wrapping and text truncation.
- **Layout:** spacing rhythm, alignment, consistent gutters, container width, overflow and responsive transitions. For layout across widths, follow `references/responsive-sweep.md`, which includes a sweep script for sideways overflow.
- **Components:** consistent controls, icons, borders, radii, surfaces and token usage; reuse existing components where their behavior fits. Back "one system" findings with the counts from `references/system-census.md`.
- **Accessibility:** follow `references/accessibility.md` for keyboard and assistive technology checks, contrast and display preferences.
- **Interactions:** exercise relevant transitions and recovery with `references/interaction-states.md`. Check touch targets and follow `references/layout-shift.md` for load and interaction shifts.
- **Data:** feed worst-case values through the data boundary and check what breaks, following `references/worst-case-data.md`.
- **Motion:** whether each animation earns its place, interrupts cleanly and stays smooth, following `references/motion-review.md`.
- **Visual specificity:** identify decorative clutter or inconsistent styling with concrete evidence. Do not replace the project's identity with generic gradients, cards or a fashionable redesign.

The checklists for these lenses live in the references, not here. Before reviewing a lens that has a reference, read that reference and follow it; a lens reviewed without it is reported as partially reviewed. Skip lenses the request and the interface do not call for, and name them as not reviewed. The references use their own labels; map them onto the severities below (Broken, Mis-tap and Jump are usually HIGH or MEDIUM; Awkward, Ugly, Fragile and Jitter are usually MEDIUM or LOW), and any escalation trigger is HIGH whatever a reference calls it.

## Rank by user impact

- **HIGH:** blocks a task, misleads, hides content or controls, risks data loss, or is a repeated systemic failure.
- **MEDIUM:** meaningfully harms comprehension, efficiency, adaptability or consistency.
- **LOW:** isolated polish with limited task impact.

These are HIGH on sight, never averaged down because the surface is minor: an interactive control with no accessible name; a keyboard-reachable control with no visible focus indicator; a path reachable by pointer but not keyboard; motion or autoplay that ignores `prefers-reduced-motion`; content or a control clipped, overlapped or unreachable at 320px or 200% zoom; a text contrast pair that fails its ratio; meaning carried by colour alone; a destructive action with no confirmation, undo or distinct treatment; truncated content with no way to the full value; content past a scroll edge or disclosure with no visible cue; an error with no way to recover; a semantic colour used against its meaning; a state change carried by motion alone.

Describe the actual mismatch rather than giving arbitrary design scores. Be precise about small defects: a repeated alignment or spacing error can materially harm polish. One root cause is one finding, with every confirmed location in the same row. Report at most 15 findings, HIGH-on-sight items exempt from the cap; never pad toward it. In a diff review, the cap and the verdict count Introduced and Regression findings only; Pre-existing ones are listed separately. When several fixes would work, propose the earliest that does: delete, use the platform, reuse what the project has, correct the value, and only then add something new.

## Fix and recheck when authorized

Trace the rendered element to authored source. Prefer fixing a shared component or token when the defect is genuinely shared, and inspect its other consumers. Never hand-edit generated stylesheets or changelogs. Avoid unrelated redesigns: a remedy that needs a new design (a table becoming cards, a new navigation pattern) goes to the user.

Reopen the same route, viewport and state after each coherent repair. Compare before/after screenshots and recheck keyboard and responsive behavior. Use functional regression tests where behavior changed; pure visual fixes may be verified with browser evidence. A CSS edit alone is not proof of visual improvement.

## Report

Do not commit or publish automatically. Return:

1. **Scope and coverage:** what was reviewed, then a table of lens, evidence inspected and result (`Clear`, a finding count, `Not reviewed` with the reason, or `Not verified`).
2. **Findings:** one table ordered by severity, then reach: Severity | Area | Location | Before | After | Why. Location is `path:line` or the exact route, width and state. Before and After show the current implementation and a concrete replacement ("accent chroma 0.25 competes with the error colour; reduce to 0.18", not "colours are off"). For diff reviews, add a Status column (Introduced, Regression, Pre-existing).
3. **Kept:** what already works and should not be touched.
4. **Changes and evidence:** fixes made, if any, with before/after screenshots, and the viewports and states checked.
5. **Verdict, when asked or when reviewing a change:** `Block` while any HIGH finding remains (in a diff review, any HIGH Introduced or Regression finding), otherwise `Approve`, naming every lens not reviewed. A change whose only findings are Pre-existing is an `Approve`.

Stop speculative repairs if the interface cannot be reverified.
