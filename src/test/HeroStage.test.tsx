import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { HeroStage } from '../components/sections/HeroStage';
import { ModeProvider } from '../context/ModeContext';
import { ThemeProvider } from '../context/ThemeContext';
import { PROFILE } from '../data/profile';
import type { HeroLook } from '../data/types';

function mockMatchMedia(reducedMotion: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches:
        reducedMotion && query.includes('prefers-reduced-motion: reduce'),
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

function renderHeroStage(looks?: readonly HeroLook[]) {
  return render(
    <MotionConfig reducedMotion="user">
      <ModeProvider>
        <ThemeProvider looks={looks}>
          <HeroStage />
        </ThemeProvider>
      </ModeProvider>
    </MotionConfig>,
  );
}

describe('HeroStage & Dress-Palette Engine', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockMatchMedia(false);
    window.history.pushState({}, '', '/');
    document.documentElement.style.cssText = '';
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    window.history.pushState({}, '', '/');
  });

  it('renders Regular Mode headline, subtitle, header mark, glass nav pill, and SCROLL cue (SHOW-01)', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: 'Sipra Mohanty' }),
    ).toBeInTheDocument();
    expect(screen.getByText(new RegExp(PROFILE.subtitle))).toBeInTheDocument();
    expect(screen.getByText('SM')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Works' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Practice' })).toHaveAttribute(
      'href',
      '#practice',
    );
    expect(screen.getByRole('link', { name: 'Connect' })).toBeInTheDocument();
    expect(screen.getByText('SCROLL')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Explore About Me' }),
    ).toHaveAttribute('href', '#about');
  });

  it('renders Birthday Mode headline and 01/07 EDITION badge when ?preview=birthday is set (MODE-01)', () => {
    window.history.pushState({}, '', '/?preview=birthday');
    render(<App />);

    expect(
      screen.getByRole('heading', { name: 'Happy Birthday, Sipra Mohanty!' }),
    ).toBeInTheDocument();
    expect(screen.getByText('01/07 EDITION')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Lookbook' })).toHaveAttribute(
      'href',
      '#lookbook',
    );
    expect(
      screen.getByRole('link', { name: 'Explore Lookbook' }),
    ).toHaveAttribute('href', '#lookbook');
  });

  it('auto-advances every 2000ms and syncs :root dress-palette CSS variables (MODE-04, MODE-05)', () => {
    renderHeroStage();

    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#0D0608');

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#060C0A');
    expect(
      document.documentElement.style.getPropertyValue('--accent-primary'),
    ).toBe('#D0FA3F');
    expect(screen.getByText('Midnight Emerald')).toBeInTheDocument();
  });

  it('selects Look 03 immediately on click and updates :root CSS variables (MODE-04)', () => {
    renderHeroStage();

    const look03Button = screen.getByRole('button', {
      name: /Select look 03: Electric Cobalt/i,
    });
    fireEvent.click(look03Button);

    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#070A12');
    expect(
      document.documentElement.style.getPropertyValue('--accent-primary'),
    ).toBe('#3B82F6');
    expect(screen.getByText('Electric Cobalt')).toBeInTheDocument();
  });

  it('pauses 2000ms auto-advance on hover, focus, and manual Pause/Play toggle (MODE-04)', () => {
    renderHeroStage();

    const heroSection = screen.getByRole('region', { name: 'Hero Stage' });

    // Hover pauses auto-advance
    fireEvent.mouseEnter(heroSection);
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#0D0608');

    // Leaving resumes auto-advance
    fireEvent.mouseLeave(heroSection);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#060C0A');

    // Focus inside pauses auto-advance
    const look02Button = screen.getByRole('button', {
      name: /Select look 02: Midnight Emerald/i,
    });
    fireEvent.focus(look02Button);
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#060C0A');

    // Blur outside resumes auto-advance
    fireEvent.blur(look02Button, { relatedTarget: null });

    // Manual Pause button freezes auto-advance and updates aria-label
    const pauseButton = screen.getByRole('button', {
      name: 'Pause look auto-advance',
    });
    fireEvent.click(pauseButton);

    expect(
      screen.getByRole('button', { name: 'Play look auto-advance' }),
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#060C0A');
  });

  it('enforces >= 44px touch targets on look index buttons and Pause/Play button (UI-SPEC)', () => {
    renderHeroStage();

    const lookButtons = ['01', '02', '03', '04'].map((idx) =>
      screen.getByRole('button', { name: new RegExp(`Select look ${idx}:`, 'i') }),
    );
    const pauseButton = screen.getByRole('button', {
      name: 'Pause look auto-advance',
    });

    for (const button of [...lookButtons, pauseButton]) {
      expect(button.className).toContain('min-h-[44px]');
      expect(button.className).toContain('min-w-[44px]');
    }
  });

  it('disables 2000ms auto-advance under prefers-reduced-motion: reduce while keeping manual selection functional (MOTN-05)', () => {
    mockMatchMedia(true);
    renderHeroStage();

    act(() => {
      vi.advanceTimersByTime(6000);
    });

    // Still Look 01
    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#0D0608');

    // Manual selection still works
    fireEvent.click(
      screen.getByRole('button', { name: /Select look 04: Champagne Gold/i }),
    );
    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#0C0A07');
    expect(
      document.documentElement.style.getPropertyValue('--accent-primary'),
    ).toBe('#D4AF37');
  });

  it('renders empty state when looks array is empty and fallback frame on image error (UI-SPEC)', () => {
    const { unmount } = renderHeroStage([]);
    expect(
      screen.getByRole('heading', { name: 'No looks configured' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Add at least one look entry in src\/data\/looks\.ts to render the Hero Stage\./,
      ),
    ).toBeInTheDocument();
    unmount();

    renderHeroStage();
    const img = screen.getByRole('img');
    fireEvent.error(img);

    expect(
      screen.getByText(/Portrait failed to load — displaying curated fallback frame/),
    ).toBeInTheDocument();
  });
});
