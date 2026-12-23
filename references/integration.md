# Integration

Pick the **least invasive** path the host stack allows. Never restructure a
component to accommodate the glow.

## Injected style array (AI chat bot portfolio, `widget/`)

Applies to any codebase that injects CSS as strings instead of importing a
stylesheet. The worked example is the portfolio widget.

`widget/src/ChatWidget.tsx` builds `#mscb-styles` from an array of rule strings
inside a `useEffect` (~line 2363). There is no CSS pipeline, no stylesheet
import, and styles are otherwise inline. So the glow ships as rule strings:

1. Copy `assets/glowStyleRules.ts` and `assets/useGlowPointer.ts` into
   `widget/src/glow/`.
2. Splice the rules into the existing array — after the font `@import`, before
   the widget's own rules, so component rules can still override:

```ts
import { GLOW_STYLE_RULES } from './glow/glowStyleRules';

style.textContent = [
  "@import url('https://fonts.googleapis.com/css2?family=Poppins…')",
  ...GLOW_STYLE_RULES,
  '@keyframes mscb-spin { … }',   // existing rules continue unchanged
  …
].join('\n');
```

3. Apply with `className` on elements that already exist. The widget uses
   inline styles for everything else, and the two mix fine — inline style wins
   for layout, the class supplies only the glow.

```tsx
<button className="mscb-btn-primary glow glow--prominent" style={{…}}>
```

Two things to know about this file specifically:

- **The existing `.mscb-trigger-shell` glow is the ancestor of this system.**
  It uses the same colours and the same conic-arc geometry via three extra
  divs. Leave it working. When it is next touched, it can be replaced with
  `glow glow--hero glow--sweep` on the shell and the two helper divs deleted —
  that is a cleanup, not a prerequisite.
- **`theme.accent` is per-project** (`#85A8F4`, `#F8CC89`, `#B09AEC`,
  `#38A3D1`). Feed it through rather than hard-coding: convert the hex to
  channels once and set `--glow-color` inline.

```tsx
const ch = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};
<div className="glow glow--standard" style={{ '--glow-color': ch(theme.accent) } as CSSProperties}>
```

## Plain stylesheet / Vite / Next.js

```ts
import '@/styles/glow.css';   // once, at the app root
```

Then classes anywhere. Nothing else to configure — no plugin, no build step,
no runtime.

## Tailwind

Keep `glow.css` as a real stylesheet; do not translate it into utilities. The
whole system is two pseudo-elements and a token set, which arbitrary-variant
Tailwind expresses badly. Compose freely:

```html
<div class="rounded-2xl bg-white p-6 glow glow--standard">
```

If tokens must live in the Tailwind config, expose only the palette
(`--glow-color`, `--glow-accent`) as theme values; geometry stays in the CSS.

## CSS-in-JS / styled-components

Inject `glow.css` once as a global style, then attach the classes. Do **not**
re-implement the layers inside a styled component — a per-component copy is
exactly the fragmentation this system exists to prevent.

## Figma Sites embed

The widget is embedded in a Figma Sites portfolio. Rules injected into
`document.head` by the embed script apply to the host page as well, so glow
classes work on portfolio markup too — which is the point: one language across
widget and site. Keep the class names un-namespaced (`glow`, not `mscb-glow`)
so both sides can use them.

## Browser support

| Feature | Status | If unsupported |
| --- | --- | --- |
| `mask-composite` (+`-webkit-` for Safari) | broadly supported | rim renders as a filled plate — include the `-webkit-` pair, which is why both are in the CSS |
| `@property` | broadly supported | sweep freezes at 292°; everything else works |
| `:has()` | broadly supported | wrapper-mode focus glow is skipped; the outline still shows |
| `rgb(r g b / a)` | universal in evergreen browsers | — |

Every fallback degrades to *less glow*, never to a broken layout. No polyfills.

## Removing the glow

Delete the two class names. The element returns to exactly its prior
appearance — the system sets no layout, colour or typography of its own. That
reversibility is a design requirement, not a happy accident; keep it true when
extending the system.
