# Design system implementation rules

Concrete rules for anything added to `design-system/`, beyond what the design brief/handoff bundle (`docs/design-reference/`) specifies visually. These are implementation standards, not design decisions. See `docs/design-reference/README.md` for how the handoff bundle is used, and how it is not. It also documents the one token exception: the AAA contrast case for `--color-fg-muted`.

## Fonts are self-hosted, never loaded from a remote CDN

Font files live in `/public/fonts/` and are declared via `@font-face` in `tokens/fonts.css`. The app must not depend on a network request (for example `fonts.googleapis.com`) to render its own type. A new font weight or family needs these steps:

1. Download the `.woff2` file(s) from Google Fonts, or another source. First check whether the family is variable (one file can cover a weight range) or static (one file per weight), so you do not download every weight separately.
2. Add the file(s) to `/public/fonts/`.
3. Add an `@font-face` block per weight in `tokens/fonts.css`, pointing at the local `/fonts/...` path.
4. Reference the family through a `--font-*` token in `tokens.css`, never inline in a component.

## Sizing is in `rem`, never `px`

Every size in `design-system/` is expressed in `rem`, not `px`. This includes font sizes, spacing, border widths, shadow offsets, and border-radius. This lets the whole system scale with the browser font-size or zoom preference of the user, instead of staying pixel-fixed. Conversions assume the browser default root font-size, where 1rem equals 16px. Do not add an `html { font-size: ... }` override that changes this ratio, without updating this assumption everywhere it is documented.

## Spacing and font sizes must come from tokens, never a raw literal

`tokens.css` defines the only sanctioned spacing scale (`--space-1` … `--space-16`) and font-size scale (`--font-size-xs` … `--font-size-4xl`). A `.module.css` file for a component must reference these tokens for `padding`, `gap`, and `font-size`. Never use a bespoke `rem`/`px` value.

**Why:** the screens in the Claude Design handoff bundle do not reliably land on a 4/8px spacing grid. Several odd values show up: 5px, 6px, 10px, 11px, 13px, 17px, 26px, and font sizes a single px apart, like 11/12/13/14/15. This reads as prototype drift, not intentional design. Reproducing those exact pixel values in the design system would bake that drift in silently, as if it were meaningful. It would also leave every component with its own one-off numbers, instead of a shared, auditable scale.

**When a value from the handoff bundle has no matching token yet:** round it to the nearest existing step, with ties rounding up. Do not add a new token for one bespoke pixel value. Only add a new `--space-*`/`--font-size-*` step to `tokens.css` when a genuinely new size is needed, and no existing step is a reasonable fit. Do not grow either scale just to preserve a value that was probably never intentional in the first place.

**What is exempt:** `--border-width`/`--border-width-heavy` and the `--shadow-offset-*`/hover-active `translate()` values form their own token system — the neubrutalist hard-offset-shadow language, not layout spacing. They do not need to land on the `--space-*` grid.

**A field label is `--font-size-sm`.** A bold, uppercase label above a field uses `--font-size-sm`, as the `Input` label, not `--font-size-xs`. Two labels in one row then match, such as "Set by" and "Group size" (Task 178, 2026-11-11). The inverted header bands, the `Table` header row and the `PickerDialog` panel title, are not field labels.

## Base HTML element typography lives in `tokens/elements.css`, not inline

`h1`, `h2`, and `h3` carry their type style (`font-family`, `font-size`, `margin: 0`) from a global rule in `tokens/elements.css`, imported once in `main.tsx` alongside `tokens.css`/`fonts.css`. A screen or component using a plain heading element for a page, section, or sub-section title needs no `style` prop at all.

This rule exists because every current use of a heading element in the app is a plain title, styled the same way at its level, previously repeated inline. It is also the first concrete step on `coding-standards.md`'s "No inline styling" rule.

**Only element selectors with zero per-instance variation belong here.** Heading level follows document structure, not desired style — pick `h1`/`h2`/`h3` by outline position, never by which one happens to look right. A heading that needs a different look overrides with its own class, rather than growing `elements.css` into a pile of per-case exceptions. Do not add a new element selector here for a one-off case — that belongs in the component's own `.module.css` instead.

## A field primitive uses `useFieldHandle`

A primitive that holds a value (`Input`, `Select`, `Checkbox`, `Switch`, `SwatchPicker`, `Tabs`) gives its caller a `FieldHandle<T>` ref: `getValue`, `setValue`, `subscribe`, and `focus`. Do not write this code again in a new primitive. Call `useFieldHandle(ref, { defaultValue, onChange, syncDom, focus })` from `useFieldHandle.ts`, and use the `value` and `commitValue` it returns. `syncDom` writes a value to the DOM at once, because a Preact state update shows only at the next render. `focus` gets the current value.

`Button` holds no value. Its ref is a `ButtonHandle` with `focus` only, for a caller that moves the focus to it (Task 280).

Inside `design-system/`, import `FieldHandle` from `@/design-system/field`. An import of the barrel from inside the module makes an import cycle. Code outside the module imports it from `@/design-system`.

## Layout

- Each primitive lives in its own folder: `design-system/components/{ComponentName}/{ComponentName}.tsx`, plus `.module.css`, `.test.tsx`, and `types.ts` (see below). It also has a `package.json` whose `main`/`types` point at `./{ComponentName}.tsx`. This lets `./components/{ComponentName}` resolve as a directory import, with no need to rename the component file to `index.tsx`.
- Tokens live in `design-system/tokens/`: `tokens.css`, `tokens.ts`, `fonts.css`, `elements.css`. This folder also has a `package.json` pointing `main`/`types` at `tokens.ts`. That lets `design-system/index.ts` import from `./tokens` the same way as a component.
- `tokens.ts` is a plain-JS mirror of the colour values in `tokens.css`. This exists for the automated AAA contrast check, which cannot read CSS custom properties outside a DOM. `tokens/tokens.sync.test.ts` asserts the two stay in sync. Update both files together.
- `tokens/contrast.ts` holds `getContrastRatio`, the one WCAG contrast function. The token test uses it. `hasLowGraphicContrast` uses it too: a colour below 3:1 on the page background needs a dark outline, as a team line in the position chart does (Task 156).

## Component types live in a sibling `types.ts`

This module follows the general `types.ts`-per-component convention: a props interface as the default export, named unions alongside it, re-exported from the component file. See [`coding-standards`](/docs/coding-standards.md) for the rule and examples. Nothing design-system-specific needs adding beyond that.

## Every element uses border-box sizing

`tokens/elements.css` sets `box-sizing: border-box` on every element. A set `width` or `height` includes the padding and the border. Size a box by its outer edge, not by its content.

**Why:** with the browser default (`content-box`), padding and borders go on top of a set size. The sidebar had `height: 100vh` plus vertical padding, so it was taller than the window, and the status line at its bottom was cut off (2026-09-23). The rule came in after the first screens, so the sizes that existed then (screen `max-width`, Checkbox, Switch, color swatches) went up by their padding and border, to keep the same look.

## The team colour palette lives in `tokens/teamPalette.ts` only

`TEAM_PALETTE` (24 `{ name, hex }` entries, US-09.7) and `DEFAULT_TEAM_COLOUR` hold the colours a team picks from (MVP1 spec §1, Team Colours). The swatch grid has 8 columns, so the palette shows in 3 rows. To change the palette, edit this one file. Nothing else holds a palette value: no CSS variable, and no mirror in `tokens.ts`, because a swatch gets its colour from data at runtime.

The values are placeholders, and a later design pass can change them. Their tests check rules only (24 entries, whole rows of 8, valid hex, unique names and values, the default is in the palette), so a palette change needs no test change.

A team stores its hex value, not a palette entry. After a palette change, an old team keeps its old colour, and `SwatchPicker` shows no swatch as selected for it. The match against the palette ignores case.

## The body has no margin

`tokens/elements.css` sets `margin: 0` and the `--color-bg` background on `body`. The browser default is an 8px margin on a white body. The app's background started inside that margin, so a white strip showed around the content area, and the page was 16px taller than the window (2026-10-05). The fixed sidebar ignored the margin, so only the content area showed the strip.

## An overlay is a native `<dialog>`, mounted to open it

`Drawer`, `Modal`, and `ConfirmDialog` render a native `<dialog>` and call `showModal()` on mount. The browser then gives the focus trap, the backdrop, and Escape, and it stacks a later dialog over an earlier one. The caller mounts the overlay to open it and unmounts it to close it. Do not add an `open` prop, and do not write a focus trap.

A popup next to its trigger is not an overlay of this kind: `DropdownMenu`, `Tooltip`, and `Popover` show a `position: fixed` panel, and the page stays usable. `DropdownMenu` and `Popover` share their place rule in `placement.ts`: below the trigger, or above it with no room below, inside the window. A click outside, a scroll, and Escape close them. *(Added on 2026-11-16, Task 268.)*

Open a second overlay from inside the first one, after the first one is open, as a confirm from the team drawer does. Two overlays that mount in the same render open in the wrong order: the parent calls `showModal()` last and lands on top.

While any dialog is open, one rule in `tokens/elements.css` locks the page scroll: `html:has(dialog[open]) { overflow: hidden }`. A `Drawer` scrolls its content inside itself, below a fixed title and close button (Task 170). jsdom has no layout, so only the real app shows a scroll.

jsdom has no `<dialog>`. The polyfill in `src/test/setup.ts` keeps a stack of open dialogs, so a test sees Escape reach the top one only (Task 112).

