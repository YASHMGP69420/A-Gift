import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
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
}: {
  hoverFine?: boolean;
  reducedMotion?: boolean;
}) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => {
      let matches = false;
      if (query.includes('hover: hover') && query.includes('pointer: fine')) {
        matches = hoverFine;
      } else if (query.includes('prefers-reduced-motion: reduce')) {
        matches = reducedMotion;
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
    mockMedia({ hoverFine: true, reducedMotion: false });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders Lookbook heading, defaults to Spatial view on desktop, and toggles to Grid view', () => {
    renderLookbook();

    expect(screen.getByRole('heading', { name: 'Lookbook' })).toBeInTheDocument();

    const spatialBtn = screen.getByRole('button', { name: /Spatial/i });
    const gridBtn = screen.getByRole('button', { name: /Grid/i });

    expect(spatialBtn).toHaveAttribute('aria-pressed', 'true');
    expect(gridBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('lookbook-spatial-stage')).toBeInTheDocument();
    expect(
      screen.getByTestId(`spatial-frame-${GALLERY_ITEMS[0].id}`),
    ).toHaveAttribute('data-cursor', 'DRAG');

    fireEvent.click(gridBtn);

    expect(spatialBtn).toHaveAttribute('aria-pressed', 'false');
    expect(gridBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('lookbook-grid')).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: `Inspect ${GALLERY_ITEMS[0].title} (${GALLERY_ITEMS[0].shootDate})`,
      }),
    ).toHaveAttribute('data-cursor', 'VIEW');
  });

  it('renders a touch-draggable snap deck on coarse/mobile pointers', () => {
    mockMedia({ hoverFine: false, reducedMotion: false });
    renderLookbook();

    expect(screen.getByTestId('lookbook-touch-deck')).toBeInTheDocument();
    expect(screen.queryByTestId('lookbook-spatial-stage')).not.toBeInTheDocument();
  });

  it('displays shoot dates and captions for frames from gallery data', () => {
    renderLookbook();

    for (const item of GALLERY_ITEMS) {
      expect(screen.getByText(item.shootDate)).toBeInTheDocument();
      expect(screen.getByText(item.caption)).toBeInTheDocument();
    }
  });

  it('opens LookbookLightbox on frame click, locks Lenis scroll, supports Next/Prev & Arrow keys, and restores focus on Escape', async () => {
    renderLookbook();

    const firstTrigger = screen.getByRole('button', {
      name: `Inspect ${GALLERY_ITEMS[0].title} (${GALLERY_ITEMS[0].shootDate})`,
    });

    fireEvent.click(firstTrigger);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(mocks.stopScroll).toHaveBeenCalledTimes(1);
    expect(screen.getByText(`01 / 0${GALLERY_ITEMS.length}`)).toBeInTheDocument();

    // Next button -> frame 02
    fireEvent.click(screen.getByRole('button', { name: 'Next lookbook frame' }));
    expect(screen.getByText(`02 / 0${GALLERY_ITEMS.length}`)).toBeInTheDocument();

    // Prev button -> frame 01
    fireEvent.click(screen.getByRole('button', { name: 'Previous lookbook frame' }));
    expect(screen.getByText(`01 / 0${GALLERY_ITEMS.length}`)).toBeInTheDocument();

    // ArrowLeft wraps to last frame (06)
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(
      screen.getByText(`0${GALLERY_ITEMS.length} / 0${GALLERY_ITEMS.length}`),
    ).toBeInTheDocument();

    // ArrowRight wraps back to first frame (01)
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByText(`01 / 0${GALLERY_ITEMS.length}`)).toBeInTheDocument();

    // Escape closes dialog, calls startScroll(), and restores focus to trigger
    fireEvent.keyDown(window, { key: 'Escape' });

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(mocks.startScroll).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(firstTrigger);
  });
});
