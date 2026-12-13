import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PracticeShowcase } from '../components/sections/PracticeShowcase';
import { ModeProvider } from '../context/ModeContext';
import { ThemeProvider } from '../context/ThemeContext';
import {
  CERTIFICATIONS,
  PRACTICE_DISCIPLINES,
  PRACTICE_TITLE,
} from '../data/practice';

function mockMatchMedia(reducedMotion = false) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches: reducedMotion && query.includes('prefers-reduced-motion: reduce'),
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

function renderPracticeShowcase() {
  return render(
    <MotionConfig reducedMotion="user">
      <ModeProvider>
        <ThemeProvider>
          <PracticeShowcase />
        </ThemeProvider>
      </ModeProvider>
    </MotionConfig>,
  );
}

describe('PracticeShowcase (#practice)', () => {
  beforeEach(() => {
    mockMatchMedia(false);
  });

  afterEach(() => {
    cleanup();
  });

  it('renders #practice heading, 4 interactive disciplines (01..04) with >=44px touch targets, and default active discipline panel', () => {
    renderPracticeShowcase();

    const section = screen.getByRole('region', {
      name: 'Practice & Capabilities',
    });
    expect(section).toHaveAttribute('id', 'practice');
    expect(
      screen.getByRole('heading', { name: PRACTICE_TITLE }),
    ).toBeInTheDocument();

    for (const discipline of PRACTICE_DISCIPLINES) {
      const button = screen.getByRole('button', {
        name: new RegExp(`${discipline.index}.*${discipline.title}`, 'i'),
      });
      expect(button).toBeInTheDocument();
      expect(button.className).toContain('min-h-[44px]');
    }

    const first = PRACTICE_DISCIPLINES[0];
    const firstButton = screen.getByRole('button', {
      name: new RegExp(`${first.index}.*${first.title}`, 'i'),
    });
    expect(firstButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(first.summary)).toBeInTheDocument();
    expect(screen.getByText(first.metric.label)).toBeInTheDocument();
    expect(screen.getByText(first.metric.value)).toBeInTheDocument();
  });

  it('switches active discipline to 03 on click and displays its summary, deliverables, tools, and studio metric', () => {
    renderPracticeShowcase();

    const third = PRACTICE_DISCIPLINES[2];
    const thirdButton = screen.getByRole('button', {
      name: new RegExp(`${third.index}.*${third.title}`, 'i'),
    });

    fireEvent.click(thirdButton);

    expect(thirdButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(third.summary)).toBeInTheDocument();
    for (const deliverable of third.deliverables) {
      expect(screen.getByText(deliverable)).toBeInTheDocument();
    }
    for (const tool of third.tools) {
      expect(screen.getAllByText(tool).length).toBeGreaterThanOrEqual(1);
    }
    expect(screen.getAllByText(third.metric.label).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(third.metric.value).length).toBeGreaterThanOrEqual(1);
  });

  it('renders Certifications & Training in 3D Arc Deck by default and switches to Grid view', () => {
    renderPracticeShowcase();

    expect(
      screen.getByRole('heading', { name: /Certifications & Training/i }),
    ).toBeInTheDocument();

    expect(screen.getByTestId('cert-arc-deck')).toBeInTheDocument();
    expect(screen.getByText('01 / 06')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Next certification' }),
    );
    expect(screen.getByText('02 / 06')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Grid' }));
    expect(screen.queryByTestId('cert-arc-deck')).not.toBeInTheDocument();

    for (const cert of CERTIFICATIONS) {
      expect(screen.getByText(cert.title)).toBeInTheDocument();
      expect(screen.getByText(cert.summary)).toBeInTheDocument();
    }
  });
});
