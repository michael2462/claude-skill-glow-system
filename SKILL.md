---
name: glow-system
description: Design and apply a premium, adaptable glow — a soft blue halo plus thin luminous rim that attaches to any element without changing its design. Use when asked to add, tune, remove or review a glow, highlight, halo, aura, shine, edge light or "make this feel premium/lit" on any surface — buttons, cards, inputs, search bars, chat UI, nav items, project previews, images, icons, SVG, panels, hero elements, background shapes — and for pointer-following, ambient/breathing, focus or selected-state glows. Also use before writing any new glow-like effect, so the project keeps one light language instead of many.
---

# Glow system

One light language for the whole portfolio: a **soft blue halo** around a light
surface, closed by a **thin illuminated rim**, that brightens and widens on
interaction. Premium, technological, restrained — never neon, never bloom.

The system is an **enhancement layer**. It attaches to an element that already
has its own size, radius, padding, type, layout and background, and changes
none of them.

## Before touching anything

1. **Read `references/architecture.md`** — how the two layers work and why.
   Skipping it leads to re-inventing a worse effect with a big box-shadow.
2. **Never author a new glow.** If an element needs light, it gets *this*
   system with different tokens. A second, unrelated glow anywhere in the
   project is a defect.
3. **Check what already exists in the current project.** Grep for
   `box-shadow`, `conic-gradient`, `mask-composite` and `glow` before adding
   anything: if the project already has a light treatment, this system adopts
   its colour and geometry rather than sitting next to it.

   The reference implementation this system generalises lives in the AI chat
   bot portfolio — `widget/src/ChatWidget.tsx`, `.mscb-trigger-shell`: conic
   sweep + masked ring + ambient shadow at `#85A8F4`. In that project, match
   it. Elsewhere, retint via `--glow-color` / `--glow-accent` and keep the
   geometry.

## Decide before you implement

Answer these five, out loud, in one or two lines. If the answer to any of them
is genuinely ambiguous *and* would change the result, ask; otherwise decide.

| Question | How to answer |
| --- | --- |
| **What is the element's rank?** | Secondary → `subtle`. Ordinary card/button/nav → `standard`. Primary CTA / selected item → `prominent`. The single most important interactive surface on the view → `hero`. |
| **What should it respond to?** | Static surfaces: idle only. Anything clickable: hover + focus + press. Text inputs: focus only — never glow an input at rest. Selected/filtered items: `data-glow-active`. |
| **Does it need motion?** | Default **no**. Add `--sweep` only at `prominent`/`hero`; `--ambient` only for a resting hero; `--pointer` only for the one hero surface a cursor is meant to explore. |
| **Light or dark surface?** | Light is the default. Dark gets `glow--on-dark` (or `glow--auto-surface` to follow the OS). |
| **Does the element clip?** | `overflow: hidden`, images, media, canvas, SVG → **wrapper mode**. Everything else → attach directly. |

**The restraint rule, which outranks the request:** at most one `hero` and a
couple of `prominent` glows per view. If applying the glow as asked would put
three or more strong glows on screen together, apply it and say which
neighbouring glows should step down — don't silently ship the overload.

## Apply it

```html
<!-- attached mode — the normal case -->
<button class="my-button glow glow--standard">Send</button>

<!-- selected / touch-driven state, no hover needed -->
<div class="project-card glow glow--prominent" data-glow-active="true">…</div>

<!-- wrapper mode — child clips its own halo -->
<span class="glow glow--standard glow--wrap" style="--glow-radius: 18px">
  <img class="preview" src="…" alt="…" />
</span>

<!-- hero, the one exploratory surface -->
<section class="ai-panel glow glow--hero glow--sweep glow--pointer">…</section>
```

Per-element tuning is variables only — never a new rule:

```html
<div class="glow glow--standard" style="--glow-color: 176 154 236; --glow-blur: 22px">
```

React, when you want the props API, pointer tracking and off-screen pausing
without wiring them:

```tsx
<Glow as="button" preset="prominent" sweep onClick={send}>Send</Glow>
```

## Files

| File | Use |
| --- | --- |
| `assets/glow.css` | The system. Source of truth. Import once, globally. |
| `assets/glowStyleRules.ts` | Same rules as a string array — for this project's injected-CSS widget. |
| `assets/Glow.tsx` | Optional React wrapper. Renders one element, forces nothing. |
| `assets/useGlowPointer.ts` | `useGlowPointer` (cursor tracking) + `useGlowVisibility` (off-screen pause). |
| `assets/glowTokens.ts` | Channel triplets, accent themes, hierarchy table, `glowVars()`. |
| `playground/index.html` | Open in a browser to verify shape, size, surface and restraint. |

Installation per stack — including the exact splice point for this project's
`#mscb-styles` array — is in `references/integration.md`.

## Tokens worth knowing

`--glow-color` and `--glow-accent` are **space-separated channels**
(`133 168 244`), not hex, so alpha stays derivable.

| Token | Does |
| --- | --- |
| `--glow-color` / `--glow-accent` | Primary tint / highlight inside the sweep. |
| `--glow-rim` | Rim thickness. Keep ≤ 1.5px — thicker reads as a border, not light. |
| `--glow-blur` / `--glow-spread` / `--glow-reach` | Halo softness, tightness, far-field size. |
| `--glow-inset` | How far the halo tucks under the surface. Don't zero it — it is what prevents a doubled edge on hover. |
| `--glow-idle` / `--glow-hover` / `--glow-focus` / `--glow-press` | Layer opacity per state. |
| `--glow-hover-scale` | How far the halo expands. Drop toward `1.01` on very wide elements. |
| `--glow-speed` / `--glow-ease` | 420ms / `cubic-bezier(0.2,0.8,0.2,1)` by default. |
| `--glow-focus-outline` | Focus ring. Only set to `none` if another visible indicator exists. |

Full recipe list — pointer glows, selected states, SVG, background shapes,
dark surfaces, per-project accents — in `references/recipes.md`.

## Non-negotiables

- **Never transition `box-shadow`.** State changes ride `opacity`, `transform`
  and `filter` only. A `box-shadow` transition repaints every frame.
- **Never replace the focus indicator with glow.** `:focus-visible` keeps a
  real outline; the glow only reinforces it.
- **Never animate at rest by default.** Idle motion is opt-in, one element.
- **Never let the rim exceed ~1.5px** or the halo alpha exceed ~0.45 — past
  that it stops reading as light and starts reading as a coloured shadow.
- **Never rewrite a component to add glow.** Two classes and optionally a
  wrapper. If a rewrite seems necessary, the answer is wrapper mode.

## Verify before reporting done

Open `playground/index.html`, add the new case to it if the shape is novel,
then walk `references/review.md`. Minimum: rim follows the radius on every
corner, halo unclipped, hover smooth with no double edge, focus visible via
keyboard, reduced-motion still legible, and the view is not overloaded.
