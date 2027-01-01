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

    // Enter 01/07 Birthday Mode by typing the secret phrase "sipra"
    expect(screen.queryByRole('button', { name: /01\/07 Preview/i })).toBeNull();
    for (const ch of 'SiPrA') {
      fireEvent.keyDown(window, { key: ch });
    }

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

  it('BDAY-04: keeps Blow via Mic prominent and removes the hold-to-blow button and hint pills', () => {
    renderWithProviders(<CandleSurprise />);

    expect(screen.getByRole('button', { name: /Blow via Mic/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Hold or press to blow/i })).toBeNull();
    expect(screen.queryByText(/^Swipe$/i)).toBeNull();
    expect(screen.queryByText(/^Hold$/i)).toBeNull();
  });

  it('BDAY-05: renders birthday cake and reveals Happy Birthday, Sipra !! popup + keepsake letter after blowout (no wish jar or blessing cards)', () => {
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
    expect(screen.getByText(BIRTHDAY_DATA.wishMessage)).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: /Four Birthday Blessings/i })).toBeNull();
    expect(confettiMock).toHaveBeenCalledTimes(3);
  });

  it('WISH-PHOTO-01: keeps breath-revealed memory backdrop hidden while lit, blooms sip34/sip19/sip29/sip31/sip30/sip6/sip33 on blowout, resets on Relight, and pauses under reduced motion', () => {
    const { unmount } = renderWithProviders(<CandleSurprise />);

    const backdrop = screen.getByTestId('wish-memory-backdrop');
    expect(backdrop).toHaveAttribute('data-revealed', 'false');
    expect(backdrop).toHaveAttribute('data-paused', 'true');

    const imgSrcs = Array.from(backdrop.querySelectorAll('img')).map((img) =>
      img.getAttribute('src'),
    );
    for (const file of [
      'sip34.webp',
      'sip19.webp',
      'sip29.webp',
      'sip31.webp',
      'sip30.webp',
      'sip6.webp',
      'sip33.webp',
    ]) {
      expect(imgSrcs).toContain(`/images/originals/${file}`);
    }
    expect(imgSrcs).not.toContain('/images/originals/sip20.webp');

    const stage = screen.getByTestId('candle-stage');
    fireEvent.pointerDown(stage, { pointerId: 4, clientX: 20 });
    fireEvent.pointerMove(stage, { pointerId: 4, clientX: 160 });
    fireEvent.pointerUp(stage, { pointerId: 4, clientX: 160 });

    expect(backdrop).toHaveAttribute('data-revealed', 'true');
    expect(backdrop).toHaveAttribute('data-paused', 'false');

    fireEvent.click(
      screen.getByRole('button', {
        name: new RegExp(BIRTHDAY_DATA.relightLabel, 'i'),
      }),
    );
    expect(backdrop).toHaveAttribute('data-revealed', 'false');
    expect(backdrop).toHaveAttribute('data-paused', 'true');
    unmount();

    mockMatchMedia(true);
    renderWithProviders(<CandleSurprise />);
    const reducedBackdrop = screen.getByTestId('wish-memory-backdrop');
    const reducedStage = screen.getByTestId('candle-stage');
    fireEvent.pointerDown(reducedStage, { pointerId: 5, clientX: 20 });
    fireEvent.pointerMove(reducedStage, { pointerId: 5, clientX: 160 });
    fireEvent.pointerUp(reducedStage, { pointerId: 5, clientX: 160 });

    expect(reducedBackdrop).toHaveAttribute('data-revealed', 'true');
    expect(reducedBackdrop).toHaveAttribute('data-paused', 'true');
  });

  it('D-09: CandleSurprise section includes overflow-x-clip and 44px+ touch targets', () => {
    renderWithProviders(<CandleSurprise />);

    const section = document.getElementById('candle-surprise');
    expect(section).not.toBeNull();
    expect(section).toHaveClass('overflow-x-clip');
    expect(screen.queryByTestId('candle-top-echo')).toBeNull();

    const micBtn = screen.getByRole('button', { name: /Blow via Mic/i });
    expect(micBtn).toHaveClass('min-h-[48px]', 'min-w-[48px]', 'md:min-h-[44px]');
  });
});
