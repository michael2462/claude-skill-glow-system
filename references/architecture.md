# Architecture — why the glow is built this way

Read this before modifying `glow.css`. Most "improvements" to a glow effect
are regressions, and the reasons are not obvious from the CSS alone.

## Two layers, no more

```
┌───────────────────────────────────────────────────────────┐
│  ::before — DIFFUSE HALO                                  │
│  inset:0 · background:transparent · border-radius:inherit │
│  two blurred box-shadows, nothing sharp                   │
│  animates: opacity, transform                             │
├───────────────────────────────────────────────────────────┤
│  ::after — LUMINOUS RIM                                   │
│  inset:0 · padding:--glow-rim · mask-composite:exclude    │
│  4 stacked backgrounds: pointer, sweep, edge, base tint   │
│  animates: opacity, filter                                │
└───────────────────────────────────────────────────────────┘
                the host element, untouched
```

Two is the budget because a pseudo-element pair costs nothing structurally —
no wrapper, no extra DOM, no component rewrite. Anything that needs a third
layer (a secondary blurred glow *behind* a translucent surface, say) uses
wrapper mode instead of inflating the base cost for every element.

## Why the halo is box-shadow and not a blurred div

A blurred rectangle behind an element is the obvious approach and it is wrong:

- `filter: blur()` on a filled shape produces a **soft rectangle**, which
  reads as a cheap coloured drop shadow and detaches at rounded corners.
- **`box-shadow` follows `border-radius` exactly**, for free, at any radius —
  including `50%`, per-corner values and squircle-ish mixes. That is the whole
  reason arbitrary shapes work without measuring anything in JS.
- A transparent element casting only outer shadows paints nothing inside the
  surface, so text stays perfectly sharp. Blur filters would soften it.

So: `background: transparent` + shadows only. The layer is invisible except
for the light it throws.

## Why the rim is a masked ring

```css
padding: var(--glow-rim);
mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
mask-composite: exclude;
```

Two mask layers — one clipped to the content box, one to the border box —
composited with `exclude` leave exactly the padding ring. Both clip boxes get
**corner radii adjusted from the element's own `border-radius`**, so the ring's
inner and outer edges are both correctly rounded. That is what welds the rim
to the real outline instead of approximating it.

`border: 1px solid transparent` + `background-clip` would also work, but it
would fight any border the host element already has. Padding does not.

The alternative — an actual `border` on the host — is rejected outright: it
would change layout.

## Why no box-shadow is ever transitioned

Transitioning `box-shadow` repaints the shadow every frame on the main thread.
On a 620px hero with a 32px blur that is a large repaint region at 60fps, and
it competes with scrolling.

Instead:

| Want | Mechanism | Cost |
| --- | --- | --- |
| Glow gets brighter | `opacity` on both layers | compositor |
| Halo gets wider | `transform: scale()` on `::before` | compositor |
| Rim gains contrast | `filter: brightness()` on `::after` | GPU |
| Light travels | animated `--glow-angle` in a conic gradient | one gradient repaint |
| Light follows cursor | `--glow-x/y` → radial gradient position | one gradient repaint |

Scaling the halo also scales its blur, so the glow diffuses as it expands —
which is what real light does, and is why the expansion never looks like a
growing box.

### The tuck (`--glow-inset`)

Scaling a shadow-casting layer has one trap, and it is not obvious until you
zoom in at 4×: **an outer `box-shadow` is clipped to the outside of its own
box.** A halo layer sitting flush at `inset: 0` therefore drags that clip edge
outward as it scales, and the shadow's soft ramp restarts a few pixels off the
element — a pale moat hugging the surface, read as a doubled contour.

The fix is to tuck the halo layer *under* the surface:

```css
--glow-inset: calc(var(--glow-blur) * 0.25);
.glow::before { inset: var(--glow-inset); }
```

At rest the clip edge hides beneath the opaque element and the halo emerges
exactly at its boundary. On hover the scale moves that edge outward by roughly
the same amount, so it lands at the boundary instead of past it — the tuck and
the scale cancel. Because the inset is derived from the blur, it self-balances
across sizes: verified clean on a 40px pill, a 250px card and a 620px hero.

The scale is otherwise safe **only because `::before` paints nothing sharp**.
If you ever add a hard-edged shadow (`0 0 0 1px …`) to that layer, scaling will
produce a visible double edge against the rim. Put contact rings on `::after`,
or raise `--glow-rim-alpha` instead.

## Why `--glow-angle` is a registered property

```css
@property --glow-angle { syntax: "<angle>"; initial-value: 292deg; inherits: false; }
```

Unregistered custom properties cannot be interpolated, so `@keyframes` on them
would step, not sweep. Registration makes the angle animatable, which lets the
conic gradient's origin rotate **while the gradient itself stays welded to the
element's box**. Rotating the layer with `transform: rotate()` instead would
swing a rounded rectangle around and expose it as a detached shape at the
corners — the exact artifact the original widget code comments warn about.

The keyframe runs `292deg → 652deg` (one full turn from the arc's brightest
point) so a paused or reduced-motion state freezes on a flattering angle.

## Why the sweep arc is narrow

The conic gradient is transparent for ~258° and does all its work in a ~70°
window. A wide arc turns into a rotating cloud — generic, and immediately
reads as an AI-generated gradient. A tight arc reads as a **point of light
travelling an edge**: precise, technological, restrained. Keep it narrow.

## Why hover is gated behind `@media (hover: hover)`

On touch, `:hover` sticks after a tap and the element stays lit until you
touch something else. The gate removes it entirely; `[data-glow-active="true"]`
is the deliberate replacement for selected, active and JS-driven states, which
is also what touch devices should use.

## Why the ambient breathing uses transform

State drives `opacity`; breathing drives `transform`. If both used `opacity`,
the infinite animation would win over the hover transition and the element
would stop responding to the cursor. Splitting the properties lets a hero
element breathe *and* still brighten on hover.

## Stacking

Both pseudo-elements are `position: absolute; z-index: auto` and therefore
paint above the host's background and its in-flow content. This is safe
because they are `pointer-events: none`, transparent in the middle, and the
rim sits at the very edge where content should not reach.

Wrapper mode instead gives children `position: relative; z-index: 1` so real
content always sits above both layers.

## Known limits

- **`overflow: hidden` clips the halo.** Unavoidable — that is what the
  property means. Use wrapper mode.
- **`::before` / `::after` may already be taken** by the host component. Use
  wrapper mode.
- **Very wide elements** expand a lot at `--glow-hover-scale: 1.05`. Lower it
  toward `1.01`; intensity should do the work instead of geometry.
- **`backdrop-filter` on the host** creates a stacking context that can flatten
  the halo against the backdrop. Move the glow to a wrapper outside it.
- **SVG elements cannot host pseudo-elements.** Glow the inline `<svg>`'s
  container, not the shape. See `recipes.md`.
