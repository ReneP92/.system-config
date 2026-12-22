# System census

Adapted from jakubkrehel/skills explain-interface (see `NOTICE.txt`). Use it to back "one system" findings with numbers instead of impressions: how many font sizes, spacing values, radii, shadows and transitions the rendered page actually uses, and how often each one appears.

Run this function in the page with the browser tool's evaluate call. It returns everything in one object:

```js
() => {
  const tally = () => new Map();
  const add = (map, key) => map.set(key, (map.get(key) ?? 0) + 1);
  const sorted = (map) => [...map].sort((a, b) => b[1] - a[1]);
  const type = tally(), space = tally(), radius = tally(), shadow = tally(), motion = tally();
  for (const el of document.querySelectorAll("body *")) {
    const s = getComputedStyle(el);
    if (!el.children.length && el.textContent?.trim()) {
      add(type, `${parseFloat(s.fontSize)}px w${s.fontWeight} lh ${s.lineHeight} ls ${s.letterSpacing}`);
    }
    for (const p of ["paddingTop", "paddingLeft", "marginTop", "marginLeft", "rowGap", "columnGap"]) {
      const v = parseFloat(s[p]);
      if (v > 0) add(space, v);
    }
    if (s.borderRadius !== "0px") add(radius, s.borderRadius);
    if (s.boxShadow !== "none") add(shadow, s.boxShadow);
    if (s.transitionDuration !== "0s") {
      add(motion, `${s.transitionProperty} ${s.transitionDuration} ${s.transitionTimingFunction}`);
    }
  }
  const tokens = {}, unreadable = [];
  const walk = (rules) => {
    for (const r of rules ?? []) {
      if (r.media && !matchMedia(r.media.mediaText).matches) continue;
      if (r.selectorText && document.documentElement.matches(r.selectorText)) {
        for (const prop of r.style) {
          if (prop.startsWith("--")) {
            tokens[prop] = getComputedStyle(document.documentElement).getPropertyValue(prop).trim();
          }
        }
      }
      if (r.cssRules) walk(r.cssRules);
    }
  };
  for (const sheet of document.styleSheets) {
    try { walk(sheet.cssRules); } catch { unreadable.push(sheet.href); }
  }
  return {
    type: sorted(type),
    space: [...space].sort((a, b) => a[0] - b[0]),
    radius: sorted(radius),
    shadow: sorted(shadow),
    motion: sorted(motion),
    tokenCount: Object.keys(tokens).length,
    tokens,
    unreadable,
  };
}
```

How to read it:

- **Type:** sorted by use, so body text usually comes first and one-off sizes last. A consistent ratio between neighbouring sizes is a scale; scattered values are hard-coded sizes.
- **Space:** find the base unit that divides most values. Values off the unit are candidates for findings. Compare the gap between groups with the gap inside one; between-group space should be at least twice the inner gap.
- **Radius and shadow:** a few values reused everywhere is a shared scale. Many values used once or twice is drift.
- **Motion:** `all` in the property column is `transition: all`. Several durations or curves for the same kind of element is inconsistency.
- **Tokens:** custom properties defined on the root, with their resolved values. Re-run after toggling the theme: tokens whose value changes are the semantic layer, the rest are primitives.
- **Unreadable:** cross-origin stylesheets throw on `cssRules`, so they are listed instead of silently skipped. Read them from source or name them as unread; a census that skipped the main stylesheet describes the wrong page.

The census reads one state at one width. Re-run it at 375px to see what is fluid, and tab to a control to see its `:focus-visible` styles, which a page at rest never shows. Counts are evidence of consistency; whether a scale was designed deliberately is an inference.
