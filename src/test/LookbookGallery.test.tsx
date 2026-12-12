import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ModeProvider } from '../context/ModeContext';
import { ThemeProvider } from '../context/ThemeContext';
import { LookbookGallery } from '../components/sections/LookbookGallery';
import { GALLERY_ITEMS } from '../data/gallery';
import { HERO_LOOKS } from '../data/looks';

const mocks = vi.hoisted(() => ({
  stopScroll: vi.fn(),
  startScroll: vi.fn(),
  observerCallback: null as IntersectionObserverCallback | null,
}));

vi.mock('../context/MotionContext', () => ({
  MotionProvider: ({ children }: { children: ReactNode }) => <>{children}</>,
  useMotion: () => ({
    lenis: null,
    isSmoothScrollEnabled: true,
    stopScroll: mocks.stopScroll,
    startScroll: mocks.startScroll,
  }),
}));

function mockMedia({
  hoverFine = true,
  reducedMotion = false,
  desktop = true,
}: {
  hoverFine?: boolean;
  reducedMotion?: boolean;
  desktop?: boolean;
}) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => {
      let matches = false;
      if (query.includes('hover: hover') && query.includes('pointer: fine')) {
        matches = hoverFine;
      } else if (query.includes('prefers-reduced-motion: reduce')) {
        matches = reducedMotion;
      } else if (query.includes('min-width: 768px')) {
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
      <ModeProvider>
        <ThemeProvider>
          <LookbookGallery />
        </ThemeProvider>
      </ModeProvider>
    </MotionConfig>,
  );
}

describe('LookbookGallery & LookbookLightbox (SHOW-04)', () => {
  beforeEach(() => {
    mocks.stopScroll.mockClear();
    mocks.startScroll.mockClear();
    mocks.observerCallback = null;
    mockMedia({ hoverFine: true, reducedMotion: false, desktop: true });

    class MockIO implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = '0px';
      readonly scrollMargin = '0px';
      readonly thresholds = [0.15];
      constructor(cb: IntersectionObserverCallback) {
        mocks.observerCallback = cb;
      }
      disconnect() {}
      observe() {}
      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
      unobserve() {}
    }
    Object.defineProperty(globalThis, 'IntersectionObserver', {
      writable: true,
      configurable: true,
      value: MockIO,
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    document.documentElement.style.cssText = '';
  });

  it('renders Lookbook heading, defaults to Spiral (SpiralTreeGallery) with 01 / 06 counter, and toggles to Grid view', () => {
    renderLookbook();

    expect(
      screen.getByRole('heading', { name: 'Lookbook' }),
    ).toBeInTheDocument();

    const spiralStage = screen.getByTestId('lookbook-spiral-stage');
    expect(spiralStage).toBeInTheDocument();
    expect(screen.getByTestId('spiral-axis-hairline')).toBeInTheDocument();
    expect(screen.getByTestId('spiral-active-indicator')).toHaveTextContent('01 / 06');
    expect(screen.queryByTestId('lookbook-grid')).not.toBeInTheDocument();
    expect(screen.queryByTestId('lookbook-act-two')).not.toBeInTheDocument();
    expect(screen.queryByText(/IN FOCUS/i)).not.toBeInTheDocument();

    const gridButton = screen.getByRole('button', { name: 'Grid' });
    fireEvent.click(gridButton);

    expect(gridButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('lookbook-grid')).toBeInTheDocument();
    expect(screen.queryByTestId('lookbook-spiral-stage')).not.toBeInTheDocument();
  });

  it('blooms active Spiral frame to full color, syncs :root --accent-primary while in view, and restores on scroll-out', () => {
    renderLookbook();

    const frame1 = screen.getByTestId(`spiral-frame-${GALLERY_ITEMS[0]!.id}`);
    const frame2 = screen.getByTestId(`spiral-frame-${GALLERY_ITEMS[1]!.id}`);
    expect(frame1.className).toContain('grayscale-0');
    expect(frame2.className).toContain('grayscale-[45%]');

    // Simulate #lookbook entering viewport
    act(() => {
      mocks.observerCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });

    expect(
      document.documentElement.style.getPropertyValue('--accent-primary'),
    ).toBe(GALLERY_ITEMS[0]!.accentColor);

    // Step to Frame 02 -> Frame 02 blooms & site accent shifts
    const nextButton = screen.getByRole('button', { name: 'Next spiral frame' });
    fireEvent.click(nextButton);

    expect(screen.getByTestId('spiral-active-indicator')).toHaveTextContent('02 / 06');
    expect(frame2.className).toContain('grayscale-0');
    expect(
      document.documentElement.style.getPropertyValue('--accent-primary'),
    ).toBe(GALLERY_ITEMS[1]!.accentColor);

    // Simulate #lookbook leaving viewport -> restores active Hero look accent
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

  it('renders snap fallback on mobile (< 768px) or prefers-reduced-motion: reduce', () => {
    mockMedia({ hoverFine: false, reducedMotion: true, desktop: false });
    renderLookbook();

    expect(screen.getByTestId('lookbook-spiral-snap-fallback')).toBeInTheDocument();
    expect(screen.queryByTestId('lookbook-spiral-stage')).not.toBeInTheDocument();
  });

  it('renders spiral-axis-glow and opens LookbookLightbox from Open Plate with Escape focus restoration', async () => {
    renderLookbook();

    expect(screen.getByTestId('spiral-axis-glow')).toBeInTheDocument();
    const activePanel = screen.getByTestId('spiral-active-panel');
    expect(within(activePanel).getByText(GALLERY_ITEMS[0]!.title)).toBeInTheDocument();

    const openPlateBtn = within(activePanel).getByRole('button', {
      name: 'Open Plate',
    });
    openPlateBtn.focus();
    fireEvent.click(openPlateBtn);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(mocks.stopScroll).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(mocks.startScroll).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(openPlateBtn);
  });

  it('switches to Stack mode, cycles plates with live :root accent sync, and opens LookbookLightbox', () => {
    renderLookbook();

    act(() => {
      mocks.observerCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });

    const stackBtn = screen.getByRole('button', { name: 'Stack' });
    fireEvent.click(stackBtn);

    expect(stackBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('lookbook-stack')).toBeInTheDocument();
    expect(screen.getByTestId('stack-active-indicator')).toHaveTextContent('01 / 06');
    expect(
      document.documentElement.style.getPropertyValue('--accent-primary'),
    ).toBe(GALLERY_ITEMS[0]!.accentColor);

    fireEvent.click(screen.getByRole('button', { name: 'Next stack plate' }));
    expect(screen.getByTestId('stack-active-indicator')).toHaveTextContent('02 / 06');
    expect(
      document.documentElement.style.getPropertyValue('--accent-primary'),
    ).toBe(GALLERY_ITEMS[1]!.accentColor);

    const openPlateBtn = within(screen.getByTestId('lookbook-stack')).getByRole(
      'button',
      { name: 'Open Plate' },
    );
    fireEvent.click(openPlateBtn);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByText(/IN FOCUS/i)).not.toBeInTheDocument();
  });
});
