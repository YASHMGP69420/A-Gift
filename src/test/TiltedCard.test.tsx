import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TiltedCard } from '../components/react-bits/TiltedCard';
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

describe('TiltedCard', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('activates 3D tilt and specular sheen on (hover: hover) and (pointer: fine) when reduced motion is off', () => {
    mockMedia({ hoverFine: true, reducedMotion: false });
    renderWithTheme(
      <TiltedCard data-cursor="CASE STUDY">
        <div>Editorial Project</div>
      </TiltedCard>,
    );

    const card = screen.getByText('Editorial Project').closest('[data-tilt-active]');
    expect(card).toHaveAttribute('data-tilt-active', 'true');
    expect(card).toHaveAttribute('data-cursor', 'CASE STUDY');
    expect(screen.getByTestId('tilted-card-sheen')).toBeInTheDocument();
  });

  it('disables 3D tilt and specular sheen on coarse/touch pointers', () => {
    mockMedia({ hoverFine: false, reducedMotion: false });
    renderWithTheme(
      <TiltedCard>
        <div>Touch Card</div>
      </TiltedCard>,
    );

    const card = screen.getByText('Touch Card').closest('[data-tilt-active]');
    expect(card).toHaveAttribute('data-tilt-active', 'false');
    expect(screen.queryByTestId('tilted-card-sheen')).not.toBeInTheDocument();
  });

  it('disables 3D tilt and specular sheen when prefersReducedMotion is true', () => {
    mockMedia({ hoverFine: true, reducedMotion: true });
    renderWithTheme(
      <TiltedCard>
        <div>Reduced Motion Card</div>
      </TiltedCard>,
    );

    const card = screen
      .getByText('Reduced Motion Card')
      .closest('[data-tilt-active]');
    expect(card).toHaveAttribute('data-tilt-active', 'false');
    expect(screen.queryByTestId('tilted-card-sheen')).not.toBeInTheDocument();
  });

  it('handles pointer move and leave events without throwing when active', () => {
    mockMedia({ hoverFine: true, reducedMotion: false });
    renderWithTheme(
      <TiltedCard maxTilt={8}>
        <div>Interactive Card</div>
      </TiltedCard>,
    );

    const card = screen.getByText('Interactive Card').closest('[data-tilt-active]') as HTMLElement;
    vi.spyOn(card, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 500,
      right: 400,
      bottom: 500,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.pointerMove(card, { clientX: 300, clientY: 125 });
    fireEvent.pointerLeave(card);

    expect(card).toHaveAttribute('data-tilt-active', 'true');
  });
});
