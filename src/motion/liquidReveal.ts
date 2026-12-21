import { flushSync } from 'react-dom';

export interface RevealOrigin {
  x: number;
  y: number;
}

let activeTransition: ViewTransition | null = null;
let fallbackOverlay: HTMLDivElement | null = null;

function isReducedMotion(): boolean {
  if (typeof window === 'undefined') return true;
  if (document.documentElement.dataset.motion === 'reduced') return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function getElementCenter(el: HTMLElement | null | undefined): RevealOrigin {
  if (!el || typeof window === 'undefined') {
    return { x: 88, y: 170 };
  }
  const rect = el.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  };
}

/**
 * Executes a continuous liquid-wavefront reveal from the real trigger coordinates
 * across the entire viewport to the farthest corner.
 * Uses document.startViewTransition when supported, with a non-destructive fallback,
 * never duplicating interactive controls, resetting charts, or losing input focus/scroll.
 * Rapid clicks cancel any in-flight transition cleanly so the latest selection wins.
 */
export function runLiquidReveal(
  applyChange: () => void,
  origin?: RevealOrigin,
  durationMs = 740,
): void {
  const reduce = isReducedMotion();

  if (fallbackOverlay) {
    fallbackOverlay.remove();
    fallbackOverlay = null;
  }

  if (activeTransition) {
    try {
      activeTransition.skipTransition();
    } catch {
      // Transition already settled
    }
    activeTransition = null;
  }

  if (reduce || typeof document === 'undefined') {
    applyChange();
    return;
  }

  const vw = window.innerWidth || 1046;
  const vh = window.innerHeight || 664;
  const x = origin?.x ?? 88;
  const y = origin?.y ?? 170;
  const maxRadius = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) * 1.06;

  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => ViewTransition;
  };

  if (typeof doc.startViewTransition === 'function') {
    try {
      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          applyChange();
        });
      });
      activeTransition = transition;

      transition.ready
        .then(() => {
          if (activeTransition !== transition) return;
          // Organic expanding liquid wavefront using elliptical-to-circular radii
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `ellipse(${Math.round(maxRadius * 0.42)}px ${Math.round(maxRadius * 0.34)}px at ${x}px ${y}px)`,
                `ellipse(${Math.round(maxRadius * 0.78)}px ${Math.round(maxRadius * 0.86)}px at ${x}px ${y}px)`,
                `circle(${Math.ceil(maxRadius)}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: durationMs,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          );
        })
        .catch(() => {
          // Safe ignore when aborted by rapid clicks
        });

      transition.finished.finally(() => {
        if (activeTransition === transition) {
          activeTransition = null;
        }
      });
      return;
    } catch {
      // Fall through to non-destructive fallback
    }
  }

  // Fallback for browsers without View Transitions API: apply tokens immediately
  // and sweep a translucent tinted liquid ripple ring outward from origin (non-blocking)
  applyChange();
  const ring = document.createElement('div');
  ring.setAttribute('aria-hidden', 'true');
  ring.style.cssText = `
    position: fixed; inset: 0; pointer-events: none; z-index: 9998;
    background: radial-gradient(circle at ${x}px ${y}px, transparent 58%, var(--accent-1-tint) 76%, transparent 94%);
    clip-path: circle(0px at ${x}px ${y}px);
  `;
  document.body.appendChild(ring);
  fallbackOverlay = ring;
  const anim = ring.animate(
    [
      { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 0.9 },
      { clipPath: `circle(${Math.ceil(maxRadius)}px at ${x}px ${y}px)`, opacity: 0 },
    ],
    { duration: durationMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  );
  anim.onfinish = () => {
    ring.remove();
    if (fallbackOverlay === ring) fallbackOverlay = null;
  };
}
