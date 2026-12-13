import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import gsap from 'gsap';
import { MotionConfig } from 'motion/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MagneticCursor } from '../components/chrome/MagneticCursor';
import { Magnet } from '../components/react-bits/Magnet';
import { ThemeProvider } from '../context/ThemeContext';

function mockMedia({
  hoverFine,
  reducedMotion,
}: {
  hoverFine: boolean;
  reducedMotion: boolean;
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

function renderWithTheme(ui: React.ReactNode) {
  return render(
    <MotionConfig reducedMotion="user">
      <ThemeProvider>{ui}</ThemeProvider>
    </MotionConfig>,
  );
}

describe('MagneticCursor & Magnet (MOTN-04)', () => {
  beforeEach(() => {
    document.documentElement.classList.remove('has-custom-cursor');
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    document.documentElement.classList.remove('has-custom-cursor');
  });

  it('does not mount MagneticCursor or add html.has-custom-cursor on coarse/touch pointers', () => {
    mockMedia({ hoverFine: false, reducedMotion: false });
    renderWithTheme(<MagneticCursor />);

    expect(screen.queryByTestId('magnetic-cursor')).not.toBeInTheDocument();
    expect(document.documentElement.classList.contains('has-custom-cursor')).toBe(
      false,
    );
  });

  it('does not mount MagneticCursor or add html.has-custom-cursor when prefers-reduced-motion is reduce', () => {
    mockMedia({ hoverFine: true, reducedMotion: true });
    renderWithTheme(<MagneticCursor />);

    expect(screen.queryByTestId('magnetic-cursor')).not.toBeInTheDocument();
    expect(document.documentElement.classList.contains('has-custom-cursor')).toBe(
      false,
    );
  });

  it('mounts dot + ring, toggles html.has-custom-cursor, and updates pill label on [data-cursor] hover', () => {
    mockMedia({ hoverFine: true, reducedMotion: false });

    const { unmount } = renderWithTheme(
      <>
        <MagneticCursor />
        <button type="button" data-cursor="VIEW">
          Look 01
        </button>
        <button type="button" data-cursor="PAUSE">
          Pause
        </button>
        <button type="button" data-cursor="INSPECT" data-cursor-variant="lens">
          Certification 01
        </button>
        <div data-cursor="DRAG">Canvas</div>
        <div data-cursor="BLOW">Candles</div>
      </>,
    );

    expect(screen.getByTestId('magnetic-cursor')).toBeInTheDocument();
    expect(screen.getByTestId('magnetic-cursor-dot')).toBeInTheDocument();
    expect(screen.getByTestId('magnetic-cursor-ring')).toBeInTheDocument();
    expect(document.documentElement.classList.contains('has-custom-cursor')).toBe(
      true,
    );

    const viewBtn = screen.getByRole('button', { name: 'Look 01' });
    fireEvent.pointerOver(viewBtn);
    expect(screen.getByTestId('magnetic-cursor-ring')).toHaveTextContent('VIEW');

    const pauseBtn = screen.getByRole('button', { name: 'Pause' });
    fireEvent.pointerOver(pauseBtn);
    expect(screen.getByTestId('magnetic-cursor-ring')).toHaveTextContent('PAUSE');

    fireEvent.pointerOver(screen.getByText('Canvas'));
    expect(screen.getByTestId('magnetic-cursor-ring')).toHaveTextContent('DRAG');

    fireEvent.pointerOver(screen.getByText('Candles'));
    expect(screen.getByTestId('magnetic-cursor-ring')).toHaveTextContent('BLOW');

    const certBtn = screen.getByRole('button', { name: 'Certification 01' });
    fireEvent.pointerOver(certBtn);
    expect(screen.getByTestId('magnetic-cursor')).toHaveAttribute('data-state', 'lens');
    expect(screen.getByTestId('magnetic-cursor')).toHaveAttribute('data-variant', 'lens');
    expect(screen.getByTestId('magnetic-cursor-ring')).toHaveTextContent('INSPECT');

    fireEvent.pointerOut(certBtn, { relatedTarget: null });
    expect(screen.getByTestId('magnetic-cursor-ring')).toHaveTextContent('');
    expect(screen.getByTestId('magnetic-cursor')).toHaveAttribute('data-state', 'idle');
    expect(screen.getByTestId('magnetic-cursor')).toHaveAttribute('data-variant', 'default');

    unmount();
    expect(document.documentElement.classList.contains('has-custom-cursor')).toBe(
      false,
    );
  });

  it('auto-expands on generic links/buttons and tracks pointerdown/pointerup compression', () => {
    mockMedia({ hoverFine: true, reducedMotion: false });
    const quickToSpy = vi.spyOn(gsap, 'quickTo');

    renderWithTheme(
      <>
        <MagneticCursor />
        <a href="#works">
          <span>Works</span>
          <span aria-hidden="true">Works</span>
        </a>
      </>,
    );

    const cursor = screen.getByTestId('magnetic-cursor');
    expect(cursor).toHaveAttribute('data-state', 'idle');
    expect(cursor).toHaveAttribute('data-pressed', 'false');

    fireEvent.pointerOver(screen.getByRole('link', { name: 'Works' }));
    expect(cursor).toHaveAttribute('data-state', 'labeled');
    expect(screen.getByTestId('magnetic-cursor-ring')).toHaveTextContent(/^Works$/);

    fireEvent.pointerDown(window);
    expect(cursor).toHaveAttribute('data-pressed', 'true');

    fireEvent.pointerUp(window);
    expect(cursor).toHaveAttribute('data-pressed', 'false');

    expect(quickToSpy).toHaveBeenCalled();
  });

  it('disables Magnet pull on coarse/touch pointers and under prefers-reduced-motion: reduce', () => {
    const gsapToSpy = vi.spyOn(gsap, 'to');

    mockMedia({ hoverFine: false, reducedMotion: false });
    const { unmount } = renderWithTheme(
      <Magnet>
        <button type="button">Touch Button</button>
      </Magnet>,
    );

    const touchWrapper = screen.getByText('Touch Button').parentElement!;
    expect(touchWrapper).toHaveAttribute('data-magnet-active', 'false');
    fireEvent.pointerMove(touchWrapper, { clientX: 80, clientY: 80 });
    expect(gsapToSpy).not.toHaveBeenCalled();
    unmount();

    mockMedia({ hoverFine: true, reducedMotion: true });
    renderWithTheme(
      <Magnet>
        <button type="button">Reduced Button</button>
      </Magnet>,
    );

    const reducedWrapper = screen.getByText('Reduced Button').parentElement!;
    expect(reducedWrapper).toHaveAttribute('data-magnet-active', 'false');
    fireEvent.pointerMove(reducedWrapper, { clientX: 80, clientY: 80 });
    expect(gsapToSpy).not.toHaveBeenCalled();
  });

  it('clamps Magnet pull within [-maxPull, +maxPull] on fine-pointer desktop and resets on pointerleave', () => {
    mockMedia({ hoverFine: true, reducedMotion: false });
    const gsapToSpy = vi.spyOn(gsap, 'to');

    renderWithTheme(
      <Magnet maxPull={10}>
        <button type="button">Desktop Button</button>
      </Magnet>,
    );

    const wrapper = screen.getByText('Desktop Button').parentElement!;
    expect(wrapper).toHaveAttribute('data-magnet-active', 'true');

    vi.spyOn(wrapper, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 100,
      width: 100,
      height: 40,
      right: 200,
      bottom: 140,
      x: 100,
      y: 100,
      toJSON: () => {},
    });

    // Far right/bottom edge -> clamped to +10, +10
    fireEvent.pointerMove(wrapper, { clientX: 250, clientY: 200 });
    expect(gsapToSpy).toHaveBeenCalledWith(
      wrapper,
      expect.objectContaining({ x: 10, y: 10 }),
    );

    // Far left/top edge -> clamped to -10, -10
    fireEvent.pointerMove(wrapper, { clientX: 0, clientY: 0 });
    expect(gsapToSpy).toHaveBeenCalledWith(
      wrapper,
      expect.objectContaining({ x: -10, y: -10 }),
    );

    // Leave resets to (0, 0)
    fireEvent.pointerLeave(wrapper);
    expect(gsapToSpy).toHaveBeenLastCalledWith(
      wrapper,
      expect.objectContaining({ x: 0, y: 0 }),
    );
  });
});
