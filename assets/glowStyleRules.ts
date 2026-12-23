/**
 * Glow system as a rule array — for codebases that inject CSS as strings
 * rather than importing a stylesheet.
 *
 * This project's ChatWidget builds `#mscb-styles` from an array of rule
 * strings inside a useEffect. Splicing GLOW_STYLE_RULES into that array is the
 * least-invasive way to ship the system there: no build config, no CSS import,
 * no component rewrite.
 *
 *   import { GLOW_STYLE_RULES } from './glowStyleRules';
 *   style.textContent = [
 *     "@import url('...')",
 *     ...GLOW_STYLE_RULES,
 *     // existing rules
 *   ].join('\n');
 *
 * Rules are byte-identical in behaviour to assets/glow.css — keep the two in
 * sync, or delete this file and import the stylesheet if the host app grows a
 * CSS pipeline.
 *
 * Note the `mscb-` free class names: the glow is deliberately NOT namespaced
 * to the widget, because the same light language is meant to travel to the
 * portfolio site.
 */

export const GLOW_STYLE_RULES: string[] = [
  // ── registered property (enables the animated conic angle) ───────────────
  "@property --glow-angle { syntax: '<angle>'; initial-value: 292deg; inherits: false; }",

  // ── tokens ───────────────────────────────────────────────────────────────
  '.glow { --glow-color:133 168 244; --glow-accent:196 220 255; --glow-edge:255 255 255;' +
    ' --glow-rim:1px; --glow-blur:18px; --glow-spread:2px; --glow-reach:2.4;' +
    ' --glow-inset:calc(var(--glow-blur)*0.25);' +
    ' --glow-rim-alpha:0.32; --glow-edge-alpha:0.5; --glow-halo-alpha:0.24;' +
    ' --glow-idle:0.62; --glow-hover:1; --glow-focus:1; --glow-press:0.8; --glow-rim-lift:1.35;' +
    ' --glow-hover-scale:1.035; --glow-press-scale:0.994;' +
    ' --glow-speed:420ms; --glow-ease:cubic-bezier(0.2,0.8,0.2,1);' +
    ' --glow-sweep-duration:15.5s; --glow-ambient-duration:7s;' +
    ' --glow-x:50%; --glow-y:0%; --glow-pointer-size:140px; --glow-pointer-alpha:0;' +
    ' --glow-sweep-image:none; --glow-pointer-image:none; position:relative; }',

  // ── layers ───────────────────────────────────────────────────────────────
  '.glow::before,.glow::after { content:""; position:absolute; inset:0; border-radius:inherit;' +
    ' box-sizing:border-box; pointer-events:none; }',
  // ::before is tucked under the surface by --glow-inset so the hover scale cannot
  // drag its box-shadow clip edge outward into a visible second contour.
  '.glow::before { inset:var(--glow-inset); background:transparent; opacity:var(--glow-idle); transform:scale(1);' +
    ' will-change:opacity,transform;' +
    ' box-shadow:0 0 var(--glow-blur) var(--glow-spread) rgb(var(--glow-color)/var(--glow-halo-alpha)),' +
    ' 0 0 calc(var(--glow-blur)*var(--glow-reach)) calc(var(--glow-spread)*3)' +
    ' rgb(var(--glow-color)/calc(var(--glow-halo-alpha)*0.42));' +
    ' transition:opacity var(--glow-speed) var(--glow-ease), transform var(--glow-speed) var(--glow-ease); }',
  '.glow::after { padding:var(--glow-rim); opacity:var(--glow-idle); filter:brightness(1);' +
    ' will-change:opacity,filter;' +
    ' background:var(--glow-pointer-image), var(--glow-sweep-image),' +
    ' linear-gradient(to bottom, rgb(var(--glow-edge)/var(--glow-edge-alpha)) 0%, rgb(var(--glow-edge)/0) 42%),' +
    ' linear-gradient(rgb(var(--glow-color)/var(--glow-rim-alpha)) 0 0);' +
    ' -webkit-mask:linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);' +
    ' -webkit-mask-composite:xor;' +
    ' mask:linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); mask-composite:exclude;' +
    ' transition:opacity var(--glow-speed) var(--glow-ease), filter var(--glow-speed) var(--glow-ease); }',

  // ── states ───────────────────────────────────────────────────────────────
  '@media (hover:hover) {' +
    ' .glow:hover::before { opacity:var(--glow-hover); transform:scale(var(--glow-hover-scale)); }' +
    ' .glow:hover::after { opacity:var(--glow-hover); filter:brightness(var(--glow-rim-lift)); } }',
  '.glow[data-glow-active="true"]::before { opacity:var(--glow-hover); transform:scale(var(--glow-hover-scale)); }',
  '.glow[data-glow-active="true"]::after { opacity:var(--glow-hover); filter:brightness(var(--glow-rim-lift)); }',
  '.glow:focus-visible,.glow:has(:focus-visible) { outline:var(--glow-focus-outline, 2px solid rgb(var(--glow-color)/0.9));' +
    ' outline-offset:var(--glow-focus-offset, 2px); }',
  '.glow:focus-visible::before,.glow:has(:focus-visible)::before { opacity:var(--glow-focus); transform:scale(var(--glow-hover-scale)); }',
  '.glow:focus-visible::after,.glow:has(:focus-visible)::after { opacity:var(--glow-focus); filter:brightness(var(--glow-rim-lift)); }',
  '.glow:active::before { opacity:var(--glow-press); transform:scale(var(--glow-press-scale)); transition-duration:120ms; }',
  '.glow:active::after { filter:brightness(calc(var(--glow-rim-lift)*1.1)); transition-duration:120ms; }',
  '.glow:disabled::before,.glow:disabled::after,.glow[aria-disabled="true"]::before,.glow[aria-disabled="true"]::after { opacity:0; }',

  // ── presets ──────────────────────────────────────────────────────────────
  '.glow--subtle { --glow-rim:0.8px; --glow-blur:11px; --glow-spread:0px; --glow-reach:2;' +
    ' --glow-rim-alpha:0.2; --glow-edge-alpha:0.36; --glow-halo-alpha:0.15;' +
    ' --glow-idle:0.5; --glow-hover:0.9; --glow-hover-scale:1.02; --glow-rim-lift:1.25; }',
  '.glow--standard { --glow-rim:1px; --glow-blur:18px; --glow-spread:2px; --glow-reach:2.4;' +
    ' --glow-rim-alpha:0.32; --glow-edge-alpha:0.5; --glow-halo-alpha:0.24;' +
    ' --glow-idle:0.62; --glow-hover:1; --glow-hover-scale:1.035; }',
  '.glow--prominent { --glow-rim:1.25px; --glow-blur:25px; --glow-spread:4px; --glow-reach:2.6;' +
    ' --glow-rim-alpha:0.42; --glow-edge-alpha:0.58; --glow-halo-alpha:0.32;' +
    ' --glow-idle:0.8; --glow-hover:1; --glow-hover-scale:1.045; --glow-rim-lift:1.4; }',
  '.glow--hero { --glow-rim:1.5px; --glow-blur:32px; --glow-spread:6px; --glow-reach:2.8;' +
    ' --glow-rim-alpha:0.46; --glow-edge-alpha:0.62; --glow-halo-alpha:0.36;' +
    ' --glow-idle:0.85; --glow-hover:1; --glow-hover-scale:1.05; --glow-rim-lift:1.45; }',

  // ── modifiers ────────────────────────────────────────────────────────────
  '.glow--sweep { --glow-sweep-image:conic-gradient(from var(--glow-angle), transparent 0deg, transparent 258deg,' +
    ' rgb(var(--glow-color)/0.01) 266deg, rgb(var(--glow-color)/0.14) 276deg, rgb(var(--glow-color)/0.42) 285deg,' +
    ' rgb(var(--glow-accent)/0.97) 292deg, rgb(var(--glow-color)/1) 298deg, rgb(var(--glow-accent)/0.97) 304deg,' +
    ' rgb(var(--glow-color)/0.42) 311deg, rgb(var(--glow-color)/0.14) 320deg, rgb(var(--glow-color)/0.01) 329deg,' +
    ' transparent 360deg); }',
  '.glow--sweep::after { animation:glow-orbit var(--glow-sweep-duration) linear infinite; }',
  '@keyframes glow-orbit { to { --glow-angle:652deg; } }',
  '.glow--pointer { --glow-pointer-image:radial-gradient(var(--glow-pointer-size) circle at var(--glow-x) var(--glow-y),' +
    ' rgb(var(--glow-accent)/calc(0.95*var(--glow-pointer-alpha))) 0%,' +
    ' rgb(var(--glow-color)/calc(0.55*var(--glow-pointer-alpha))) 38%, transparent 72%); }',
  '.glow--ambient::before { animation:glow-breathe var(--glow-ambient-duration) ease-in-out infinite; }',
  '@keyframes glow-breathe { 0%,100% { transform:scale(1); } 50% { transform:scale(calc(1 + (var(--glow-hover-scale) - 1)*0.55)); } }',
  '.glow--static::before,.glow--static::after { animation:none !important; }',
  '.glow--lift::before { box-shadow:0 calc(var(--glow-blur)*0.22) var(--glow-blur) var(--glow-spread)' +
    ' rgb(var(--glow-color)/var(--glow-halo-alpha)),' +
    ' 0 calc(var(--glow-blur)*0.5) calc(var(--glow-blur)*var(--glow-reach)) calc(var(--glow-spread)*3)' +
    ' rgb(var(--glow-color)/calc(var(--glow-halo-alpha)*0.42)); }',

  // ── surfaces & wrapper ───────────────────────────────────────────────────
  '.glow--on-dark { --glow-edge:214 231 255; --glow-edge-alpha:0.34; --glow-rim-alpha:0.46; --glow-halo-alpha:0.34; }',
  '@media (prefers-color-scheme:dark) { .glow--auto-surface { --glow-edge:214 231 255; --glow-edge-alpha:0.34;' +
    ' --glow-rim-alpha:0.46; --glow-halo-alpha:0.34; } }',
  '.glow--wrap { display:inline-flex; border-radius:var(--glow-radius, inherit); }',
  '.glow--wrap > * { position:relative; z-index:1; }',

  // ── accessibility ────────────────────────────────────────────────────────
  '@media (prefers-reduced-motion:reduce) {' +
    ' .glow::before,.glow::after { transition:opacity 200ms linear, filter 200ms linear !important; animation:none !important; }' +
    ' .glow:hover::before,.glow:focus-visible::before,.glow:has(:focus-visible)::before,' +
    '.glow[data-glow-active="true"]::before,.glow:active::before { transform:none; }' +
    ' .glow--sweep { --glow-angle:292deg; }' +
    ' .glow--pointer { --glow-pointer-alpha:0; } }',
  '@media (forced-colors:active) { .glow::before,.glow::after { display:none; }' +
    ' .glow:focus-visible,.glow:has(:focus-visible) { outline:2px solid Highlight; outline-offset:2px; } }',
  '.glow[data-glow-visible="false"]::before,.glow[data-glow-visible="false"]::after { animation-play-state:paused; }',
  '@media print { .glow::before,.glow::after { display:none; } }',
];
