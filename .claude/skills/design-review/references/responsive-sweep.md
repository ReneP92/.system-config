# Responsive sweep

Adapted from jakubkrehel/skills viewport-audit (see `NOTICE.txt`). Use it when a review covers layout across widths, or when a fix touches a layout that other widths share.

## Findings are seen, not predicted

With a browser, a finding is something seen in a screenshot at a named width. A fixed width such as `w-[480px]` in the source is a reason to look at 320px, not a finding by itself.

- **Broken:** a person cannot read or reach something. It runs past the edge, is clipped, sits under other content, or disappears in the band between two breakpoints.
- **Awkward:** everything works, but a person would notice. A button label wraps, a column holds one word per line, the last card sits alone on its row, or half of a wide window stays empty. Name what a person sees; "feels tight" names nothing.

A route that holds at every width is a result. Change nothing there and say so.

## Routes, states and widths

1. List the routes from the router or the pages directory, one URL per template, using the entry with the longest content. Then add the states one click away: the navigation menu at every width that shows a menu button, each dialog, drawer and popover, tables and lists with real rows, and any cookie bar (with it showing, then dismissed).
2. Audit routes behind a sign-in with the session the project documents for development. Without one, audit the public routes and list the rest as not looked at. Never guess credentials or submit a form that writes data.
3. Take the breakpoints from the project's own styles: media queries, the theme or framework config, and the responsive variants used in markup. A breakpoint nothing uses is left out. A media query in `rem` or `em` counts at 16px; a container query in `rem` counts at the real root font size.
4. The widths are 320, 390, each breakpoint and 1px below it, 1920, and one landscape phone at 844 by 390. Heights: 844 for a phone, 1024 for a tablet, 800 for a desktop, 1080 at 1920. 320 stays in the list whatever the project claims to support, because WCAG reflow requires it.

## Sweep, then look

Run the sweep script (`scripts/sweep.mjs`) on every route first. It finds sideways overflow at every width on a 40px grid and names the deepest element at fault, so it tells you where to look first. Overflow often breaks mid-band, where no breakpoint sits (a `clamp()`, a wrapping grid, a long unbreakable string).

```sh
# From the project root, so the project's own Playwright resolves.
node <design-review>/scripts/sweep.mjs http://localhost:3000 / /pricing /blog/longest-post --at 639,640,767,768
```

`<design-review>` is this skill's folder. `--at` adds exact breakpoint widths to the grid and `--step` changes the grid spacing. Output reads like:

```text
/pricing root font size 16px
/pricing 360 scrolls 424px sideways
/pricing   table.min-w-\[720px\] spans 16 to 736
/pricing   div.\@container.card crosses 384px between 640 and 680
/pricing fails at 320 to 640 (worst 320)
```

Limits of the script, by design:

- It needs the `playwright` package itself resolvable from the project root (`@playwright/test` alone may not be, for example under pnpm). Install nothing to run it; without Playwright, load `scripts/measure.js` into the page with the browser tool you have, call `__viewportAudit.settle()` once, then `__viewportAudit.measure()` after each resize, narrowest first.
- It has no sign-in, theme or click-state handling. Open a hidden state by hand, then call `__viewportAudit.measure()`.
- It loads each route once and resizes in place, so code that reads the width at mount is not re-run. Load each route fresh at each width for screenshots.
- It exits 0 even when routes fail, so it cannot gate CI unmodified. Read its output.
- An element line is a lead, not a verdict. A drawer parked off screen shows up too.
- A pass says nothing about awkward findings. Always look at both ends of every band.

On a big app, look at one route per layout at every width, and at the rest at 320px, the widest width, the first, worst and last width of each failing run, and both sides of each container crossing. Name the widths you skipped.

## What to look for

**Broken** (a finding unless the last column applies):

| What you see | Not a finding when |
| --- | --- |
| An element runs past the viewport edge and the page scrolls sideways | It is decoration meant to bleed |
| A fixed layer (dialog, drawer) holds content no scroll can reach | Never |
| A band shows fewer navigation controls than the bands on both sides | The band has another route to the same links |
| A box hides part of its text with no ellipsis or clamp | It is a carousel or a collapsed panel |
| Text leaves a box that has a visible border or fill | Never |
| Text or controls draw over each other, or two fixed layers collide | The overlap is designed, such as a badge on a button |
| An image draws at a different aspect ratio from its source | Never. Use `object-fit: cover` and say what the crop hides |

Name the deepest element that forces the width; one child often stretches its parent. A root with `overflow-x: hidden` can still be broken: content is cut off instead of scrollable, which is worse. Compare the root's `scrollWidth` with its `clientWidth`.

**Awkward** (becomes a finding when the condition holds):

| What you see | Becomes a finding when |
| --- | --- |
| A button, tab or nav label wraps, or a nav row wraps | It looks broken or pushes neighbours out of line |
| About one word per line | The column could be wider at that width |
| The last grid row holds a single item | It looks like a mistake beside full rows |
| Running text passes 75 characters per line | It is long-form with no measure cap |
| A button or input spans most of a desktop window | Nothing in its content needs the width |
| Fixed and sticky bars take about a third of the viewport height | On a phone, upright or landscape |
| A control smaller than 24 by 24 CSS pixels | At a touch width with no WCAG 2.5.8 exception |
| Text sits behind an ellipsis or clamp | Nothing leads to the full value |
| A box scrolls sideways inside the page | Nothing shows there is more |
| A sidebar sits beside the content on a phone | The content is left a narrow strip |
| A heading fills a phone screen, or shrinks to body size | Its size is the desktop one or comes from a viewport unit |
| A line break splits a pair (price and unit, icon and label) | The pair fits on one line at that width |
| Something is centred at one width and left aligned at the next | Nothing in the content explains the switch |

Compare neighbours across each breakpoint: a layout cramped on the wide side or sparse on the narrow side has its breakpoint in the wrong place. A screenshot shows the page at rest, so open what a hover reveals; touch has no hover.

## Repair, never redesign

Fix when the remedy is a constraint: let text wrap, cap a width, let a track shrink (`minmax(0, 1fr)`, `min-w-0`), give a table its own scroll container with a visible cue, stack what sat side by side, or move a breakpoint to where the content stops fitting. Reusing a pattern the project already has at another width counts.

Report and leave it when the remedy is a new design. A table that needs to become cards, a band that needs a drawer or tab bar, or a different wide-screen composition is the user's decision.

These hide a finding and repair nothing. Never use them as a fix:

- `overflow-x: hidden` on the root or a page wrapper.
- `display: none` on content or a control the narrow layout has no room for.
- Smaller text, `zoom` or `transform: scale()` to make content fit.
- `maximum-scale=1` or `user-scalable=no` in the viewport meta.
- A new breakpoint at a device width instead of where the content stops fitting.

Fix the shared component once, not each page. After fixing, rerun the sweep on every route the changed files render: a fix at 390 can break 1280. Take the before screenshot while the finding is still broken, outlined in red, and the after screenshot at the same width and state, outlined in green.

## Regression test

When the project already has `@playwright/test`, leave one overflow test per fixed route and width, in the project's own test setup. Install nothing otherwise; name the routes and widths in the report instead.

```ts
import { expect, test } from "@playwright/test";

const fixed = [{ route: "/pricing", widths: [320, 390, 640], selectors: ["main > table"] }];

for (const { route, widths, selectors } of fixed) {
  for (const width of widths) {
    test(`${route} fits at ${width}px`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const { sideways, outside } = await page.evaluate((list) => {
        const edge = document.documentElement.clientWidth;
        const past = (el: Element) => {
          const r = el.getBoundingClientRect();
          return r.left < -0.5 || r.right > edge + 0.5;
        };
        return {
          sideways: document.documentElement.scrollWidth - edge,
          outside: list.filter((s) => [...document.querySelectorAll(s)].some(past)),
        };
      }, selectors);
      expect(sideways).toBe(0);
      expect(outside).toEqual([]);
    });
  }
}
```

Run it once with the fix in and see it pass. Where stashing the fix is cheap, run it once without the fix to see it fail.

## Without a browser

Search the routes' markup and styles for declarations that stop a layout from adapting. Each hit is a place to do the arithmetic, never a finding by itself:

| Pattern | Why |
| --- | --- |
| A fixed `width` or `min-width` in px (`w-[480px]`, `min-w-[720px]`) | Wider than the space left at 320px |
| `white-space: nowrap` on text of unknown length | Cannot wrap |
| A flex row without `flex-wrap`, or children with `flex-shrink: 0` | Children keep their size and run past the edge |
| A grid with a fixed column count and no narrower variant | Columns shrink until content has no room |
| `<table>` or `<pre>` with no scrolling ancestor | Cannot shrink below its content |
| `position: fixed` or `absolute` with a fixed size | A dialog or menu larger than a small screen |
| One element hidden from one breakpoint and its replacement shown from another | Neither shows in the band between them |
| `100vw` | Includes the scrollbar; use `100%` |

A finding is **certain** only when the source alone proves it: declared lengths (padding, gaps, fixed widths) add up to more than the available width; two declarations contradict each other; or text that cannot wrap is over 30% too wide (estimate half the font size per character). Everything closer is a **lead**: report it with the route, width and what to look for. Fix only certain findings, and say nothing was rendered.
