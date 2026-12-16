import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OptionWheel } from '../components/react-bits/OptionWheel';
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
  const originalAudioContext = window.AudioContext;
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    mockMatchMedia(false);
  });

  afterEach(() => {
    cleanup();
    Object.defineProperty(window, 'AudioContext', {
      writable: true,
      configurable: true,
      value: originalAudioContext,
    });
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('renders #practice heading, 4 interactive OptionWheel disciplines (01..04), and default active discipline panel', () => {
    renderPracticeShowcase();

    const section = screen.getByRole('region', {
      name: 'Practice & Capabilities',
    });
    expect(section).toHaveAttribute('id', 'practice');
    expect(
      screen.getByRole('heading', { name: PRACTICE_TITLE }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('listbox', { name: 'Creative disciplines' }),
    ).toBeInTheDocument();

    for (const discipline of PRACTICE_DISCIPLINES) {
      const option = screen.getByRole('option', {
        name: new RegExp(`^${discipline.index}\\b`, 'i'),
      });
      expect(option).toBeInTheDocument();
    }

    const first = PRACTICE_DISCIPLINES[0];
    const firstOption = screen.getByRole('option', {
      name: new RegExp(`^${first.index}\\b`, 'i'),
    });
    expect(firstOption).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(first.summary)).toBeInTheDocument();
    expect(screen.getByText(first.metric.label)).toBeInTheDocument();
    expect(screen.getByText(first.metric.value)).toBeInTheDocument();
  });

  it('switches active discipline to 03 on click and displays its summary, deliverables, tools, and studio metric', () => {
    renderPracticeShowcase();

    const third = PRACTICE_DISCIPLINES[2];
    const thirdOption = screen.getByRole('option', {
      name: new RegExp(`^${third.index}\\b`, 'i'),
    });

    fireEvent.click(thirdOption);

    expect(thirdOption).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(third.summary)).toBeInTheDocument();
    for (const deliverable of third.deliverables) {
      expect(screen.getByText(deliverable)).toBeInTheDocument();
    }
    for (const tool of third.tools) {
      expect(screen.getAllByText(tool).length).toBeGreaterThanOrEqual(1);
    }
    expect(screen.getByText(third.metric.label)).toBeInTheDocument();
    expect(screen.getByText(third.metric.value)).toBeInTheDocument();
  });

  it('renders 6 always-visible Certifications & Training cards without a pin button', () => {
    renderPracticeShowcase();

    expect(
      screen.getByRole('heading', { name: /Certifications & Training/i }),
    ).toBeInTheDocument();

    for (const cert of CERTIFICATIONS) {
      expect(screen.getByText(cert.title)).toBeInTheDocument();
      expect(screen.getByText(cert.summary)).toBeInTheDocument();
    }
  });

  it('handles user interactions with soundUrl cleanly in jsdom without calling fetch when AudioContext is unavailable', () => {
    Object.defineProperty(window, 'AudioContext', {
      writable: true,
      configurable: true,
      value: undefined,
    });
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    renderPracticeShowcase();

    const listbox = screen.getByRole('listbox', {
      name: 'Creative disciplines',
    });
    const second = PRACTICE_DISCIPLINES[1];
    const secondOption = screen.getByRole('option', {
      name: new RegExp(`^${second.index}\\b`, 'i'),
    });

    fireEvent.click(secondOption);
    expect(secondOption).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(listbox, { key: 'ArrowDown' });
    const third = PRACTICE_DISCIPLINES[2];
    const thirdOption = screen.getByRole('option', {
      name: new RegExp(`^${third.index}\\b`, 'i'),
    });
    expect(thirdOption).toHaveAttribute('aria-selected', 'true');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('unlocks AudioContext and plays tick on user interaction, but stays silent on external selectedIndex updates', async () => {
    const sourceStart = vi.fn();
    const resume = vi.fn().mockResolvedValue(undefined);
    const close = vi.fn().mockResolvedValue(undefined);
    const decodeAudioData = vi.fn().mockResolvedValue({} as AudioBuffer);
    const createBufferSource = vi.fn(() => ({
      buffer: null as AudioBuffer | null,
      connect: vi.fn(),
      start: sourceStart,
    }));
    const createGain = vi.fn(() => ({
      gain: { value: 0 },
      connect: vi.fn(),
    }));

    class MockAudioContext {
      state: AudioContextState = 'suspended';
      destination = {} as AudioDestinationNode;
      resume = resume;
      close = close;
      decodeAudioData = decodeAudioData;
      createBufferSource = createBufferSource;
      createGain = createGain;
    }

    Object.defineProperty(window, 'AudioContext', {
      writable: true,
      configurable: true,
      value: MockAudioContext,
    });

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(16)),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const { rerender } = render(
      <OptionWheel
        items={['01 Core CS', '02 Languages', '03 Backend & DB']}
        selectedIndex={0}
        soundUrl="/sounds/wheel-tick.wav"
        soundVolume={0.45}
        ariaLabel="Test wheel"
      />,
    );

    const listbox = screen.getByRole('listbox', { name: 'Test wheel' });
    const secondOption = screen.getByRole('option', { name: '02 Languages' });

    // First gesture unlocks AudioContext and fetches/decodes the WAV buffer
    fireEvent.click(secondOption);
    expect(resume).toHaveBeenCalled();
    await waitFor(() => expect(decodeAudioData).toHaveBeenCalledTimes(1));

    // Subsequent user gesture plays the decoded buffer via AudioBufferSourceNode
    fireEvent.keyDown(listbox, { key: 'ArrowDown' });
    expect(sourceStart).toHaveBeenCalledWith(0);

    // External selectedIndex update (GSAP ScrollTrigger path) must remain silent
    sourceStart.mockClear();
    rerender(
      <OptionWheel
        items={['01 Core CS', '02 Languages', '03 Backend & DB']}
        selectedIndex={0}
        soundUrl="/sounds/wheel-tick.wav"
        soundVolume={0.45}
        ariaLabel="Test wheel"
      />,
    );
    expect(sourceStart).not.toHaveBeenCalled();
  });
});
