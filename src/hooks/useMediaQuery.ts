/**
 * Subscribes a component to a CSS media query, so layout decisions that a
 * stylesheet alone cannot make (a different component tree, a different
 * initial state — e.g. the chat starting collapsed on phones) can follow the
 * viewport. Inline style objects cannot hold media queries, so this is the
 * single place the TS side learns "are we on a phone?"; pure styling
 * differences stay in global.css's mobile block instead.
 *
 * Environments without matchMedia (jsdom in the unit tests, very old
 * browsers) simply report `false`, i.e. the existing desktop layout.
 */

import { useSyncExternalStore } from 'react';
import { MEDIA } from '../styles/theme';

function canMatchMedia(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function';
}

/** Synchronous, non-reactive read — for initial useState values that must not wait a render. */
export function matchesMediaQuery(query: string): boolean {
  return canMatchMedia() ? window.matchMedia(query).matches : false;
}

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      if (!canMatchMedia()) {
        return () => undefined;
      }
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    () => matchesMediaQuery(query),
    () => false
  );
}

/** True on phone-sized viewports (below BREAKPOINTS.md) — see MEDIA.mobile in theme.ts. */
export function useIsMobile(): boolean {
  return useMediaQuery(MEDIA.mobile);
}
