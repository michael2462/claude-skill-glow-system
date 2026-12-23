/**
 * Glow system design tokens.
 *
 * Channel triplets ("133 168 244") rather than hex, so alpha stays derivable
 * inside `rgb(var(--glow-color) / <alpha>)`.
 *
 * The default palette is the portfolio accent (#85A8F4) with a cool
 * highlight (#C4DCFF) — the same pair already used by the chat widget's
 * trigger glow, so every surface speaks one light language.
 */

import type { CSSProperties } from 'react';

export const GLOW_CHANNELS = {
  /** #85A8F4 — primary blue-lavender */
  blue: '133 168 244',
  /** #C4DCFF — cool highlight inside the sweep */
  highlight: '196 220 255',
  /** #FFFFFF — inner edge highlight on light surfaces */
  edgeLight: '255 255 255',
  /** #D6E7FF — inner edge highlight on dark surfaces */
  edgeDark: '214 231 255',
} as const;

/** Per-project accents. Keep glows tinted, never fully re-hued per element. */
export const GLOW_THEMES = {
  default: { color: GLOW_CHANNELS.blue, accent: GLOW_CHANNELS.highlight },
  amber: { color: '248 204 137', accent: '255 232 196' },
  violet: { color: '176 154 236', accent: '223 213 255' },
  teal: { color: '56 163 209', accent: '178 226 245' },
} as const;

export type GlowThemeName = keyof typeof GLOW_THEMES;
export type GlowPreset = 'subtle' | 'standard' | 'prominent' | 'hero';

/**
 * Where each preset is allowed to appear. Enforced by review, not by code —
 * the point is that only one element per view may reach `hero`.
 */
export const GLOW_HIERARCHY: Record<GlowPreset, string> = {
  subtle: 'Secondary UI: chips, list rows, icon buttons, inputs at rest.',
  standard: 'Cards, project previews, nav items, inputs on focus.',
  prominent: 'Primary CTA, selected project, focused composer.',
  hero: 'Exactly one element per view — the AI exploration surface.',
};

export const GLOW_MOTION = {
  speed: '420ms',
  ease: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  sweepDuration: '15.5s',
  ambientDuration: '7s',
} as const;

/** Inline-style helper: `<div className="glow glow--standard" style={glowVars({ theme: 'violet' })} />` */
export function glowVars(opts: {
  theme?: GlowThemeName;
  color?: string;
  accent?: string;
  radius?: string;
  speed?: string;
  hoverScale?: number;
  rim?: string;
}): CSSProperties {
  const theme = GLOW_THEMES[opts.theme ?? 'default'];
  const vars: Record<string, string> = {};
  vars['--glow-color'] = opts.color ?? theme.color;
  vars['--glow-accent'] = opts.accent ?? theme.accent;
  if (opts.radius) vars['--glow-radius'] = opts.radius;
  if (opts.speed) vars['--glow-speed'] = opts.speed;
  if (opts.hoverScale) vars['--glow-hover-scale'] = String(opts.hoverScale);
  if (opts.rim) vars['--glow-rim'] = opts.rim;
  return vars as CSSProperties;
}
