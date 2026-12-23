import React from 'react';
import { glowVars, type GlowPreset, type GlowThemeName } from './glowTokens';
import { useGlowPointer, useGlowVisibility, mergeRefs } from './useGlowPointer';

export interface GlowProps extends React.HTMLAttributes<HTMLElement> {
  /** Element or component to render. Defaults to a div. */
  as?: React.ElementType;
  /** Intensity step in the hierarchy. Default: 'standard'. */
  preset?: GlowPreset;
  /** Travelling arc of light around the perimeter. Reserve for prominent/hero. */
  sweep?: boolean;
  /** Brightest point of the rim follows the cursor. Reserve for hero. */
  pointer?: boolean;
  /** Slow breathing halo at rest. One element per view, at most. */
  ambient?: boolean;
  /** Kill every animation regardless of preset. */
  static?: boolean;
  /** Bias the halo downward, like real elevation. */
  lift?: boolean;
  /** Surface the glow sits on. 'auto' follows prefers-color-scheme. */
  surface?: 'light' | 'dark' | 'auto';
  /** Wrapper mode — for children that clip (images, media, canvas). */
  wrap?: boolean;
  /** Radius for wrapper mode; must match the child's radius. */
  radius?: string;
  /** Force the hover-level glow on — selected items, touch, JS-driven state. */
  active?: boolean;
  /** Accent override. Named theme, or a "R G B" channel triplet. */
  theme?: GlowThemeName;
  color?: string;
  accent?: string;
}

/**
 * Enhancement layer, not a component design.
 *
 * Glow renders ONE element with the glow classes on it and passes everything
 * else through. It sets no width, height, padding, radius, background,
 * typography or layout of its own — the element it wraps or becomes keeps
 * its own design entirely.
 *
 * Prefer applying the `glow` classes directly to an element you already
 * render; reach for this component when you want the props API, pointer
 * tracking or visibility pausing without wiring them by hand.
 */
export const Glow = React.forwardRef<HTMLElement, GlowProps>(function Glow(
  {
    as: Tag = 'div',
    preset = 'standard',
    sweep = false,
    pointer = false,
    ambient = false,
    static: isStatic = false,
    lift = false,
    surface = 'light',
    wrap = false,
    radius,
    active,
    theme,
    color,
    accent,
    className,
    style,
    children,
    ...rest
  },
  forwardedRef,
) {
  const glow = useGlowPointer<HTMLElement>();
  const visRef = useGlowVisibility<HTMLElement>();

  const animated = (sweep || ambient) && !isStatic;

  const classes = [
    'glow',
    `glow--${preset}`,
    sweep && 'glow--sweep',
    pointer && 'glow--pointer',
    ambient && 'glow--ambient',
    isStatic && 'glow--static',
    lift && 'glow--lift',
    surface === 'dark' && 'glow--on-dark',
    surface === 'auto' && 'glow--auto-surface',
    wrap && 'glow--wrap',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag
      {...rest}
      ref={mergeRefs<HTMLElement>(
        forwardedRef,
        pointer ? glow.ref : null,
        animated ? visRef : null,
      )}
      className={classes}
      data-glow-active={active ? 'true' : undefined}
      style={{ ...glowVars({ theme, color, accent, radius }), ...style }}
      {...(pointer ? glow.handlers : null)}
    >
      {children}
    </Tag>
  );
});
