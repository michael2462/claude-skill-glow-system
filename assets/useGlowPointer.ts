import { useCallback, useEffect, useRef } from 'react';

/**
 * Pointer-reactive glow.
 *
 * Writes --glow-x / --glow-y / --glow-pointer-alpha onto the host element so
 * the brightest point of the rim follows the cursor.
 *
 * Performance contract:
 *   - the pointermove listener only exists while the pointer is inside;
 *     it is removed on leave, so there is no permanent tracking loop
 *   - writes are rAF-coalesced — at most one style write per frame
 *   - no React state, so nothing re-renders while moving
 *   - inert under prefers-reduced-motion and on touch-only pointers
 *
 * Usage:
 *   const glow = useGlowPointer<HTMLButtonElement>();
 *   <button ref={glow.ref} {...glow.handlers} className="glow glow--hero glow--pointer">
 */
export function useGlowPointer<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const frame = useRef(0);
  const next = useRef({ x: 0, y: 0 });

  const flush = useCallback(() => {
    frame.current = 0;
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--glow-x', `${next.current.x}%`);
    el.style.setProperty('--glow-y', `${next.current.y}%`);
  }, []);

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      next.current = {
        x: ((e.clientX - r.left) / r.width) * 100,
        y: ((e.clientY - r.top) / r.height) * 100,
      };
      if (!frame.current) frame.current = requestAnimationFrame(flush);
    },
    [flush],
  );

  const enabled = useCallback(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(hover: hover)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }, []);

  const onPointerEnter = useCallback(
    (e: React.PointerEvent<T>) => {
      const el = ref.current;
      if (!el || !enabled() || e.pointerType === 'touch') return;
      el.addEventListener('pointermove', onPointerMove);
      el.style.setProperty('--glow-pointer-alpha', '1');
    },
    [enabled, onPointerMove],
  );

  const onPointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.removeEventListener('pointermove', onPointerMove);
    el.style.setProperty('--glow-pointer-alpha', '0');
    if (frame.current) {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    }
  }, [onPointerMove]);

  // Unmount safety — a pointer that leaves with the element does not fire leave.
  useEffect(
    () => () => {
      ref.current?.removeEventListener('pointermove', onPointerMove);
      if (frame.current) cancelAnimationFrame(frame.current);
    },
    [onPointerMove],
  );

  return {
    ref,
    handlers: { onPointerEnter, onPointerLeave },
  };
}

/**
 * Pauses sweep / ambient animation while the element is off-screen by
 * toggling [data-glow-visible]. Only worth attaching to animated glows.
 *
 *   const visRef = useGlowVisibility<HTMLDivElement>();
 *   <div ref={visRef} className="glow glow--hero glow--sweep" />
 */
export function useGlowVisibility<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        el.dataset.glowVisible = entry.isIntersecting ? 'true' : 'false';
      },
      { rootMargin: '96px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return ref;
}

/** Merge the pointer ref with a ref you already own. */
export function mergeRefs<T>(
  ...refs: Array<React.Ref<T> | React.MutableRefObject<T | null> | null | undefined>
) {
  return (value: T | null) => {
    for (const r of refs) {
      if (!r) continue;
      if (typeof r === 'function') r(value);
      else (r as React.MutableRefObject<T | null>).current = value;
    }
  };
}
