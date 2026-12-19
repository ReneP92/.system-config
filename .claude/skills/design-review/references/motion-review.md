# Motion review

Adapted from emilkowalski/skills (review-animations, interrupt-ui, remove-animations, animation-performance) and jakubkrehel/skills better-motion (see `NOTICE.txt`). Paths here are relative to the skill folder. The build-side rules, with values, live in `../frontend-craft/references/motion.md`; judge against those and against the project's own consistent motion language. A deliberate, consistent project value is a preference, not a finding. The same detail done two ways in one project is a finding.

## Find the motion

Search for `transition`, `animation`, `@keyframes`, `animate-`, `motion.`, `animate={`, `whileInView`, `whileHover`, `AnimatePresence`, `layout`, `stagger`, `infinite`, `IntersectionObserver`, `onAnimationEnd`, `onTransitionEnd`, `isAnimating` and `transition: all`. List everything that opens, closes, moves or switches: dialogs, menus, popovers, drawers, toasts, accordions, tabs and toggles.

## Does it earn its place

Walk each animation through this gate and record the branch that decided it:

1. Triggered by the keyboard (shortcut, command palette, arrow navigation)? **Delete.**
2. Seen 100 or more times a day (core navigation, tab switches, list rows, in-app route changes)? **Delete.**
3. On data the user is reading or acting on (charts, tables, dashboards), re-running on mount or refresh? **Delete**, unless it shows a real change in value after a user action.
4. No nameable purpose (feedback, spatial consistency, state indication, preventing a jarring change, explanation)? **Delete**, unless it is a rare first-time moment such as onboarding or a success state.
5. Seen tens of times a day (hover, frequent toggles)? **Reduce** to colour or opacity, 150ms or less. A hover lift of about 2px or an image zoom of 1.02 to 1.03 on a marketing surface at MOTION 5 or higher is allowed.
6. Over budget (UI over 300ms outside modals, drawers, sheets and toasts, a stagger over 80ms per item or 300ms total, or a slide where a fade carries the meaning)? **Reduce.**

Marketing pages get more latitude: one hero entrance and an explanatory animation can stay, but a scroll reveal on every section still fails. An infinite loop on a persistent element runs once or stops. A spinner or shimmer on work that resolves in under 300ms reads as a glitch.

## Interrupt it

Slow the animations down to see the jump, then repeat at full speed:

- Close it while it opens, and open it while it closes, at about 30% and 70% of the duration.
- Toggle it five times in a second. It must end in the state of the last click.
- Switch to a third tab before the second settles.
- Press Escape halfway. It closes and focus returns to the trigger.
- Click the page behind an overlay while it closes. The click must go through.
- Grab a drawer while it moves, then let go. It follows the finger and keeps its speed.

The rules: animate from where the element is now; never make the user wait (no disabled trigger, ignored click or queued click); the state changes on the click, not when the animation ends.

| What you see | Cause | Fix |
| --- | --- | --- |
| It jumps to fully open, then closes | `@keyframes` always start from their first frame | A CSS transition between two states, with `@starting-style` or a `data-mounted` attribute for the entry |
| It restarts from zero on every click | A changing `key`, or `initial` reapplied | Keep the element mounted and change its state |
| Clicks do nothing until it finishes | An `isAnimating` guard or a disabled trigger | Delete the guard |
| New content waits for the old to leave | `AnimatePresence mode="wait"` | `mode="popLayout"` or `"sync"` |
| The page stays blocked after closing | The overlay catches clicks while fading out | `pointer-events: none` as soon as closing starts |
| It vanishes or sticks after quick toggles | A stale timeout or `animationend` still fires | Cancel it on every change and check the current state before unmounting |
| A drawer stops dead when grabbed or released | A fixed duration starting from zero speed | A spring that starts from the current position and velocity |

Keyframes are fine for what cannot be reversed: spinners, marquees, a one-time entrance. Prefer the component library's own mechanism first (Base UI's `data-starting-style` and `data-ending-style`; Motion continues from the current value).

## Watch it slowly

In Chrome's Animations panel replay at 10% and scrub. From a script, run this right after triggering the change (it reaches only animations that exist at that moment):

```js
document.getAnimations().forEach((a) => { a.playbackRate = 0.1; });
```

`getAnimations()` misses values a library drives from JavaScript, such as Motion's `x` and `scale`. Multiply the `MotionConfig` transition duration by 10 for the review and restore it afterwards.

| Symptom at a tenth of the speed | Usual cause |
| --- | --- |
| Content appears or vanishes at once while its container still moves | Mounted and unmounted with no fade of its own |
| Content is clipped while the container grows | Content added before the container has room |
| An empty gap sits in the container before it finishes shrinking | Content removed before the container closes |
| The element jumps 1-2px on the first or last frame | A layer promoted and dropped (`will-change` toggling) |
| A popover grows from its centre while anchored to a trigger | No `transform-origin` from the trigger |
| A shared element fades partway through its move | Its `layoutId` element has `initial` or `exit` props |
| Height snaps on the first open and animates after | The first measurement was 0 |

## When it stutters

Check in this order: what properties animate, whether the main thread is busy, whether React re-renders every frame, whether the cost grows with content size, and blur radius.

- **Cost tiers:** `transform` and `opacity` only composite; `box-shadow`, `border-radius`, `color` and `background` repaint; `width`, `height`, `top`, `left`, `margin` and `padding` relayout and move neighbours. Swap layout properties for `translate()` and `scale()`.
- **Frame budget:** 16.7ms at 60Hz, 8ms at 120Hz. A fast laptop proves nothing; test throttled or on a real phone.
- **React:** drive continuous values with motion values or `ref.current.style`, not state. A CSS variable on a parent that drives a child's transform recalculates style for every descendant; set the transform on the element itself.
- **Blur** stays under 20px. `will-change` comes last, only after a stutter or a 1px jump was seen.
- Motion's `layout` animations, inertia and `useTransform` values run on the main thread; CSS transitions keep running when it is busy.

## Removing motion safely

Before deleting an animation, check for:

- **Hidden start states:** `initial={{ opacity: 0 }}`, `animation-fill-mode: forwards` from `opacity: 0`, or a reveal class waiting for an observer. Remove the start state with the animation, or the element stays invisible.
- **Code that waits:** `onAnimationEnd`, `transitionend`, `onExitComplete` and timeouts sized to a duration. Move what they did to the moment of closing.
- **A layout animation masking a jump:** removing Motion's `layout` prop can expose a layout shift. Keep it and report the shift.
- **Focus timed after motion**, and **tests** that wait for animation classes or durations.

Then delete what the removal orphaned: unreferenced `@keyframes` and animation tokens, `motion.div` with no motion props left, empty `AnimatePresence` wrappers, unused variants and imports.

## Findings

Write each motion finding as Before, After and Why, with `file:line`. Propose fixes in this order and take the earliest that works: delete, reduce, fix the easing, fix the origin, make it interruptible, move it to the compositor, make the exit faster than the enter, polish, and finally accessibility and cohesion. Reduced motion is checked on every finding: movement collapses to opacity or nothing, and no state is carried by motion alone.
