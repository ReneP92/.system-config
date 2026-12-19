# Worst-case data

Adapted from emilkowalski/skills break-ui and jakubkrehel/skills break (see `NOTICE.txt`). A component shown only with tidy demo data has not been tested. Feed it the values real users produce and look for what breaks. `frontend-craft` uses this file while building; `design-review` uses it while auditing.

## Rules

- **Plausible or schema-backed, never random.** Each value is a realistic example or the actual limit from the validation schema, database column or API contract. When no limit exists, that is a finding: say "no limit found" and test something long but believable.
- **Change the data, not the component.** The worst case enters through the same boundary the demo data uses: the fixture, mock, props, seeded cache or API stub. Never edit markup or CSS to produce a break.
- **One dataset, many failures.** Spread failures across the first rows, as real data does: row 1 has the long name, row 2 the long email, row 3 the one-letter name.
- **Dev only.** A worst-case toggle (`?data=worst`, or extra positions such as Empty, One and 1,000 rows) never ships to production. Keep the fixture afterwards as the regression case when the project wants it.
- **Report before fixing** when a break has more than one right answer (truncate or wrap, hide an empty role or show a placeholder).

## Map the values

List every value the component renders with its source, type, limit and whether it is optional, including the ones people forget: header counts, relative timestamps, badge text, data-driven button labels, tooltips, avatar images, and the length of the list itself. Look up limits in the validation schema (Zod, Yup, Valibot), migrations, API types and `maxLength`. A 50-character input saving into a 255-character column means longer values will arrive through an import or the API.

## Pick the axes that apply

Each axis has a cue. Run the axis only when the cue matches, and name the axes you dropped.

| Axis | Cue | Scenarios |
| --- | --- | --- |
| Content length | Renders text it does not author (user input, CMS, API, translations) | Empty string, one word, typical, several sentences, one unbreakable string |
| Content shape | Text can come from users or locales the team does not write | Emoji alone and mixed in, RTL, mixed direction, stacked diacritics and tall scripts, numbers in aligned columns |
| Quantity | Repeats over items | 0, 1, the realistic count, 10x the realistic count, exactly page size and page size + 1 |
| Container | Always | A 320px container, squeezed by a flex or grid sibling, very wide |
| State | The component has the state | Loading, error, disabled, partial data, every enum value at once, no permission, the current user in the list |
| Environment | The project supports the mode | 200% zoom, dark mode, `dir="rtl"`, touch (no hover) |

## Realistic values

Use `example.com`, `example.org` or `.test` domains so fixtures never point at a real inbox or site.

- **Names:** `Aleksandra Wiśniewska-Kowalczyk`, `Christopher Alexander Montgomery III` (naive initials give "CI"), `Jo`, `J`, `Đặng Thị Ngọc Hân` (clipped by a tight line height), `王秀英` (no spaces), `نور الهدى عبد الرحمن` (RTL), `María José de la Cruz y Fernández`, `🦊 Fox` (`charAt(0)` returns half a surrogate pair), `👩🏽‍💻 Priya` (a ZWJ sequence), `  Sam   Lee ` (stray spaces), and a missing name with only an email.
- **Identifiers:** `bartholomew.fitzgerald@northwind-industries-holdings.example.com`, `a@b.test`, `first.last+billing-notifications@example.com`, a long URL with a query string, a UUID, `Q3 Board Deck - FINAL (revised) v12 [approved by legal].pdf`, `IMG_20250914_183022_HDR_portrait_edited_edited.HEIC`.
- **Labels:** `Senior Product Design Engineer, Platform Infrastructure`, `Invitation expired 12 days ago`, `Benachrichtigungseinstellungen` (30 characters, no spaces), French and German copy about 30% longer than English, twelve tags on one item, `<script>alert(1)</script>` and `**bold**` (must render literally), a newline in a single-line field, a 2,000-character pasted description.
- **Numbers:** `0`, `1`, `1284`, `1000000`, a currency total of `12345678.9`, `-42.5`, `0.1 + 0.2`, `142%`, `null` and `NaN`, `1.284` in `de-DE`, and a value updating live from `99` to `100`.
- **Time:** now, 12 days ago, 3 years ago, a future date, `1970-01-01`, a timestamp near midnight in another time zone, `1,284 hours`.
- **Media:** an avatar URL that 404s, no avatar, a 4000x200 panorama, a 200x4000 strip, a transparent dark logo on a dark background, a slow image.

## Failure signatures

| What you see | Cause | Fix |
| --- | --- | --- |
| Avatar or icon squished into an oval | Flex child shrinking | `flex-shrink: 0` on fixed-size boxes |
| Text overflows its box instead of wrapping or truncating | Flex or grid child has `min-width: auto` | `min-width: 0` on the text child (`minmax(0, 1fr)` in grid) |
| Email or URL runs past the edge | No break opportunities | `overflow-wrap: anywhere` on that element |
| A trailing action (menu, button) is pushed off the row | Middle content took all the space | `min-width: 0` on the middle, `flex-shrink: 0` on the action |
| A badge wraps onto two lines | Badge allowed to shrink | `white-space: nowrap; flex-shrink: 0`, and decide what yields instead |
| An avatar centred against a three-line name looks adrift | `align-items: center` on rows of varying height | Top-align once text can wrap |
| A heading breaks mid-word | `word-break: break-all` | `overflow-wrap: anywhere`, which breaks only when it must |
| Wrong initials | `split(" ")[0][0]` | Grapheme clusters via `Intl.Segmenter`, first and last word skipping suffixes (Jr, III), icon fallback |
| An orphaned placeholder line where an optional field was | Placeholder rendered for a missing value | Omit the line, or reserve its height deliberately |
| "1 members", "0 member" | Hardcoded plural | `Intl.PluralRules` or one message per plural category |
| `1284`, `0.30000000000000004`, `NaN` rendered raw | Unformatted number | `Intl.NumberFormat` in the user's locale; guard null |
| A translated button label overflows | Fixed-width button | Width from content with a `min-width` |
| Diacritics clipped top or bottom | Tight `line-height` with `overflow: hidden` | Looser line height, no clipping on text boxes |
| Broken-image icon in an avatar | No error fallback | Fall back to initials; `object-fit: cover` |
| Truncated text with no way to read it | Ellipsis and nothing else | A tooltip or the full value in a detail view |
| 1,000 rows stutter | Every row rendered | Virtualize or paginate, and say which |
| Raw `<b>` or `&amp;` shows | Wrong escaping layer | Escape once at render; never inject user HTML |
| An action is unreachable on touch | It appears only on hover | Keep it visible, or reachable through a menu |

## Truncate, wrap or clamp

Decide per field, never globally:

- **Wrap** what the user needs in full to identify something: names, titles in a detail view.
- **Truncate the end** of secondary metadata where the start carries the meaning: roles, descriptions, message previews. Pair it with a way to see the full value.
- **Truncate the middle** when items differ at the end: file names, emails sharing a domain, paths, hashes.
- **Clamp** multi-line previews in cards (`line-clamp-2`) so card heights stay predictable.
- **Never truncate** numbers, amounts, dates or anything the user compares.

## Check and report

Check each fixture at the component's real container width, then 320px and the widest supported layout, at 200% zoom, and in dark mode and RTL where the product supports them. Screenshot when a browser is available; otherwise reason from the CSS and say which findings were seen and which were inferred.

Severity: **Broken** (content unreadable, action unreachable, wrong data), **Ugly** (readable but visibly wrong), **Fragile** (fine now, one realistic step from breaking, such as no length limit). List the decisions that need the user, with a recommendation each, and what already held up, so the user knows what not to touch.
