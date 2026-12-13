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
});
