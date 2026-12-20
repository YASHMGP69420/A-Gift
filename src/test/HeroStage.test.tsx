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

function dispatchPointer(
  target: Element,
  type: 'pointerdown' | 'pointermove' | 'pointerup',
  props: {
    clientX: number;
    clientY: number;
    pointerId: number;
    pointerType?: string;
    button?: number;
  },
) {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX: props.clientX,
    clientY: props.clientY,
    button: props.button ?? 0,
  });
  Object.defineProperty(event, 'pointerId', { value: props.pointerId });
  Object.defineProperty(event, 'pointerType', {
    value: props.pointerType ?? 'mouse',
  });
  target.dispatchEvent(event);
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
      screen.getByText(/Portfolio visuals are currently unavailable\./),
    ).toBeInTheDocument();
    unmount();

    renderHeroStage();
    const img = screen.getByRole('img');
    fireEvent.error(img);

    expect(
      screen.getByText(/Media unavailable — displaying fallback frame\./),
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

  it('keeps TopNav single-row with visible 01/07 toggle at 375px in Birthday Mode (D-01, D-04)', () => {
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
    expect(header.className).toContain('h-14');
    expect(screen.getByRole('link', { name: 'SM' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Toggle navigation menu' }),
    ).toBeInTheDocument();

    const polaroidBtn = screen.getByRole('button', {
      name: 'Trigger Polaroid Rain',
    });
    expect(polaroidBtn).toBeInTheDocument();
    expect(polaroidBtn.className).toContain('min-h-[48px]');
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

  it('switches from Look 01 to Look 02 on horizontal left pointer drag across .hero-stage-frame (LIQUID-01, LIQUID-02)', () => {
    renderHeroStage();

    const heroSection = screen.getByRole('region', { name: 'Hero Stage' });
    const heroFrame = heroSection.querySelector('.hero-stage-frame') as HTMLElement;
    expect(heroFrame).not.toBeNull();
    expect(heroFrame.style.touchAction).toBe('pan-y pinch-zoom');

    act(() => {
      dispatchPointer(heroFrame, 'pointerdown', {
        clientX: 300,
        clientY: 200,
        pointerId: 1,
        pointerType: 'mouse',
        button: 0,
      });
      dispatchPointer(heroFrame, 'pointermove', {
        clientX: 160,
        clientY: 204,
        pointerId: 1,
        pointerType: 'mouse',
      });
      dispatchPointer(heroFrame, 'pointerup', {
        clientX: 160,
        clientY: 204,
        pointerId: 1,
        pointerType: 'mouse',
      });
    });

    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#060C0A');
    expect(
      document.documentElement.style.getPropertyValue('--accent-primary'),
    ).toBe('#D0FA3F');
    expect(screen.getByText('Midnight Emerald')).toBeInTheDocument();
  });

  it('wraps cleanly from Look 01 to Look 04 on horizontal right pointer drag across .hero-stage-frame (LIQUID-02)', () => {
    renderHeroStage();

    const heroSection = screen.getByRole('region', { name: 'Hero Stage' });
    const heroFrame = heroSection.querySelector('.hero-stage-frame') as HTMLElement;
    expect(heroFrame).not.toBeNull();

    act(() => {
      dispatchPointer(heroFrame, 'pointerdown', {
        clientX: 160,
        clientY: 200,
        pointerId: 2,
        pointerType: 'touch',
      });
      dispatchPointer(heroFrame, 'pointermove', {
        clientX: 300,
        clientY: 204,
        pointerId: 2,
        pointerType: 'touch',
      });
      dispatchPointer(heroFrame, 'pointerup', {
        clientX: 300,
        clientY: 204,
        pointerId: 2,
        pointerType: 'touch',
      });
    });

    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#08090F');
    expect(
      document.documentElement.style.getPropertyValue('--accent-primary'),
    ).toBe('#818CF8');
    expect(screen.getByText('Periwinkle Couture')).toBeInTheDocument();
  });

  it('keeps GooeyNav look buttons and Pause button interactive without drag capture interference (LIQUID-03)', () => {
    renderHeroStage();

    const look03Button = screen.getByRole('button', {
      name: /Select look 03: Electric Cobalt/i,
    });
    fireEvent.pointerDown(look03Button, {
      clientX: 200,
      clientY: 300,
      pointerId: 3,
      pointerType: 'mouse',
      button: 0,
    });
    fireEvent.pointerMove(look03Button, {
      clientX: 120,
      clientY: 300,
      pointerId: 3,
      pointerType: 'mouse',
    });
    fireEvent.pointerUp(look03Button, {
      clientX: 120,
      clientY: 300,
      pointerId: 3,
      pointerType: 'mouse',
    });
    fireEvent.click(look03Button);

    expect(
      document.documentElement.style.getPropertyValue('--surface-tint'),
    ).toBe('#070A12');
    expect(screen.getByText('Electric Cobalt')).toBeInTheDocument();

    const pauseButton = screen.getByRole('button', {
      name: 'Pause look auto-advance',
    });
    fireEvent.pointerDown(pauseButton, {
      clientX: 250,
      clientY: 300,
      pointerId: 4,
      pointerType: 'mouse',
      button: 0,
    });
    fireEvent.click(pauseButton);

    expect(
      screen.getByRole('button', { name: 'Play look auto-advance' }),
    ).toBeInTheDocument();
  });

  it('mounts dual-layer FloralHeroText in Regular and Birthday modes with single accessible <h1> and single floral-hero-canvas', () => {
    // Regular Mode
    renderHeroStage();
    expect(screen.getAllByRole('heading')).toHaveLength(1);
    expect(screen.getAllByTestId('floral-hero-canvas')).toHaveLength(1);
    const regularTransitionCanvas = screen.getByTestId(
      'floral-hero-canvas-transition',
    );
    expect(regularTransitionCanvas).toBeInTheDocument();
    const regularTransitionWrapper = regularTransitionCanvas.parentElement!;
    expect(regularTransitionWrapper.className).toContain('pointer-events-none');
    const regularHiddenHeading = regularTransitionWrapper.querySelector('h1');
    expect(regularHiddenHeading).toHaveAttribute('aria-hidden', 'true');
    expect(regularHiddenHeading).toHaveAttribute('role', 'none');

    cleanup();

    // Birthday Mode
    window.history.pushState({}, '', '/?preview=birthday');
    renderHeroStage();
    expect(screen.getAllByRole('heading')).toHaveLength(1);
    expect(screen.getAllByTestId('floral-hero-canvas')).toHaveLength(1);
    const birthdayTransitionCanvas = screen.getByTestId(
      'floral-hero-canvas-transition',
    );
    expect(birthdayTransitionCanvas).toBeInTheDocument();
    const birthdayTransitionWrapper = birthdayTransitionCanvas.parentElement!;
    expect(birthdayTransitionWrapper.className).toContain('pointer-events-none');
    const birthdayHiddenHeading = birthdayTransitionWrapper.querySelector('h1');
    expect(birthdayHiddenHeading).toHaveAttribute('aria-hidden', 'true');
    expect(birthdayHiddenHeading).toHaveAttribute('role', 'none');
  });
});
