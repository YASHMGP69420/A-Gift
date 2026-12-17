import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FloatingScrollTop } from '../components/chrome/FloatingScrollTop';
import { Dock } from '../components/react-bits/Dock';
import { ModeProvider } from '../context/ModeContext';
import { ThemeProvider } from '../context/ThemeContext';

function mockMatchMedia(reducedMotion = false, coarsePointer = false) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches:
        (reducedMotion && query.includes('prefers-reduced-motion: reduce')) ||
        (coarsePointer && query.includes('pointer: coarse')),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <ModeProvider>
      <ThemeProvider>{ui}</ThemeProvider>
    </ModeProvider>,
  );
}

describe('FloatingScrollTop & Dock mobile touch UX (D-07, D-08)', () => {
  beforeEach(() => {
    mockMatchMedia();
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: 800,
    });
    Object.defineProperty(window, 'scrollY', {
      writable: true,
      configurable: true,
      value: 700,
    });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('D-07: renders 1.5s "Pull down & sling" micro-hint when SlingButton is tapped without dragging', async () => {
    vi.useFakeTimers();
    const onScrollTop = vi.fn();

    renderWithProviders(<FloatingScrollTop onScrollTop={onScrollTop} />);

    const slingBtn = screen.getByRole('button', {
      name: 'Drag and sling to scroll to top',
    });

    fireEvent.pointerDown(slingBtn, {
      button: 0,
      pointerId: 1,
      pointerType: 'touch',
      clientX: 40,
      clientY: 700,
    });
    fireEvent.pointerUp(slingBtn, {
      pointerId: 1,
      clientX: 40,
      clientY: 700,
    });

    expect(onScrollTop).not.toHaveBeenCalled();

    const hint = screen.getByRole('status');
    expect(hint).toHaveTextContent('Pull down & sling');

    await act(async () => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.getByRole('status')).toHaveAttribute('inert');

    await act(async () => {
      vi.advanceTimersByTime(250);
    });

    expect(screen.queryByRole('status')).toBeNull();
  });

  it('D-08: positions FloatingScrollTop above Dock clearance and gives Dock items 44px+ targets with aria-labels', () => {
    const { container } = renderWithProviders(
      <>
        <FloatingScrollTop onScrollTop={vi.fn()} />
        <Dock
          items={[
            {
              id: 'works',
              label: 'Works',
              icon: <span aria-hidden="true">W</span>,
              onClick: vi.fn(),
            },
            {
              id: 'about',
              label: '',
              icon: <span aria-hidden="true">A</span>,
              onClick: vi.fn(),
            },
          ]}
        />
      </>,
    );

    const floatingWrapper = container.querySelector(
      '.bottom-\\[calc\\(env\\(safe-area-inset-bottom\\)\\+6rem\\)\\]',
    );
    expect(floatingWrapper).not.toBeNull();

    const worksBtn = screen.getByRole('button', { name: 'Works' });
    const fallbackBtn = screen.getByRole('button', { name: 'Section' });

    expect(worksBtn).toHaveClass('min-h-[48px]', 'min-w-[48px]');
    expect(fallbackBtn).toHaveClass('min-h-[48px]', 'min-w-[48px]');
  });

  it('triggers onScrollTop when pulled down ~40px and released on a coarse touch pointer', () => {
    mockMatchMedia(false, true);
    const onScrollTop = vi.fn();

    renderWithProviders(<FloatingScrollTop onScrollTop={onScrollTop} />);

    const slingBtn = screen.getByRole('button', {
      name: 'Drag and sling to scroll to top',
    });

    fireEvent.pointerDown(slingBtn, {
      button: 0,
      pointerId: 2,
      pointerType: 'touch',
      clientX: 40,
      clientY: 660,
    });
    fireEvent.pointerMove(slingBtn, {
      pointerId: 2,
      pointerType: 'touch',
      clientX: 40,
      clientY: 700,
    });
    fireEvent.pointerUp(slingBtn, {
      pointerId: 2,
      pointerType: 'touch',
      clientX: 40,
      clientY: 700,
    });

    expect(onScrollTop).toHaveBeenCalledTimes(1);
  });
});
