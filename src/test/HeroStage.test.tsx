import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { TopNav } from '../components/chrome/TopNav';
import { HeroStage } from '../components/sections/HeroStage';
import { ModeProvider } from '../context/ModeContext';
import { ThemeProvider } from '../context/ThemeContext';
import { PROFILE } from '../data/profile';
import type { HeroLook } from '../data/types';

function mockMatchMedia(reducedMotion: boolean, mobileViewport = false) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches:
        (reducedMotion && query.includes('prefers-reduced-motion: reduce')) ||
        (mobileViewport && query.includes('max-width: 767px')),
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
  const initialInnerWidth = window.innerWidth;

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
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: initialInnerWidth,
    });
  });

  it('renders Regular Mode headline, subtitle, header mark, glass nav pill, and SCROLL cue (SHOW-01)', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: 'Sipra Mohanty' }),
    ).toBeInTheDocument();
    expect(screen.getByText(new RegExp(PROFILE.subtitle))).toBeInTheDocument();
    expect(screen.getAllByText('SM')[0]).toBeInTheDocument();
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

  it('auto-advances every 3000ms and syncs :root dress-palette CSS variables (MODE-04, MODE-05)', () => {
    renderHeroStage();

    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#0D0608');

    act(() => {
      vi.advanceTimersByTime(3000);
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

  it('continues 3000ms auto-advance on hover/focus and pauses only via the Pause/Play toggle (MODE-04)', () => {
    renderHeroStage();

    const heroSection = screen.getByRole('region', { name: 'Hero Stage' });

    // Pointer hover remains visual-only and does not pause auto-advance.
    const heroFrame = heroSection.querySelector('.hero-stage-frame');
    expect(heroFrame).not.toBeNull();
    fireEvent.pointerEnter(heroFrame!, { pointerType: 'mouse' });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#060C0A');

    // Focus inside does not silently pause auto-advance
    const look02Button = screen.getByRole('button', {
      name: /Select look 02: Midnight Emerald/i,
    });
    fireEvent.focus(look02Button);
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#070A12');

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
    ).toBe('#070A12');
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

  it('disables 3000ms auto-advance under prefers-reduced-motion: reduce while keeping manual selection functional (MOTN-05)', () => {
    mockMatchMedia(true);
    renderHeroStage();

    act(() => {
      vi.advanceTimersByTime(9000);
    });

    // Still Look 01
    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#0D0608');

    // Manual selection still works
    fireEvent.click(
      screen.getByRole('button', { name: /Select look 04: Periwinkle Couture/i }),
    );
    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#08090F');
    expect(
      document.documentElement.style.getPropertyValue('--accent-primary'),
    ).toBe('#818CF8');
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

  it('renders floral-hero-canvas in both Regular Mode and Birthday Mode', () => {
    const { unmount } = renderHeroStage();
    const regularCanvas = screen.getByTestId('floral-hero-canvas');
    expect(regularCanvas).toBeInTheDocument();
    expect(regularCanvas.className).toContain('-inset-x-6');
    expect(regularCanvas.className).toContain('-bottom-14');
    expect(regularCanvas.parentElement?.className).toContain('isolate');
    expect(regularCanvas.parentElement?.className).toContain('z-10');
    expect(
      screen.getByRole('heading', { name: 'Sipra Mohanty' }),
    ).toBeInTheDocument();
    const regularSubtitle = screen.getByText(/Software Engineering Portfolio/);
    expect(regularSubtitle.className).toContain('z-30');
    unmount();

    window.history.pushState({}, '', '/?preview=birthday');
    renderHeroStage();
    expect(screen.getByTestId('floral-hero-canvas')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Happy Birthday, Sipra Mohanty!' }),
    ).toBeInTheDocument();
    const birthdaySubtitle = screen.getByText(/01\/07 Edition — A year of quiet poise/);
    expect(birthdaySubtitle.className).toContain('z-30');
  });

  it('keeps TopNav single-row with visible 01/07 toggle at 375px in Birthday Mode (D-01)', () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375,
    });
    window.history.pushState({}, '', '/?preview=birthday');

    render(
      <MotionConfig reducedMotion="user">
        <ModeProvider>
          <TopNav />
        </ModeProvider>
      </MotionConfig>,
    );

    const header = screen.getByRole('banner', { name: 'Primary navigation' });
    expect(header.className).toContain('px-2');
    expect(header.className).toContain('max-[380px]:px-1');

    const nav = screen.getByRole('navigation', { name: 'Primary sections' });
    expect(nav.className).toContain('flex-nowrap');

    const polaroidBtn = screen.getByRole('button', {
      name: 'Trigger Polaroid Rain',
    });
    expect(polaroidBtn).toBeInTheDocument();
    expect(polaroidBtn.className).toContain('max-lg:min-h-[44px]');
    expect(polaroidBtn.parentElement?.style.width).not.toBe('0px');
  });

  it('stacks HeroStage on mobile without -mt-12 overlap and preserves lg:+ desktop classes (D-02, D-03, D-11)', () => {
    renderHeroStage();

    const heroSection = screen.getByRole('region', { name: 'Hero Stage' });
    expect(heroSection.querySelector('.-mt-12')).toBeNull();

    const heading = screen.getByRole('heading', { name: 'Sipra Mohanty' });
    expect(heading.className).toContain('md:text-[clamp(48px,7.2vw,84px)]');
    expect(heading.className).toContain('lg:text-[clamp(38px,9.5vw,136px)]');

    const switcherRow = heroSection.querySelector('.lg\\:flex-row');
    expect(switcherRow).not.toBeNull();
    expect(switcherRow?.className).toContain('md:flex-col');
    expect(switcherRow?.className).toContain('lg:items-end');
  });

  it('skips blur-[56px] ambient image on < 768px and renders dress-palette radial-gradient glow (D-02, D-06)', () => {
    mockMatchMedia(false, true);
    renderHeroStage();

    const heroSection = screen.getByRole('region', { name: 'Hero Stage' });
    expect(heroSection.querySelector('img[class*="blur-[56px]"]')).toBeNull();

    const ambientWrapper = heroSection.querySelector('[aria-hidden="true"]');
    const gradientDiv = ambientWrapper?.querySelector('div[style*="radial-gradient"]');
    expect(gradientDiv).not.toBeNull();
    expect(gradientDiv?.getAttribute('style')).toContain('0.28');
  });

  it('renders blur-[56px] ambient image on >= 768px desktop (D-02, D-06)', () => {
    mockMatchMedia(false, false);
    renderHeroStage();

    const heroSection = screen.getByRole('region', { name: 'Hero Stage' });
    expect(heroSection.querySelector('img[class*="blur-[56px]"]')).not.toBeNull();
  });

  it('enforces 48px+ mobile touch targets with 12px-13px labels and md: desktop restoration on HeroStage controls (D-05, D-06)', () => {
    window.history.pushState({}, '', '/?preview=birthday');
    renderHeroStage();

    const lookButtons = ['01', '02', '03', '04'].map((idx) =>
      screen.getByRole('button', { name: new RegExp(`Select look ${idx}:`, 'i') }),
    );
    for (const button of lookButtons) {
      expect(button.className).toContain('min-h-[48px]');
      expect(button.className).toContain('min-w-[48px]');
      expect(button.className).toContain('md:min-h-[44px]');
      expect(button.className).toContain('md:min-w-[44px]');
      expect(button.className).toContain('text-[13px]');
      expect(button.className).toContain('md:text-[12px]');
    }

    const pauseButton = screen.getByRole('button', {
      name: 'Pause look auto-advance',
    });
    expect(pauseButton.className).toContain('min-h-[48px]');
    expect(pauseButton.className).toContain('min-w-[48px]');
    expect(pauseButton.className).toContain('md:min-h-[44px]');
    expect(pauseButton.className).toContain('md:min-w-[44px]');

    const popButton = screen.getByRole('button', {
      name: 'Pop celebration confetti',
    });
    expect(popButton.className).toContain('min-h-[48px]');
    expect(popButton.className).toContain('min-w-[48px]');
    expect(popButton.className).toContain('md:min-h-[44px]');
    expect(popButton.className).toContain('md:min-w-[44px]');
    expect(popButton.className).toContain('text-[12px]');
    expect(popButton.className).toContain('md:text-[11px]');

    const scrollLink = screen.getByRole('link', { name: 'Explore Lookbook' });
    expect(scrollLink.className).toContain('min-h-[48px]');
    expect(scrollLink.className).toContain('md:min-h-0');
    expect(scrollLink.className).toContain('md:py-1');
    expect(scrollLink.className).toContain('text-[12px]');
    expect(scrollLink.className).toContain('md:text-[11px]');
  });
});
