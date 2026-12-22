# Motion

Adapted from emilkowalski/skills (emil-design-eng, animate, choreograph, gestures, animation-performance) and jakubkrehel/skills better-motion (see `NOTICE.txt`). The MOTION dial in `references/taste.md` sets how much motion a surface gets; this file says which motion and with what values. Keep the project's motion library, tokens and curves where it has a deliberate, consistent motion language. The values below are starting points for desktop web; full-screen transitions on mobile run longer and travel farther.

## Should it animate at all

Answer in order before writing animation code:

| How often the user sees it | Decision |
| --- | --- |
| 100+ times a day, or triggered by the keyboard (shortcuts, command palette, arrow navigation, tab content) | No animation |
| Tens of times a day (hover, list navigation, frequent toggles) | Remove it, or colour or opacity only at 150ms or less. Exception: on marketing surfaces at MOTION 5 or higher, a linked card may lift about 2px and an image may zoom 1.02 to 1.03 inside its frame on hover |
| Occasionally (modals, drawers, toasts, popovers) | Standard animation |
| Rarely or once (onboarding, an empty state, a success moment) | Room for delight |

A menu opened many times a day (context menu, command menu) skips its opening animation and animates only as it closes. Then name the purpose: feedback, spatial consistency, state indication, preventing a jarring change, or explanation. "It looks nice" on something seen often is not a purpose. Data the user is reading or acting on never moves for style; a chart does not redraw from zero on every mount, and a number animates only when its value changes. Every animated state change also leaves a static cue (colour, icon or label), so motion is never the only signal.

## Easing

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);       /* enter, exit, most UI */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);   /* moving or morphing on screen */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);    /* edge-attached sheets, about 500ms */
```

- Entering or exiting: ease-out. Moving or morphing on screen: ease-in-out. Hover and colour change: `ease`. Constant motion (marquee, progress): linear. Never ease-in on UI; it delays the first movement, the moment the user watches most closely.
- Take stronger curves from easing.dev or easings.co instead of hand-rolling them.
- Springs for what imitates a physical object: a sheet opening, a shape morphing, a drag settling. In Motion write `{ type: "spring", duration: 0.3, bounce: 0 }`: 0.3 for small swaps, 0.4 for a tab indicator, 0.45 for a drawer. Bounce stays 0, except 0.1 to 0.3 at the end of a drag, where the user applied force. Colour and opacity never take a spring. Without a motion library, `cubic-bezier(0.2, 0, 0, 1)` stands in at the same duration.
- One surface shares one timing family: set it once on `MotionConfig` or one CSS custom property. A drawer that opens in 500ms and resizes in 200ms reads as two objects.

## Duration and distance

| Element | Enter |
| --- | --- |
| Press feedback | 100-160ms |
| Tooltip, small popover | 125-200ms |
| Dropdown, select, menu | 150-250ms |
| Modal, drawer, panel | 200-500ms (350-450ms is typical) |
| Toast | about 400ms |

UI animation stays under 300ms; modals, drawers, sheets and toasts are the documented exceptions. An exit runs shorter than its enter (a dropdown that opens in 250ms closes in about 150ms). Travel only far enough to show direction: 4px for a text swap, 8px for a page transition, 8-32px for dropdowns and tooltips, up to 70% of their own size for sheets and side panels.

## Entering and exiting

- Never enter from `scale(0)`; nothing in the real world appears from nothing. Tooltips and menus enter from `scale(0.96)` to `scale(0.97)` with `opacity: 0`; modals and panels from `0.98` to `0.99`, and exit to `0.99`.
- Popovers scale from their trigger, never their centre. Take `transform-origin` from the primitive's variable (`--radix-popover-content-transform-origin` and its siblings, Base UI's `--transform-origin`). Centred modals keep the centre.
- Use CSS transitions, not `@keyframes`, for anything interactive: transitions retarget from the current value when the user reverses, keyframes restart from zero. Keyframes are for what runs once or loops (spinners, marquees, a single entrance).
- Enter from hidden with `@starting-style` and `transition-behavior: allow-discrete` (fallback: a `data-mounted` attribute set after the first frame).
- Tooltips wait before the first one opens; once one is open, neighbours open instantly with no animation.
- A crossfade between two states can hide its seam with `filter: blur(2px)` during the transition. Keep blur under 20px.
- Use `clip-path: inset()` for reveals, comparison sliders and tab colour changes (duplicate the tab row, style the copy as active, and animate its clip).
- Accordions may animate a measured height (measure an inner wrapper); everything else animates `transform` and `opacity`. Colour and background transitions are fine; they repaint but do not move layout.
- Press feedback scales to `0.96` to `0.98` over about 150ms with ease-out (keep the project's value if it has one); a disabled control never scales. Use `:not(:disabled):active`, since `:enabled` never matches a link.
- Suppress transitions while switching themes (`next-themes` has `disableTransitionOnChange`).

## Interruption

- Animate from where the element is now, never from where the last animation would have ended.
- Never make the user wait: no disabled trigger, ignored click or `isAnimating` guard while something animates.
- The state changes on the click; the animation shows the state, it never decides it.
- An overlay that is closing gets `pointer-events: none` immediately, so clicks reach the page.
- Cancel stale timeouts and `animationend` handlers on every change.

## Choreography

For groups that move together (a panel and its content, a list, a hero):

1. Cast every moving element before writing timing. **Lead:** the one thing to notice; moves first and farthest. **Support:** follows with smaller, shorter motion. **Decoration:** fades only, or nothing. **Static:** everything else. Most groups shrink here: a side panel with eight items is one move; the panel slides and the items are already there. Two leads means a hierarchy problem motion cannot solve.
2. One entrance per container. Never animate a parent's entrance and also stagger its children.
3. Pairs move **together** by default (same start, same timing family). Overlap them as a **stagger** only when order carries meaning, and **sequence** them only when showing both at once would look broken.
4. Product UI staggers 30-80ms per item with the total under about 300ms, and staggers only the first handful. Marketing and first-run moments may use 100-150ms steps on 0.5-0.6s entrances. Never stagger keyboard-triggered or high-frequency UI (menu rows, command palette results, tab content).
5. Uniform stagger reads as a metronome. Vary delay and distance by importance; order follows importance, not DOM order.
6. An element that leaves stops taking space at once, so siblings close the gap while it fades: `AnimatePresence mode="popLayout"`, or `position: absolute` at its current position without a library. Swapping views in one container also uses `popLayout`.
7. Direction follows the mental model: forward moves content left, back moves it right. Pass the direction through `custom` on both `AnimatePresence` and the child so exits read the current direction.
8. Exits are simultaneous, shorter and simpler; never reverse-stagger. An exit leaves the way it entered.
9. Retriggering mid-sequence stops the in-flight animations first; give every `AnimatePresence` child a stable, unique `key`.
10. Choreography never blocks interaction: everything visible is clickable.

## Gestures

Use a library for sheets and drawers (see `references/libraries.md`); build a custom gesture only when none fits.

- **Track phase** (pointer down): position maps 1:1 to the pointer, with no easing, duration or spring. Write it through a motion value or a direct `transform` on the dragged element, never React state or a CSS variable on a parent (variables inherit and recalculate every descendant). Rubber-band past edges (`dragElastic` about 0.2) instead of stopping dead.
- **Release phase:** finish with a spring seeded with the release velocity. Dismiss on distance (about 40-50% of travel) or velocity (in Motion, `info.velocity` over about 500). Snap back fast when neither passes. Turn `dragMomentum` off when the release hands off to your own spring.
- Derive linked values (overlay opacity, page scale) from the drag value with `useTransform`, so they never drift apart.
- An element dismisses along the axis it entered on: a toast that rose from the bottom swipes down.
- Set `touch-action` on the drag surface so native scrolling does not fight the gesture. Turn transitions off while dragging (`[data-swiping] { transition: none }` in Base UI Drawer). Mark interactive children so they do not start a drag (`data-base-ui-swipe-ignore`, `data-vaul-no-drag`).
- A pure-CSS edge sheet uses `--ease-drawer` over about 500ms; a small floating drawer about 200ms with `cubic-bezier(0.165, 0.84, 0.44, 1)`.
- Hold-to-confirm runs linear while held (it shows time passing) and snaps back with a fast ease-out on release.

## Performance

- `transform` and `opacity` composite; `box-shadow`, `border-radius` and colours repaint; `width`, `height`, `top`, `left`, `margin` and `padding` relayout and move neighbours.
- Never `transition: all`; list the properties.
- Drive continuous animation with motion values (`useMotionValue`, `useTransform`) or `ref.current.style`, never React state, and keep it in small memoized client components. Never put scroll position in state or listen to `scroll` for animation; use motion's scroll values or scroll-driven CSS.
- CSS transitions keep running when the main thread is busy; Motion's `layout` animations, inertia and `useTransform` values do not.
- `will-change` only after a stutter or a 1px jump was seen, never preemptively.
- Test throttled or on a real phone; a fast laptop hides dropped frames. Review new motion again the next day.

## Reduced motion

Every animation honours `prefers-reduced-motion`. Reduced means gentler, not zero: keep opacity and colour changes, drop movement, scale, blur, bounce and momentum, and let choreographed groups appear together. Direct manipulation during a drag stays, because the user produces it. Anything that moves for more than 5 seconds gets a pause control. No state may be carried by motion alone.
