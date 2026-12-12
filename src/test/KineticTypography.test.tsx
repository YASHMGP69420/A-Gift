import { cleanup, render, screen } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BlurText } from '../components/react-bits/BlurText';
import {
  ScrollVelocity,
  type ScrollVelocityItem,
} from '../components/react-bits/ScrollVelocity';
import { SplitText } from '../components/react-bits/SplitText';
import { ThemeProvider } from '../context/ThemeContext';

const MARQUEE_ITEMS: readonly ScrollVelocityItem[] = [
  { text: 'SIPRA MOHANTY', variant: 'serif-outline' },
  { text: 'EDITORIAL', variant: 'grotesk-solid' },
];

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

function renderWithProviders(ui: ReactNode) {
  return render(
    <MotionConfig reducedMotion="user">
      <ThemeProvider>{ui}</ThemeProvider>
    </MotionConfig>,
  );
}

describe('KineticTypography primitives', () => {
  beforeEach(() => {
    mockMatchMedia(false);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('SplitText renders accessible heading text and preserves aria-label', async () => {
    renderWithProviders(
      <SplitText as="h1" text="Sipra Mohanty" scrollTrigger={false} />,
    );

    const heading = screen.getByRole('heading', { name: 'Sipra Mohanty' });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveAttribute('aria-label', 'Sipra Mohanty');
    expect(heading.textContent).toBe('Sipra Mohanty');
  });

  it('SplitText skips GSAP splitting and renders immediately under prefers-reduced-motion: reduce', () => {
    mockMatchMedia(true);
    renderWithProviders(<SplitText as="h2" text="Editorial Showcase" />);

    const heading = screen.getByRole('heading', { name: 'Editorial Showcase' });
    expect(heading).toBeInTheDocument();
    expect(heading.textContent).toBe('Editorial Showcase');
  });

  it('BlurText renders subtitle text with motion/react and degrades cleanly under reduced motion', () => {
    const { unmount } = renderWithProviders(
      <BlurText as="p" text="Creative Portfolio · Koraput" />,
    );
    expect(screen.getByText('Creative Portfolio · Koraput')).toBeInTheDocument();
    unmount();

    mockMatchMedia(true);
    renderWithProviders(
      <BlurText as="p" text="Static Reduced Motion Subtitle" />,
    );
    const staticSubtitle = screen.getByText('Static Reduced Motion Subtitle');
    expect(staticSubtitle).toBeInTheDocument();
    expect(staticSubtitle.style.filter).toBe('');
  });

  it('ScrollVelocity renders alternating serif-outline and grotesk-solid items across repeated track copies', () => {
    renderWithProviders(
      <ScrollVelocity
        items={MARQUEE_ITEMS}
        baseVelocity={-24}
        ariaLabel="Editorial ribbon"
      />,
    );

    expect(
      screen.getByRole('region', { name: 'Editorial ribbon' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('scroll-velocity-track')).toBeInTheDocument();

    const serifItems = screen.getAllByText('SIPRA MOHANTY');
    const groteskItems = screen.getAllByText('EDITORIAL');
    expect(serifItems).toHaveLength(4);
    expect(groteskItems).toHaveLength(4);

    expect(serifItems[0].className).toContain('font-display');
    expect(serifItems[0].className).toContain('italic');
    expect(groteskItems[0].className).toContain('font-label');
  });

  it('ScrollVelocity renders a static centered divider strip under prefers-reduced-motion: reduce', () => {
    mockMatchMedia(true);
    renderWithProviders(
      <ScrollVelocity
        items={MARQUEE_ITEMS}
        baseVelocity={24}
        ariaLabel="Static ribbon"
      />,
    );

    expect(screen.getByTestId('scroll-velocity-static')).toBeInTheDocument();
    expect(
      screen.queryByTestId('scroll-velocity-track'),
    ).not.toBeInTheDocument();
    expect(screen.getAllByText('SIPRA MOHANTY')).toHaveLength(1);
    expect(screen.getAllByText('EDITORIAL')).toHaveLength(1);
  });
});
