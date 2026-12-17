import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LookbookGallery } from '../components/sections/LookbookGallery';
import { ModeProvider } from '../context/ModeContext';
import { ThemeProvider } from '../context/ThemeContext';
import { GALLERY_ITEMS } from '../data/gallery';
import { HERO_LOOKS } from '../data/looks';

const mocks = vi.hoisted(() => ({
  observerCallback: null as IntersectionObserverCallback | null,
}));

vi.mock('../context/MotionContext', () => ({
  useMotion: () => ({
    lenis: null,
    isScrollLocked: false,
    stopScroll: vi.fn(),
    startScroll: vi.fn(),
  }),
  useOptionalMotion: () => null,
}));

function mockMedia({
  hoverFine = true,
  reducedMotion = false,
  desktop = true,
} = {}) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => {
      let matches = false;
      if (query.includes('hover: hover') && query.includes('pointer: fine')) {
        matches = hoverFine;
      } else if (query.includes('prefers-reduced-motion: reduce')) {
        matches = reducedMotion;
      } else if (query.includes('(min-width: 768px)')) {
        matches = desktop;
      }

      return {
        matches,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      };
    },
  });
}

function renderLookbook() {
  return render(
    <MotionConfig reducedMotion="user">
      <ModeProvider initialMode="birthday">
        <ThemeProvider>
          <LookbookGallery />
        </ThemeProvider>
      </ModeProvider>
    </MotionConfig>,
  );
}

describe('LookbookGallery with FlexCarousel (SHOW-04)', () => {
  beforeEach(() => {
    mockMedia({ hoverFine: true, reducedMotion: false, desktop: true });
    document.documentElement.style.cssText = '';

    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback) {
          mocks.observerCallback = callback;
        }
        observe() {}
        disconnect() {}
        unobserve() {}
      },
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.documentElement.style.cssText = '';
  });

  it('renders Lookbook heading, FlexCarousel stage, and preset switcher pills', () => {
    renderLookbook();

    expect(
      screen.getByRole('heading', { name: 'Lookbook' }),
    ).toBeInTheDocument();

    const carousel = screen.getByTestId('flex-carousel');
    expect(carousel).toBeInTheDocument();
    expect(carousel).toHaveAttribute('data-preset', 'liquid');
    expect(screen.queryByTestId('lookbook-spiral-stage')).toBeNull();

    const vortexBtn = screen.getByRole('button', { name: 'Vortex' });
    fireEvent.click(vortexBtn);
    expect(carousel).toHaveAttribute('data-preset', 'vortex');
  });

  it('syncs :root --accent-primary while #lookbook is in view and restores Hero accent on scroll-out', () => {
    renderLookbook();

    act(() => {
      mocks.observerCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });

    expect(
      document.documentElement.style.getPropertyValue('--accent-primary'),
    ).toBe(GALLERY_ITEMS[0]!.accentColor);

    // Click second fallback plate when WebGL2 is unavailable in jsdom
    const fallback = screen.getByTestId('flex-carousel-fallback');
    const buttons = fallback.querySelectorAll('button');
    fireEvent.click(buttons[1]!);

    expect(
      document.documentElement.style.getPropertyValue('--accent-primary'),
    ).toBe(GALLERY_ITEMS[1]!.accentColor);

    act(() => {
      mocks.observerCallback?.(
        [{ isIntersecting: false } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });

    expect(
      document.documentElement.style.getPropertyValue('--accent-primary'),
    ).toBe(HERO_LOOKS[0]!.palette.accentPrimary);
  });

  it('renders mobile/tablet horizontal snap carousel with bottom overlay cards and lg:hidden scoping', () => {
    renderLookbook();

    const mobileRail = screen.getByTestId('lookbook-mobile-rail');
    expect(mobileRail.className).toContain('snap-x');
    expect(mobileRail.className).toContain('snap-mandatory');
    expect(mobileRail.className).toContain('lg:hidden');

    const cards = mobileRail.querySelectorAll('button');
    expect(cards.length).toBe(GALLERY_ITEMS.length);
    expect(cards[0]?.className).toContain('w-[78vw]');
    expect(cards[0]?.className).toContain('snap-start');

    fireEvent.click(cards[1]!);
    expect(cards[1]).toHaveAttribute('aria-pressed', 'true');
  });

  it('enforces 48px+ mobile touch target with 12px label on Next · Selected Works button and preserves md:/lg: desktop sizes (D-05, D-06)', () => {
    renderLookbook();

    const nextBtn = screen.getByRole('button', {
      name: 'Scroll past Lookbook to Selected Works',
    });
    expect(nextBtn.className).toContain('min-h-[48px]');
    expect(nextBtn.className).toContain('md:min-h-[44px]');
    expect(nextBtn.className).toContain('lg:min-h-[36px]');
    expect(nextBtn.className).toContain('text-[12px]');
    expect(nextBtn.className).toContain('md:text-[10px]');
  });
});
