import { cleanup, render, screen } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ABOUT_BIO, AboutSection } from '../components/sections/AboutSection';
import { ModeProvider } from '../context/ModeContext';
import { ThemeProvider } from '../context/ThemeContext';

function renderAboutSection() {
  return render(
    <MotionConfig reducedMotion="user">
      <ModeProvider>
        <ThemeProvider>
          <AboutSection />
        </ThemeProvider>
      </ModeProvider>
    </MotionConfig>,
  );
}

describe('AboutSection (#about)', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders #about heading, full B.Tech CS bio text, pillar badges, and highlights', () => {
    renderAboutSection();

    const section = screen.getByRole('region', { name: 'About Me' });
    expect(section).toHaveAttribute('id', 'about');
    expect(screen.getByRole('heading', { name: 'About Me' })).toBeInTheDocument();
    expect(screen.getByLabelText(ABOUT_BIO)).toBeInTheDocument();
    expect(screen.getByText('B.Tech Computer Science')).toBeInTheDocument();
    expect(screen.getByText('DSA & OOP')).toBeInTheDocument();
    expect(screen.getByLabelText('RESTful APIs & SQL/NoSQL')).toBeInTheDocument();
    expect(screen.getByText('ITER, SOA University')).toBeInTheDocument();
  });

  it('uses balanced md:grid-cols-2 tablet splits and preserves lg:grid-cols-3 on desktop', () => {
    const { container } = renderAboutSection();

    const statsGrid = container.querySelector('.min-\\[420px\\]\\:grid-cols-2');
    expect(statsGrid).not.toBeNull();
    expect(statsGrid?.className).toContain('md:grid-cols-2');
    expect(statsGrid?.className).toContain('lg:grid-cols-3');

    const highlightsGrid = screen
      .getByLabelText('RESTful APIs & SQL/NoSQL')
      .closest('div.grid');
    expect(highlightsGrid).not.toBeNull();
    expect(highlightsGrid?.className).toContain('md:grid-cols-2');
    expect(highlightsGrid?.className).toContain('lg:grid-cols-3');

    const educationGrid = screen.getByText('ITER, SOA University').closest('div.grid');
    expect(educationGrid).not.toBeNull();
    expect(educationGrid?.className).toContain('md:grid-cols-2');
    expect(educationGrid?.className).toContain('lg:grid-cols-3');
  });
});
