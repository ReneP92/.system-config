# Layout shift

Adapted from emilkowalski/skills fix-layout-shift (see `NOTICE.txt`). Layout shift is the bug developers miss because their machine has a warm cache, a fast connection and local fonts. Review as the user on a slow phone.

## Rules

- **Slow, cold, two widths.** Throttle to Slow 4G or slower, disable the cache, and load at 390px and 1440px. A pass without throttling proves nothing.
- **Fix the cause, never the symptom.** Every fix makes the final size known before content arrives: reserved space, explicit dimensions, matched font metrics, fixed-width numbers, a skeleton the size of the content. Hiding, fading or delaying content to mask a shift is not a fix; a fade on moving content is a slower jump.
- **Expected movement is not a shift.** Content that moves because the user just asked (opening an accordion, adding a row) is the interface responding. A response landing a second after the click and pushing content is a shift.
- **Look past load.** The shifts that cause mis-taps come later: an error pushing the submit button down, "Copied!" resizing its button, a counter going from 9 to 10, a banner sliding in above the row being clicked, the page jumping when a dialog removes the scrollbar.
- **Measure, then watch.** The Layout Instability API misses `transform` movement, shifts inside cross-origin iframes, elements that grow without moving others, and anything off screen. Watch the page load as well.

## Measure

Install this observer before page scripts run (Playwright `page.addInitScript`, or paste it into the console and reload with "Preserve log"), then read `window.__shifts` after `networkidle` plus 3 seconds:

```js
window.__shifts = [];
new PerformanceObserver((list) => {
  for (const e of list.getEntries()) {
    window.__shifts.push({
      t: Math.round(e.startTime),
      value: e.value,
      afterInput: e.hadRecentInput,
      sources: e.sources.map((s) => ({
        node: s.node?.nodeName + (s.node?.id ? "#" + s.node.id : ""),
        from: s.previousRect,
        to: s.currentRect,
      })),
    });
  }
}).observe({ type: "layout-shift", buffered: true });
```

Without automation, use the DevTools Performance panel's Layout Shifts track and the "Layout Shift Regions" rendering option, and say which findings were measured and which were inferred from code. Test with scrollbars always visible (macOS: Appearance, Show scroll bars, Always); overlay scrollbars hide a whole class of shifts from you but not from Windows users.

The report names what moved. The cause is usually something above or beside it that changed size. Group shifts by cause: twelve shifted rows on six pages are often one avatar without dimensions.

## Cause and fix

| You see | Cause | Fix |
| --- | --- | --- |
| Every page shifts a few pixels early in the load | Web font swaps over a fallback with different metrics | A fallback `@font-face` with `size-adjust` and ascent, descent and line-gap overrides generated from the real font (`next/font`, fontaine or Capsize do this; never guess the numbers) |
| Headings shift, body text does not | Display font loads late | Preload the one or two above-the-fold fonts, plus a matched fallback |
| Content below an image jumps when it loads | `<img>` without `width` and `height` | Intrinsic `width` and `height` attributes plus `height: auto; max-width: 100%`; store dimensions at upload for user images |
| Avatar slot goes from 0x0 to 32x32 | Size set only on the loaded image | Size the avatar's wrapper; the fallback uses the same box |
| Video, iframe or embed pops to its real size | Default replaced-element size, injected content | `aspect-ratio` on the element, or a wrapper `min-height` for the typical embed height |
| Inline SVG renders huge, then shrinks | No `width` and `height` attributes | Attributes on every inline SVG |
| A section appears between others after load | Block rendered only once data says it exists | Reserve its space, move it where it pushes nothing, or render it on the server |
| A small spinner becomes a tall list | Loading state much smaller than content | A skeleton at the content's size |
| Filtering or paging collapses the list and back | Data cleared while refetching | Keep previous data on screen (`placeholderData: keepPreviousData`) with a quiet pending indicator |
| `Suspense` or lazy component pops in | Fallback with no size | A fallback at the content's size |
| Table columns reflow when rows arrive or sort | Auto table layout | `table-layout: fixed` with explicit column widths, `tabular-nums` on numbers |
| Rows grow slightly when real content replaces the skeleton | Skeleton bar sized to font size, not line height | Bars inside a box of the full line height; better, render the real component in a loading state |
| The list grows or shrinks on load | Skeleton count differs from the data | Skeleton count from the page size |
| Text beside a number jitters as it updates | Proportional digits | `font-variant-numeric: tabular-nums` |
| A count from 9 to 10 pushes neighbours | The string gets longer | `min-width` in `ch` for the realistic maximum, or place it where growth pushes nothing |
| A button resizes when its label changes (Save, Saving...) | Width follows the current label | Stack every label in one grid cell (`display: inline-grid`, children `grid-area: 1 / 1`) and hide inactive ones with `visibility: hidden` |
| A button resizes when a spinner replaces its label | Spinner narrower than the text | Keep the label with `visibility: hidden` and lay the spinner over it |
| Text shifts when it turns bold on hover or selection | Bold is wider | Reserve the bold width with a hidden bold `::after` copy (`content: attr(data-text)`, `display: block`, `height: 0`, `overflow: hidden`, `visibility: hidden`) |
| A card or tab nudges 1-2px on hover or focus | Border only in that state | A transparent border in every state, or `box-shadow` or `outline` |
| The submit button moves when an error appears | Error inserted into the flow | Reserve one line under each input, or show errors where they push nothing |
| A toast or "new version" bar pushes content | Rendered in the flow | Fixed-position overlay |
| The page shifts by about 15px when it becomes scrollable or a dialog opens | Scrollbar appears or is removed | `scrollbar-gutter: stable` on `html` (check fixed headers too) |
| Full-height sections resize while scrolling on a phone | `dvh` tracks the collapsing toolbar | `svh` for layout heights; `dvh` only for full-screen overlays and app shells |
| The page shifts sideways by the scrollbar width | `100vw` includes the scrollbar | `width: 100%` |
| Header shows "Sign in", then swaps to an avatar | Auth read only on the client | Read the session on the server, or a placeholder at the signed-in size |
| Sidebar or theme swaps after load | State in `localStorage`, theme resolved on the client | Store it in a cookie and read it on the server; a blocking head script sets `data-theme` before paint |
| Mobile layout renders, then desktop | `useMediaQuery` defaults on the server | CSS media queries for layout; JS only for behaviour |
| A component renders nothing, then appears | `if (!mounted) return null` | Render the server-safe version at the same size |
| Content being read moves when items load above it | Insertion above the viewport | Do not insert above the reader: show a "3 new posts" pill and insert on click |
| A `#section` link lands in the wrong place | Late content above the target, sticky header | Reserve space above, and `scroll-margin-top` for sticky headers |
| An ad, chat widget or consent manager pushes content | Third-party content in the flow | Reserve its size, or a fixed overlay |
| Neighbours move during an animation | Animating `height`, `width`, `top`, `margin` or `padding` | `transform` and `opacity`, unless the neighbours should move (an accordion the user opened) |
| A sticky header changes height when it sticks | Header resizes on scroll | Keep its in-flow height constant; scale contents with `transform` |

## Report

One row per cause, worst first, with severity:

- **Mis-tap:** an interactive element moves while it is tappable.
- **Jump:** visible content moves with nothing the user did to explain it.
- **Jitter:** small or repeated movement, such as text width changing as a number updates.

Each row names where (route and width), what moved and when, the cause, and the fix with `file:line`. Shifts whose cause is outside the code (a third-party embed, an unpredictable backend) go in a separate list with what reduces them. When fixes were made, reload under the same throttling and confirm each shift is gone and no new one appeared.
