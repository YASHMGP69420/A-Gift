import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BirthdayTribute } from '../components/sections/BirthdayTribute';
import { ThemeProvider } from '../context/ThemeContext';
import { BIRTHDAY_DATA } from '../data/birthday';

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

function renderTribute(reducedMotion = false) {
  mockMatchMedia(reducedMotion);
  return render(
    <ThemeProvider>
      <BirthdayTribute />
    </ThemeProvider>,
  );
}

describe('BirthdayTribute (Interactive Twilight Sky Lanterns)', () => {
  beforeEach(() => {
    mockMatchMedia(false);
  });

  afterEach(() => {
    cleanup();
  });

  it('renders #birthday-tribute header, dedication line, and zero placeholder studio text', () => {
    renderTribute();

    const section = document.getElementById('birthday-tribute');
    expect(section).not.toBeNull();
    expect(section).toHaveAttribute('aria-label', 'Birthday Tribute');
    expect(
      screen.getByRole('heading', { name: BIRTHDAY_DATA.tributeTitle }),
    ).toBeInTheDocument();
    expect(screen.getByText(BIRTHDAY_DATA.essayParagraphs[0])).toBeInTheDocument();

    for (const placeholder of [
      'Aarav Sen',
      'Meera Kapoor',
      'Rohan Verma',
      'Studio Notes',
    ]) {
      expect(screen.queryByText(new RegExp(placeholder, 'i'))).toBeNull();
    }
  });

  it('renders 4 hero lantern buttons with aria-pressed="false" and opens/closes each ivory wish card with portrait charm', async () => {
    renderTribute();

    for (const note of BIRTHDAY_DATA.memoryNotes) {
      const btn = screen.getByRole('button', {
        name: new RegExp(`^${note.author} — ${note.role}`, 'i'),
      });
      expect(btn).toHaveAttribute('aria-pressed', 'false');
    }

    for (const note of BIRTHDAY_DATA.memoryNotes) {
      const btn = screen.getByRole('button', {
        name: new RegExp(`^${note.author} — ${note.role}`, 'i'),
      });
      fireEvent.click(btn);

      expect(btn).toHaveAttribute('aria-pressed', 'true');
      expect(await screen.findByText(note.note)).toBeInTheDocument();
      expect(screen.getByText(note.role)).toBeInTheDocument();

      const img = screen.getByRole('img', {
        name: note.portraitAlt ?? note.author,
      });
      expect(img).toHaveAttribute('src', note.portraitUrl);

      const closeBtn = screen.getByRole('button', { name: /Close wish card/i });
      fireEvent.click(closeBtn);

      await waitFor(() => {
        expect(screen.queryByText(note.note)).toBeNull();
      });
      expect(btn).toHaveAttribute('aria-pressed', 'false');
    }
  });

  it('increments the polite wish counter and caps active released lanterns at 12', () => {
    renderTribute();

    const releaseBtn = screen.getByRole('button', {
      name: /Release a Lantern/i,
    });

    fireEvent.click(releaseBtn);
    expect(screen.getByText('1 wish released')).toBeInTheDocument();
    expect(screen.getAllByTestId('released-lantern')).toHaveLength(1);

    fireEvent.click(releaseBtn);
    expect(screen.getByText('2 wishes released')).toBeInTheDocument();
    expect(screen.getAllByTestId('released-lantern')).toHaveLength(2);

    for (let i = 0; i < 13; i += 1) {
      fireEvent.click(releaseBtn);
    }

    expect(screen.getByText('15 wishes released')).toBeInTheDocument();
    expect(screen.getAllByTestId('released-lantern')).toHaveLength(12);
  });

  it('applies twilight-reduced-motion class while keeping lantern selection and counter functional', async () => {
    renderTribute(true);

    const section = document.getElementById('birthday-tribute');
    expect(section).toHaveClass('twilight-reduced-motion');

    const firstNote = BIRTHDAY_DATA.memoryNotes[0];
    const btn = screen.getByRole('button', {
      name: new RegExp(`^${firstNote.author} — ${firstNote.role}`, 'i'),
    });
    fireEvent.click(btn);

    expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(await screen.findByText(firstNote.note)).toBeInTheDocument();

    const releaseBtn = screen.getByRole('button', {
      name: /Release a Lantern/i,
    });
    fireEvent.click(releaseBtn);
    expect(screen.getByText('1 wish released')).toBeInTheDocument();
  });

  it('removes the hard bottom border and feathers the twilight backdrop smoothly', () => {
    renderTribute();

    const section = document.getElementById('birthday-tribute');
    expect(section).not.toBeNull();
    expect(section).not.toHaveClass('border-b');
    expect(section).not.toHaveClass('border-[#F3E5AB]/20');

    const backdrop = screen.getByTestId('tribute-backdrop');
    expect(backdrop).toHaveAttribute('aria-hidden', 'true');
    expect(backdrop).toHaveClass('pointer-events-none');
    expect(backdrop.style.maskImage).toContain('transparent');
    expect(backdrop.style.maskImage).toContain('260px');
  });
});
