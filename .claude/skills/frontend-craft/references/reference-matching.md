# Match a visual reference

Distinguish a fidelity target from inspiration. For inspiration, name the specific traits to carry over. In report-only or read-only work, describe discrepancies and proposed corrections without making edits. For a match:

1. Record the frame or crop, viewport in CSS pixels, device scale, theme, locale, scroll position and UI state when known. A 2x export is not a double-width viewport. Mark estimates.
2. Inspect available design values and source components first. Map container edges, grid, gaps, type metrics, radii, borders, colors and assets to existing tokens. Identify missing fonts or assets rather than silently substituting them.
3. Render the same content and state at the target viewport. Wait for fonts, images and transitions to settle. Compare side by side or overlay at the same scale without stretching. Compare a crop only against the corresponding region.
4. Correct the largest shared discrepancy first: container geometry, then font metrics and line breaks, spacing, optical alignment, icon weight and surface details. Recapture after each pass. A one-line wrap difference can explain every offset below it.
5. Verify narrower and wider layouts separately. Keep accessible controls and responsive behavior even when a static frame omits them. Report intentional departures, inferred behavior and remaining mismatches. If the source or browser is unavailable, state which comparisons were impossible.
