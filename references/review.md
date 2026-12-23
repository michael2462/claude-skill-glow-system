# Review checklist

Walk this before reporting a glow as done. Open `playground/index.html` for
anything visual — add the new case to it if the shape is novel.

## Shape

- [ ] The rim follows the element's radius on **every** corner. Mismatched
      corners mean wrapper mode with a wrong `--glow-radius`.
- [ ] Circles, pills and per-corner radii all read correctly.
- [ ] The halo is not clipped. If it is, the host or an ancestor has
      `overflow: hidden` → wrapper mode.
- [ ] The rim stays sharp at 100%, 150% and 200% zoom.
- [ ] Resizing the element (drag the playground textarea) keeps the glow
      welded — no lag, no detachment.

## Light quality

- [ ] Idle reads as *restrained*: a lit edge and a whisper of halo. The
      surface still looks white and clean.
- [ ] Hover is brighter and wider but never saturated or noisy.
- [ ] No visible double edge or pale moat during the hover expansion. Check at
      4× zoom, not at 100% — it hides at normal size (see `architecture.md`,
      "the tuck").
- [ ] It does not read as a coloured drop shadow. If it does: halo alpha
      above ~0.45 or blur above ~40px.
- [ ] Text inside stays perfectly sharp.
- [ ] On dark surfaces, the inner edge is cool (`#D6E7FF`), not pure white.

## Interaction

- [ ] Hover, focus and press each produce a distinct, appropriate response.
- [ ] Press concentrates rather than spreads.
- [ ] Transition is ~420ms with the project easing — responsive, not lazy.
- [ ] Tapping on touch does not leave the element permanently lit
      (`@media (hover: hover)` gate intact).
- [ ] Touch/selected states use `data-glow-active`, not simulated hover.

## Accessibility

- [ ] Keyboard `Tab` reaches the element and the focus ring is visible
      **without** relying on glow or animation.
- [ ] Focus is visible in Windows High Contrast (forced-colors kills the
      glow; the outline must survive).
- [ ] `prefers-reduced-motion` removes sweep, breathing and scale, keeps the
      element legible and its states distinguishable.
- [ ] Contrast of text and borders is unchanged by the glow.
- [ ] Decorative glow shapes are `aria-hidden`.
- [ ] Disabled elements do not glow.

## Performance

- [ ] No `box-shadow` in any `transition` declaration.
- [ ] No JS animation loop. Pointer tracking is rAF-coalesced, attached on
      enter, removed on leave.
- [ ] Sweep/ambient elements pause off-screen (`data-glow-visible="false"`).
- [ ] At most a handful of glowing elements on screen — which the restraint
      rule already enforces.
- [ ] Scrolling a page containing the hero glow stays smooth.

## System coherence

- [ ] The glow came from this system — no new box-shadow effect was authored.
- [ ] Intensity matches the element's rank in the hierarchy.
- [ ] At most one `hero` and a couple of `prominent` glows on the view.
- [ ] Any customisation is variables on the element, not a new CSS rule.
- [ ] Accent changes only `--glow-color` / `--glow-accent`.
- [ ] Removing the two classes fully restores the original component.

## Failure signatures

| What you see | Cause |
| --- | --- |
| Filled plate instead of a ring | `mask-composite` unsupported or the `-webkit-` pair missing |
| Halo cut off on one side | ancestor `overflow: hidden` |
| Rim proud of the corners in wrapper mode | `--glow-radius` ≠ child radius |
| Pale moat / second contour hugging the edge on hover | `--glow-inset` was zeroed — the scaled halo's shadow clip edge is showing |
| Rounded rectangle drifting at the corners during sweep | something is rotating a layer instead of animating `--glow-angle` |
| Glow stuck on after a tap | `:hover` rule escaped the `(hover: hover)` gate |
| Hover does nothing on an ambient element | an infinite animation is driving the same property as the state |
| Stutter while scrolling | a `box-shadow` transition, or too many large blurs on screen |
| Glow invisible behind the surface | host has `backdrop-filter` or a stacking context trapping the layers |
