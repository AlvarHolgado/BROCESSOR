// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { matchesMediaQuery, useIsMobile, useMediaQuery } from './useMediaQuery';
import { MEDIA } from '../styles/theme';

type Listener = () => void;

function installMatchMedia(initial: boolean) {
  let matches = initial;
  const listeners = new Set<Listener>();
  const matchMedia = vi.fn((query: string) => ({
    get matches() {
      return matches;
    },
    media: query,
    addEventListener: (_: string, listener: Listener) => listeners.add(listener),
    removeEventListener: (_: string, listener: Listener) => listeners.delete(listener),
  }));
  Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value: matchMedia });
  return {
    matchMedia,
    set(next: boolean) {
      matches = next;
      listeners.forEach((listener) => listener());
    },
    listenerCount: () => listeners.size,
  };
}

afterEach(() => {
  // jsdom ships without matchMedia: restore that so other tests keep the desktop default.
  delete (window as { matchMedia?: unknown }).matchMedia;
});

describe('useMediaQuery', () => {
  it('reports false when matchMedia is unavailable (jsdom / old browsers)', () => {
    delete (window as { matchMedia?: unknown }).matchMedia;
    const { result } = renderHook(() => useMediaQuery(MEDIA.mobile));
    expect(result.current).toBe(false);
    expect(matchesMediaQuery(MEDIA.mobile)).toBe(false);
  });

  it('reads the current match and follows changes', () => {
    const media = installMatchMedia(true);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(true);
    expect(media.matchMedia).toHaveBeenCalledWith(MEDIA.mobile);

    act(() => media.set(false));
    expect(result.current).toBe(false);
  });

  it('unsubscribes on unmount', () => {
    const media = installMatchMedia(false);
    const { unmount } = renderHook(() => useMediaQuery('(max-width: 10px)'));
    expect(media.listenerCount()).toBe(1);
    unmount();
    expect(media.listenerCount()).toBe(0);
  });
});
