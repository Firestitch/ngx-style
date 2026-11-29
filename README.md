# @firestitch/style

The base look every Firestitch app and package shares: headings, layout helpers, Material
form fields and buttons, and the colour contract (`--fs-*` CSS variables) the other packages
read instead of hard-coding a colour.

```scss
@use '@firestitch/style/variables' with (
  $primary-color: var(--brand-primary-color),
);
@use '@firestitch/style/styles' as fs-style;

@include fs-style.core();
```

## Light and dark

The tokens are light by default. An app marks the page dark on `<html>` with
`class="theme-dark"` or `data-theme="dark"`, and every `--fs-*` ink, surface and line flips.
Brand and status colours don't flip; an app whose brand must shift maps the name to a pair of
its own.

Style's own shapes, sizes and spacing (pill buttons, the card's corner, the dialog's paddings)
are declared on `:root` and again on `:root.theme-dark` / `:root[data-theme='dark']`, so an
app's dark Material theme (`mat.all-component-colors($dark)` under `.theme-dark`, which under
Material 18 restates 4px buttons) can't undo them.

## Colour tokens

| Name | Light | Dark | |
| --- | --- | --- | --- |
| `--fs-color-text` / `-muted` / `-faint` | black at .87 / .54 / .38 | `#E8EDEC` / `#97A5A6` / `#6A7779` | Ink |
| `--fs-heading-color` | `$heading-color` (`#383838`) | `--fs-color-text` | h1–h3 |
| `--fs-surface-background` | `#FFFFFF` | `#232428` | A page, card, dialog, menu |
| `--fs-ground` | `#F2F3F6` | `#18191C` | What cards stand on |
| `--fs-surface-sunken` | `#F8FAFC` | `#1E1F23` | A band set back inside a card |
| `--fs-hairline` / `-strong` | `#f0f0f0` / black at .38 | white at .22 / .38 | Folds and rules |
| `--fs-control-line` | `#D5DAE2` | white at .28 | A control's edge on the ground |
| `--fs-color-hover` / `-selected` | black at .04 / .08 | white at .08 / .12 | Washes |
| `--fs-color-primary` / `-on-primary` | `$primary-color` / `$on-primary-color` | same | The main action, checked controls |
| `--fs-color-secondary` / `-on-secondary` | `$secondary-color` / `$on-secondary-color`, else the primary's | same | Set, selected, points somewhere |
| `--fs-color-primary-tint` / `-secondary-tint` | the colour at 10% | at 16% | A wash of the brand |
| `--fs-color-success` / `-warning` / `-danger` / `-info` | `$success-color` / `$warn-color` / `$danger-color` / `$info-color` | same | Dots, tiles, warning strips |
| `--fs-color-neutral` | `$grey-color` | `#97A5A6` | No status |

Unset, `$secondary-color` is the primary, so an app with one brand colour looks as before.

## Headings

h1–h3 read `--fs-heading-font`, `--fs-heading-weight` and `--fs-heading-tracking`. Unset, a
heading is in the body's type at normal weight, as it always was. Packages that draw a heading
of their own (`fs-card`) read the same names.

```scss
:root {
  --fs-heading-font: 'Sora', sans-serif;
  --fs-heading-weight: 600;
  --fs-heading-tracking: -0.01em;
}
```

## Radius

Opt-in. Call it after `core()`:

```scss
@include fs-style.radius(10px);
```

It sets one base and derives the roles, which Material's shape tokens then read:

| Role | From the base | `radius(10px)` | Material |
| --- | --- | --- | --- |
| `--fs-radius-control` | base | 10px | form fields, menus, autocomplete, date picker, button toggles |
| `--fs-radius-card` | base + 4px | 14px | cards, expansion panels |
| `--fs-radius-dialog` | base + 6px | 16px | dialogs, bottom sheets |
| `--fs-radius-pill` | 999px | 999px | buttons |

Any layer can be set afterwards: `--fs-radius` (every role follows), one role, or one
component's own token (`--fs-card-radius`). Set `--fs-radius` on `:root`; the roles are worked
out there. Without the call nothing changes: Material's 4px fields and dialogs, the 12px
mat-card and the pill buttons.

## Playground

```
npm install
npx ng serve --host=0.0.0.0 --disable-host-check --poll=2000
```

The standard examples page. Colours shows every token live in light and dark (with Material's
dark theme included, as an app does); Radius turns the mixin on and off over Material's
controls.
