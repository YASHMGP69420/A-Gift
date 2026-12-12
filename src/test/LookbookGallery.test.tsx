import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ModeProvider } from '../context/ModeContext';
import { ThemeProvider } from '../context/ThemeContext';
import { LookbookGallery } from '../components/sections/LookbookGallery';
import { GALLERY_ITEMS } from '../data/gallery';

const mocks = vi.hoisted(() => ({
  stopScroll: vi.fn(),
  startScroll: vi.fn(),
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
    mockMedia({ hoverFine: true, reducedMotion: false, desktop: true });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders Lookbook heading, defaults to Spiral (SpiralTreeGallery) view with 1px axis hairline, and toggles to Grid view', () => {
    renderLookbook();

    expect(screen.getByRole('heading', { name: 'Lookbook' })).toBeInTheDocument();

    const spiralBtn = screen.getByRole('button', { name: /^Spiral$/i });
    const gridBtn = screen.getByRole('button', { name: /^Grid$/i });

    expect(spiralBtn).toHaveAttribute('aria-pressed', 'true');
    expect(gridBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('lookbook-spiral-stage')).toBeInTheDocument();
    expect(screen.getByTestId('spiral-axis-hairline')).toBeInTheDocument();
    expect(
      screen.getByTestId(`spiral-frame-${GALLERY_ITEMS[0].id}`),
    ).toHaveAttribute('data-cursor', 'VIEW');

    fireEvent.click(gridBtn);

    expect(spiralBtn).toHaveAttribute('aria-pressed', 'false');
    expect(gridBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('lookbook-grid')).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: `Inspect ${GALLERY_ITEMS[0].title} (${GALLERY_ITEMS[0].shootDate})`,
      }),
    ).toHaveAttribute('data-cursor', 'VIEW');
  });

  it('supports Prev/Next spiral frame stepping with live 01 / 06 counter', () => {
    renderLookbook();

    const indicator = screen.getByTestId('spiral-active-indicator');
    expect(indicator).toHaveTextContent(`01 / 0${GALLERY_ITEMS.length}`);

    const nextFrameBtn = screen.getByRole('button', { name: 'Next spiral frame' });
    const prevFrameBtn = screen.getByRole('button', { name: 'Previous spiral frame' });

    expect(prevFrameBtn).toBeDisabled();
    fireEvent.click(nextFrameBtn);
    expect(indicator).toHaveTextContent(`02 / 0${GALLERY_ITEMS.length}`);
    expect(prevFrameBtn).not.toBeDisabled();

    fireEvent.click(prevFrameBtn);
    expect(indicator).toHaveTextContent(`01 / 0${GALLERY_ITEMS.length}`);
    expect(prevFrameBtn).toBeDisabled();
  });

  it('renders touch-scrollable snap fallback on < 768px and under prefers-reduced-motion: reduce without ScrollTrigger pinning', () => {
    mockMedia({ hoverFine: false, reducedMotion: false, desktop: false });
    const { unmount } = renderLookbook();

    const mobileFallback = screen.getByTestId('lookbook-spiral-snap-fallback');
    expect(mobileFallback).toBeInTheDocument();
    expect(mobileFallback).toHaveClass('overflow-x-auto', 'snap-x');
    expect(screen.queryByTestId('lookbook-spiral-stage')).not.toBeInTheDocument();

    unmount();

    mockMedia({ hoverFine: true, reducedMotion: true, desktop: true });
    renderLookbook();

    const reducedFallback = screen.getByTestId('lookbook-spiral-snap-fallback');
    expect(reducedFallback).toBeInTheDocument();
    expect(reducedFallback).toHaveClass('overflow-x-auto', 'snap-x');
    expect(screen.queryByTestId('lookbook-spiral-stage')).not.toBeInTheDocument();
  });

  it('displays shoot dates and captions for frames from gallery data', () => {
    renderLookbook();

    for (const item of GALLERY_ITEMS) {
      expect(screen.getAllByText(item.shootDate).length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText(item.caption).length).toBeGreaterThanOrEqual(1);
    }
  });

  it('renders spiral-axis-glow and synchronizes spiral-active-panel with Next stepping and Open Plate lightbox trigger', async () => {
    renderLookbook();

    expect(screen.getByTestId('spiral-axis-glow')).toBeInTheDocument();

    const activePanel = screen.getByTestId('spiral-active-panel');
    expect(within(activePanel).getByText(GALLERY_ITEMS[0].title)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next spiral frame' }));
    expect(within(activePanel).getByText(GALLERY_ITEMS[1].title)).toBeInTheDocument();

    const openPlateBtn = within(activePanel).getByRole('button', { name: 'Open Plate' });
    fireEvent.click(openPlateBtn);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(mocks.stopScroll).toHaveBeenCalledTimes(1);
    expect(within(dialog).getByText(`02 / 0${GALLERY_ITEMS.length}`)).toBeInTheDocument();

    await waitFor(() => {
      expect(within(dialog).getByLabelText('Close lightbox')).toHaveFocus();
    });

    fireEvent.keyDown(window, { key: 'Escape' });

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(mocks.startScroll).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(openPlateBtn);
  });

  it('opens LookbookLightbox on frame click, locks Lenis scroll, supports Next/Prev & Arrow keys, and restores focus on Escape', async () => {
    mockMedia({ hoverFine: true, reducedMotion: true, desktop: true });
    renderLookbook();

    const firstTrigger = screen.getByRole('button', {
      name: `Inspect ${GALLERY_ITEMS[0].title} (${GALLERY_ITEMS[0].shootDate})`,
    });

    fireEvent.click(firstTrigger);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(mocks.stopScroll).toHaveBeenCalledTimes(1);
    expect(within(dialog).getByText(`01 / 0${GALLERY_ITEMS.length}`)).toBeInTheDocument();

    // Next button -> frame 02
    fireEvent.click(within(dialog).getByRole('button', { name: 'Next lookbook frame' }));
    expect(within(dialog).getByText(`02 / 0${GALLERY_ITEMS.length}`)).toBeInTheDocument();

    // Prev button -> frame 01
    fireEvent.click(within(dialog).getByRole('button', { name: 'Previous lookbook frame' }));
    expect(within(dialog).getByText(`01 / 0${GALLERY_ITEMS.length}`)).toBeInTheDocument();

    // ArrowLeft wraps to last frame (06)
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(
      within(dialog).getByText(`0${GALLERY_ITEMS.length} / 0${GALLERY_ITEMS.length}`),
    ).toBeInTheDocument();

    // ArrowRight wraps back to first frame (01)
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(within(dialog).getByText(`01 / 0${GALLERY_ITEMS.length}`)).toBeInTheDocument();

    // Escape closes dialog, calls startScroll(), and restores focus to trigger
    fireEvent.keyDown(window, { key: 'Escape' });

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(mocks.startScroll).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(firstTrigger);
  });
});
