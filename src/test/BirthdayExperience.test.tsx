import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { confettiMock, shapeFromPathMock, resetMock } = vi.hoisted(() => {
  const shapeFromPath = vi.fn((opts: { path: string }) => ({ path: opts.path }));
  const reset = vi.fn();
  const confetti = Object.assign(
    vi.fn(() => Promise.resolve()),
    {
      shapeFromPath,
      reset,
    },
  );
  return {
    confettiMock: confetti,
    shapeFromPathMock: shapeFromPath,
    resetMock: reset,
  };
});

vi.mock('canvas-confetti', () => ({
  default: confettiMock,
}));

import { ScrollTrigger } from 'gsap/ScrollTrigger';

import App from '../App';
import BirthdayExperience from '../components/sections/BirthdayExperience';
import { CandleSurprise } from '../components/sections/CandleSurprise';
import { ModeProvider } from '../context/ModeContext';
import { MotionProvider } from '../context/MotionContext';
import { ThemeProvider } from '../context/ThemeContext';
import { BIRTHDAY_DATA } from '../data/birthday';
import { HERO_LOOKS } from '../data/looks';
import { PROFILE } from '../data/profile';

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

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <ModeProvider initialMode="birthday">
      <ThemeProvider>
        <MotionProvider>{ui}</MotionProvider>
      </ThemeProvider>
    </ModeProvider>,
  );
}

describe('Phase 4: BirthdayExperience & CandleSurprise (BDAY-01..04, MODE-03)', () => {
  const refreshSpy = vi.spyOn(ScrollTrigger, 'refresh');

  beforeEach(() => {
    mockMatchMedia(false);
    window.history.replaceState(null, '', '/');
    window.sessionStorage.setItem('sip_piven_intro_seen', '1');
    confettiMock.mockClear();
    shapeFromPathMock.mockClear();
    resetMock.mockClear();
    refreshSpy.mockClear();
  });

  afterEach(() => {
    window.sessionStorage.removeItem('sip_piven_intro_seen');
    cleanup();
    vi.useRealTimers();
  });

  it('BDAY-01 & MODE-03: keeps BirthdayExperience unmounted in Regular Mode and lazy-loads with ScrollTrigger.refresh on 01/07 toggle', async () => {
    render(<App />);

    // Regular Mode assertions
    expect(screen.queryByTestId('birthday-experience')).toBeNull();
    expect(screen.queryByTestId('lookbook-spiral-stage')).toBeNull();
    expect(
      screen.getByRole('region', { name: 'Practice & Capabilities' }),
    ).toBeInTheDocument();
    expect(confettiMock).not.toHaveBeenCalled();
    expect(
      screen.getByRole('heading', { name: PROFILE.name }),
    ).toBeInTheDocument();
    expect(
      screen.getByText((content) => content.includes(PROFILE.subtitle.trim())),
    ).toBeInTheDocument();

    // Toggle into 01/07 Birthday Mode via ContactFooter preview button
    const toggleBtn = screen.getByRole('button', { name: /01\/07 Preview/i });
    fireEvent.click(toggleBtn);

    const birthdaySection = await screen.findByTestId(
      'birthday-experience',
      {},
      { timeout: 3000 },
    );
    expect(birthdaySection).toBeInTheDocument();
    const projectsSection = screen.getByRole('region', {
      name: 'Selected Works',
    });
    const aboutSection = screen.getByRole('region', { name: 'About Me' });
    const practiceSection = screen.getByRole('region', {
      name: 'Practice & Capabilities',
    });
    expect(aboutSection).toBeInTheDocument();
    expect(practiceSection).toBeInTheDocument();
    expect(
      projectsSection.compareDocumentPosition(aboutSection) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      aboutSection.compareDocumentPosition(practiceSection) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Lookbook' }),
    ).toBeInTheDocument();

    expect(screen.getByText(BIRTHDAY_DATA.heroSubtitle)).toBeInTheDocument();
    expect(screen.getAllByText(BIRTHDAY_DATA.editionBadge).length).toBeGreaterThanOrEqual(1);

    // Wait for rAF ScrollTrigger.refresh() and 16ms entry confetti timer
    await waitFor(() => {
      expect(refreshSpy).toHaveBeenCalled();
      expect(shapeFromPathMock).toHaveBeenCalled();
    });
    expect(confettiMock).toHaveBeenCalledWith(
      expect.objectContaining({
        disableForReducedMotion: true,
        colors: expect.arrayContaining(['#F3E5AB', '#FAF8F5']),
      }),
    );
    const firstCallArg = (
      confettiMock.mock.calls[0] as unknown[] | undefined
    )?.[0] as { colors?: string[] } | undefined;
    const firstCallColors = firstCallArg?.colors ?? [];
    expect(
      HERO_LOOKS.some(
        (look) =>
          firstCallColors.includes(look.palette.accentPrimary) &&
          firstCallColors.includes(look.palette.accentSecondary),
      ),
    ).toBe(true);

    refreshSpy.mockClear();

    // Toggle back to Regular Mode
    const exitBtn = screen.getByRole('button', {
      name: /Exit Birthday Preview/i,
    });
    fireEvent.click(exitBtn);

    expect(screen.queryByTestId('birthday-experience')).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Lookbook' })).toBeNull();
    expect(
      screen.getByRole('region', { name: 'Practice & Capabilities' }),
    ).toBeInTheDocument();
    expect(resetMock).toHaveBeenCalled();

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 40));
    });
    expect(refreshSpy).toHaveBeenCalled();
  });

  it('BDAY-02: skips confetti entirely when prefers-reduced-motion is reduce', () => {
    mockMatchMedia(true);
    renderWithProviders(<BirthdayExperience />);

    expect(screen.getByTestId('birthday-experience')).toBeInTheDocument();
    expect(confettiMock).not.toHaveBeenCalled();
  });

  it('BDAY-03: renders BirthdayTribute twilight sky lanterns and reveals each keepsake wish on click', async () => {
    renderWithProviders(<BirthdayExperience />);

    expect(
      screen.getByRole('heading', { name: BIRTHDAY_DATA.tributeTitle }),
    ).toBeInTheDocument();

    expect(screen.getByText(BIRTHDAY_DATA.essayParagraphs[0])).toBeInTheDocument();

    for (const note of BIRTHDAY_DATA.memoryNotes) {
      const lanternBtn = screen.getByRole('button', {
        name: new RegExp(`^${note.author} — ${note.role}`, 'i'),
      });
      fireEvent.click(lanternBtn);
      expect(await screen.findByText(note.note)).toBeInTheDocument();
      expect(screen.getByText(note.role)).toBeInTheDocument();
    }
  });

  it('BDAY-04: renders sculpted S candle with data-cursor="BLOW", extinguishes on pointer hold, reveals wish, and resets on Relight', () => {
    vi.useFakeTimers();
    renderWithProviders(<CandleSurprise />);

    const stage = screen.getByTestId('candle-stage');
    expect(stage).toHaveAttribute('data-cursor', 'BLOW');

    expect(screen.getByTestId('s-candle')).toHaveAttribute('data-lit', 'true');
    expect(screen.getByText(/S Candle Lit/i)).toBeInTheDocument();

    // Hold pointer for ~1100ms
    fireEvent.pointerDown(stage, { pointerId: 1, clientX: 100 });
    act(() => {
      vi.advanceTimersByTime(1100);
    });
    fireEvent.pointerUp(stage, { pointerId: 1, clientX: 100 });

    expect(screen.getByTestId('s-candle')).toHaveAttribute('data-lit', 'false');
    expect(screen.getByTestId('s-candle-smoke')).toBeInTheDocument();
    expect(screen.getByText(/Candle Blown Out!/i)).toBeInTheDocument();

    expect(confettiMock).toHaveBeenCalledTimes(3);
    expect(screen.getByTestId('wish-reveal')).toBeInTheDocument();
    expect(screen.getByText(BIRTHDAY_DATA.wishMessage)).toBeInTheDocument();

    const relightBtn = screen.getByRole('button', {
      name: new RegExp(BIRTHDAY_DATA.relightLabel, 'i'),
    });
    expect(relightBtn).toHaveClass('min-h-[48px]', 'md:min-h-[44px]');

    // Click Relight to reset
    fireEvent.click(relightBtn);

    expect(screen.queryByTestId('wish-reveal')).toBeNull();
    expect(screen.getByTestId('s-candle')).toHaveAttribute('data-lit', 'true');
  });

  it('BDAY-04: extinguishes S candle on horizontal swipe across stage', () => {
    renderWithProviders(<CandleSurprise />);

    const stage = screen.getByTestId('candle-stage');
    fireEvent.pointerDown(stage, { pointerId: 2, clientX: 20 });
    fireEvent.pointerMove(stage, { pointerId: 2, clientX: 160 });
    fireEvent.pointerUp(stage, { pointerId: 2, clientX: 160 });

    expect(screen.getByTestId('s-candle')).toHaveAttribute('data-lit', 'false');
    expect(screen.getByText(BIRTHDAY_DATA.wishMessage)).toBeInTheDocument();
    expect(confettiMock).toHaveBeenCalledTimes(3);
  });

  it('BDAY-04: extinguishes S candle via keyboard Enter/Space on accessible blow button', () => {
    vi.useFakeTimers();
    renderWithProviders(<CandleSurprise />);

    const blowBtn = screen.getByRole('button', {
      name: /Hold or Press to Blow Out Candle/i,
    });
    expect(blowBtn).toHaveClass('min-h-[48px]', 'md:min-h-[44px]');

    fireEvent.keyDown(blowBtn, { key: 'Enter' });
    act(() => {
      vi.advanceTimersByTime(600);
    });

    expect(screen.getByTestId('s-candle')).toHaveAttribute('data-lit', 'false');
    expect(screen.getByText(BIRTHDAY_DATA.wishMessage)).toBeInTheDocument();
  });

  it('BDAY-05: renders birthday cake and reveals Happy Birthday, Sipra !! popup + 4 blessing cards after blowout (no wish jar)', () => {
    renderWithProviders(<CandleSurprise />);

    expect(
      screen.getByRole('img', { name: /Three-tier birthday cake/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Keepsake Wish Jar/i)).toBeNull();
    expect(screen.queryByTestId('birthday-popup')).toBeNull();

    const stage = screen.getByTestId('candle-stage');
    fireEvent.pointerDown(stage, { pointerId: 3, clientX: 20 });
    fireEvent.pointerMove(stage, { pointerId: 3, clientX: 160 });
    fireEvent.pointerUp(stage, { pointerId: 3, clientX: 160 });

    expect(screen.getByTestId('birthday-popup')).toHaveTextContent(
      'Happy Birthday, Sipra !!',
    );
    for (const blessing of BIRTHDAY_DATA.candleBlessings) {
      expect(screen.getByText(blessing.message)).toBeInTheDocument();
    }
    expect(confettiMock).toHaveBeenCalledTimes(3);
  });

  it('D-09: CandleSurprise section includes overflow-x-clip and 44px+ touch targets', () => {
    renderWithProviders(<CandleSurprise />);

    const section = document.getElementById('candle-surprise');
    expect(section).not.toBeNull();
    expect(section).toHaveClass('overflow-x-clip');

    const topEcho = screen.getByTestId('candle-top-echo');
    expect(topEcho).toHaveAttribute('aria-hidden', 'true');
    expect(topEcho).toHaveClass('pointer-events-none', 'top-0');
    expect(topEcho.style.background).toContain('radial-gradient');
    expect(topEcho.style.background).toContain('transparent');

    const micBtn = screen.getByRole('button', { name: /Blow via Mic/i });
    const blowBtn = screen.getByRole('button', {
      name: /Hold or Press to Blow Out Candle/i,
    });
    expect(micBtn).toHaveClass('min-h-[48px]', 'min-w-[48px]', 'md:min-h-[44px]');
    expect(blowBtn).toHaveClass('min-h-[48px]', 'min-w-[48px]', 'md:min-h-[44px]');
  });
});
