# Mobile web

Adapted from emilkowalski/skills mobile-native and jakubkrehel/skills (see `NOTICE.txt`). These are the tells that make a web app feel like a website on a phone. Almost every fix is one declaration or meta tag; reach for JavaScript last. Apply each where its reason applies, not globally out of habit.

Desktop device emulation reproduces none of sticky hover, tap delay, rubber-banding, safe areas or the input zoom. Test on a phone when one is available (open the dev server by local IP, inspect with Safari Web Inspector or Chrome remote debugging), and say which fixes were verified on hardware and which only from code.

## Capability, not device

Gate by what the input can do, with media queries: `(hover: hover) and (pointer: fine)`, `(pointer: coarse)`, `env()`. Never branch on the user agent or on screen width to guess at touch. Touch and mouse are not exclusive: tablets with trackpads and laptops with touchscreens need both at once.

## Viewport and safe areas

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
```

- Never `user-scalable=no` or `maximum-scale=1`; disabling zoom is an accessibility failure. The zoom they were hiding comes from small input text (below).
- `viewport-fit=cover` lets the page paint under the notch and home indicator; pad content back with `env(safe-area-inset-*)` on fixed headers, bottom bars, toasts and sheets (`padding-bottom: calc(1rem + env(safe-area-inset-bottom))`). Without the meta tag every inset is `0px`.
- Heights: `svh` for heroes and layout heights (stable, never cut off), `dvh` for app shells and full-screen overlays that should track the toolbar, never `100vh` (it is the largest viewport and hides content under the toolbar).
- `interactive-widget=resizes-content` makes the on-screen keyboard resize the layout in Android Chrome. Elsewhere, including iOS Safari, the keyboard resizes only the visual viewport, so keep a bottom action in stable chrome rather than pinned to the layout viewport's bottom.

## Inputs

- Input, textarea and select text is at least 16px, or iOS zooms the page on focus and never zooms back. Keep a smaller desktop size with `text-base sm:text-sm` or a `(pointer: coarse)` override.
- Set the keyboard per field: `inputmode="numeric"` for codes, `"decimal"` for amounts, `type="email"` and `type="tel"`, `autocapitalize="none"` and `autocorrect="off"` on usernames and codes, `enterkeyhint` ("search", "send", "next"), and the right `autocomplete` token (`one-time-code`, `email`, `new-password`).

## Touch feedback

- Gate every hover style behind `@media (hover: hover) and (pointer: fine)`; touch otherwise leaves `:hover` stuck after a tap. Tailwind v4's `hover:` variant compiles to `(hover: hover)` only, so add `(pointer: fine)` with a custom variant where coarse pointers that claim hover matter.
- Remove the tap flash once (`html { -webkit-tap-highlight-color: transparent; }`), then give every tappable element its own `:active` state, since that was its only feedback.
- `touch-action: manipulation` on buttons and links removes the double-tap zoom delay. Show feedback on press (`:active`, or `pointerdown` in JavaScript), not on `click`, which fires when the finger leaves.
- Targets are at least 24 by 24 CSS pixels (WCAG 2.5.8); aim for 44 by 44 on touch. Enlarge a small visual target with an invisible `::before` hit area instead of growing the layout.
- `user-select: none` (with `-webkit-user-select`) and `-webkit-touch-callout: none` on controls such as buttons, tabs, chips and drag handles, so a long press does not select the label. Never on `body`: people copy addresses, error messages and order numbers.

## Scrolling and gestures

- `overscroll-behavior: none` on `html, body` for app-like screens with their own scroll containers, and `overscroll-behavior: contain` on inner scrollers (sheets, chat lists, overlays) so scroll does not chain to the page. Never a `touchmove` listener with `preventDefault()`.
- Prefer a native `overflow-x` carousel with `scroll-snap` over a JavaScript slider; it needs no `touch-action`, and `pan-y` on it would stop the horizontal swipe.
- A gesture you drive from JavaScript tells the browser which axis it owns: `touch-action: pan-y` on a JS-driven horizontal carousel (the page keeps vertical scrolling), `pan-x` on a vertical drag handle, `none` only on a custom two-axis drag surface.

## Theme

```html
<meta name="theme-color" content="#f7f7f5" media="(prefers-color-scheme: light)" />
<meta name="theme-color" content="#111113" media="(prefers-color-scheme: dark)" />
```

Use the colour at the top of the page, as a hex value, one per scheme, and set `color-scheme: light dark` (or the single scheme the product supports) so form controls and scrollbars match. A PWA manifest's `theme_color` should agree.
