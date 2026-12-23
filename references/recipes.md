# Recipes

One entry per element type. Each is the *default* answer — deviate only with a
reason. Assume `glow.css` is loaded globally.

## Buttons

```html
<!-- secondary -->
<button class="btn-ghost glow glow--subtle">Preview</button>
<!-- primary CTA — the strongest thing on a normal view -->
<button class="btn-primary glow glow--prominent">Start a project</button>
```

Buttons get hover + focus + press for free. Don't add `--sweep` to a small
button: an orbit around a 40px pill is a spinning dot, not a light.

## Cards & project previews

```html
<article class="project-card glow glow--standard">…</article>
```

Selected or filtered-to card steps up without changing markup:

```html
<article class="project-card glow glow--standard" data-glow-active={isSelected}>
```

If the card is a grid of many, keep every card at `standard` and let hover do
the differentiating. Never give a whole grid `prominent`.

## Inputs, textareas, search bars

Inputs must **not** glow at rest — a lit empty field looks like an error state.
Idle intensity down, focus intensity full:

```html
<input class="field glow glow--subtle"
       style="--glow-idle: 0; --glow-focus: 1" />
```

For a hero search or the chat composer, `standard` with a visible-but-quiet
rest state:

```html
<textarea class="composer glow glow--standard" style="--glow-idle: 0.35"></textarea>
```

`:focus-visible` on the wrapper is covered by `:has(:focus-visible)`, so a
glowing wrapper lights up when the inner control is focused.

## Chat interfaces

- Composer: `standard`, `--glow-idle: 0.35`, brightens on focus.
- Send button: `prominent` while the field has content, `--glow-idle: 0` when
  empty — the glow becomes an affordance, not decoration.
- Streaming/thinking state: `data-glow-active="true"` plus `glow--ambient`
  gives a live surface without a spinner.
- Message bubbles: **no glow**. Text containers that glow reduce readability.

## Navigation items

```html
<a class="nav-item glow glow--subtle" data-glow-active={isCurrent}>Work</a>
```

The current item is the only lit one. Hover lights the item under the cursor —
two lit items during hover is correct and reads as intent.

## Images, media, canvas, anything that clips

Wrapper mode. The `--glow-radius` must match the child exactly or the rim will
sit proud of the corners:

```html
<span class="glow glow--standard glow--wrap" style="--glow-radius: 18px">
  <img class="preview" src="…" alt="…" />   <!-- border-radius: 18px -->
</span>
```

## Icons

```html
<button class="icon-btn glow glow--subtle" aria-label="Copy">…</button>
```

Circular icons work unchanged (`border-radius: 50%` is inherited by both
layers). Shrink the halo so it does not dwarf the icon:

```html
style="--glow-blur: 9px; --glow-spread: 0px"
```

## SVG

An `<svg>` element cannot host pseudo-elements reliably. Glow its container and
let the container's radius describe the silhouette:

```html
<span class="glow glow--subtle" style="border-radius: 12px; display: inline-flex">
  <svg …></svg>
</span>
```

For a glow that follows an irregular *path* rather than a box, that is out of
this system's scope — use an SVG `filter: drop-shadow()` on the path with the
same `--glow-color`, and keep it at `subtle` intensity so it still belongs to
the same language.

## Floating panels & modals

```html
<div class="panel glow glow--standard glow--lift">…</div>
```

`--lift` biases the halo downward so it reads as elevation rather than
emission. Pair with the panel's existing neutral shadow — glow supplements
depth, it does not replace it.

## Hero / AI exploration surface

The one place everything is allowed:

```tsx
const glow = useGlowPointer<HTMLDivElement>();

<div ref={glow.ref} {...glow.handlers}
     className="ai-panel glow glow--hero glow--sweep glow--pointer">
```

Or declaratively:

```tsx
<Glow preset="hero" sweep pointer className="ai-panel">…</Glow>
```

If the hero is idle and not meant to be explored, drop `--pointer` and use
`--ambient` instead. Never run `sweep` + `ambient` + `pointer` together —
three motions on one element is noise.

## Decorative background shapes

Not interactive, so strip the interaction entirely:

```html
<div class="blob glow glow--prominent glow--static"
     style="--glow-idle: 0.45; --glow-rim-alpha: 0.12" aria-hidden="true"></div>
```

Low rim, higher halo, no states. `aria-hidden` because it carries no meaning.

## Selected-only glow

"Apply the glow only while this item is selected" — bind idle to zero and let
the active attribute carry it:

```html
<li class="glow glow--standard" style="--glow-idle: 0" data-glow-active={selected}>
```

## Accent variants

Re-tint, never re-invent. Two variables:

```html
<div class="glow glow--standard" style="--glow-color: 176 154 236; --glow-accent: 223 213 255">
```

Named themes live in `glowTokens.ts` (`default`, `amber`, `violet`, `teal`) and
match the widget's existing per-project accents.

## Dark surfaces

```html
<div class="glow glow--standard glow--on-dark">…</div>
<div class="glow glow--standard glow--auto-surface">…</div>  <!-- follows OS -->
```

Dark raises rim and halo alpha and cools the inner edge highlight from white
to `#D6E7FF`. A pure-white edge on a dark surface reads as plastic.

## Common tuning requests

| Ask | Change |
| --- | --- |
| "Reduce the hover glow" | `--glow-hover: 0.8` (and/or `--glow-hover-scale: 1.015`) |
| "Make it tighter" | lower `--glow-blur` and `--glow-reach` |
| "Make it calmer" | drop one preset step before touching any variable |
| "Slower / faster" | `--glow-speed`, `--glow-sweep-duration` |
| "Sharper border" | `--glow-rim-alpha` up; leave `--glow-rim` at 1px |
| "It looks like a shadow" | halo alpha too high or blur too large — cut both |
| "Remove it" | delete the two classes. Nothing else changes. |
