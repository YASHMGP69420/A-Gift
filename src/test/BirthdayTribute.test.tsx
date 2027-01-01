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
      expect(btn).toHaveAttribute('aria-pressed', 'false');

      await waitFor(() => {
        expect(screen.queryByText(note.note)).toBeNull();
        expect(screen.queryByTestId('spotlight-lantern')).toBeNull();
      });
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

  it('removes the hard bottom border and delegates backdrop to the unified twilight wrapper', () => {
    renderTribute();

    const section = document.getElementById('birthday-tribute');
    expect(section).not.toBeNull();
    expect(section).not.toHaveClass('border-b');
    expect(section).not.toHaveClass('border-[#F3E5AB]/20');
    expect(screen.queryByTestId('tribute-backdrop')).toBeNull();
  });

  it('spotlights the selected lantern with unique SVG gradient IDs, keeps other 3 mounted, switches focus, and toggles closed', async () => {
    renderTribute();

    const section = document.getElementById('birthday-tribute');
    expect(section).not.toBeNull();

    const [firstNote, secondNote, ...otherNotes] = BIRTHDAY_DATA.memoryNotes;
    const firstBtn = screen.getByRole('button', {
      name: new RegExp(`^${firstNote.author} — ${firstNote.role}`, 'i'),
    });
    const secondBtn = screen.getByRole('button', {
      name: new RegExp(`^${secondNote.author} — ${secondNote.role}`, 'i'),
    });
    const remainingBtns = otherNotes.map((note) =>
      screen.getByRole('button', {
        name: new RegExp(`^${note.author} — ${note.role}`, 'i'),
      }),
    );

    // Open first lantern
    fireEvent.click(firstBtn);
    expect(firstBtn).toHaveAttribute('aria-pressed', 'true');
    expect(await screen.findByText(firstNote.note)).toBeInTheDocument();

    const spotlight = screen.getByTestId('spotlight-lantern');
    expect(spotlight).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: `${firstNote.author} birthday wish` }),
    ).toBeInTheDocument();
    expect(
      spotlight.querySelector(`#spotlight-lantern-${firstNote.id}-body`),
    ).not.toBeNull();
    expect(firstBtn).toContainElement(
      screen.getByTestId(`lantern-anchor-${firstNote.id}`),
    );

    // Verify zero duplicate element IDs anywhere inside #birthday-tribute
    const ids = Array.from(section!.querySelectorAll('[id]')).map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);

    // Verify the 3 unfocused lantern buttons remain mounted with aria-pressed="false"
    expect(secondBtn).toBeInTheDocument();
    expect(secondBtn).toHaveAttribute('aria-pressed', 'false');
    for (const btn of remainingBtns) {
      expect(btn).toBeInTheDocument();
      expect(btn).toHaveAttribute('aria-pressed', 'false');
    }

    // Switch focus directly to the second lantern while the first is open
    fireEvent.click(secondBtn);
    expect(await screen.findByText(secondNote.note)).toBeInTheDocument();
    expect(firstBtn).toHaveAttribute('aria-pressed', 'false');
    expect(secondBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByTestId(`lantern-anchor-${firstNote.id}`)).toBeNull();
    expect(secondBtn).toContainElement(
      screen.getByTestId(`lantern-anchor-${secondNote.id}`),
    );
    expect(
      screen
        .getByTestId('spotlight-lantern')
        .querySelector(`#spotlight-lantern-${secondNote.id}-body`),
    ).not.toBeNull();

    // Click the active second button again to toggle closed
    fireEvent.click(secondBtn);
    expect(secondBtn).toHaveAttribute('aria-pressed', 'false');
    await waitFor(() => {
      expect(screen.queryByText(secondNote.note)).toBeNull();
      expect(screen.queryByTestId('spotlight-lantern')).toBeNull();
    });
    expect(screen.queryByTestId(`lantern-anchor-${secondNote.id}`)).toBeNull();

    for (const btn of [firstBtn, secondBtn, ...remainingBtns]) {
      expect(btn).toBeInTheDocument();
      expect(btn).toHaveAttribute('aria-pressed', 'false');
    }
  });

  it('shows desktop/mobile lantern cue and supports Prev/Next buttons plus ArrowLeft, ArrowRight, and Escape keys', async () => {
    renderTribute(true);

    expect(
      screen.getByText(/Click a lantern to open its birthday note/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Tap a lantern to open its birthday note/i),
    ).toBeInTheDocument();

    const notes = BIRTHDAY_DATA.memoryNotes;
    const firstBtn = screen.getByRole('button', {
      name: new RegExp(`^${notes[0].author} — ${notes[0].role}`, 'i'),
    });

    fireEvent.click(firstBtn);
    expect(await screen.findByText(notes[0].note)).toBeInTheDocument();
    expect(screen.getByText('01 / 04')).toBeInTheDocument();

    // Next button -> note 02
    fireEvent.click(screen.getByRole('button', { name: /Next wish note/i }));
    expect(await screen.findByText(notes[1].note)).toBeInTheDocument();
    expect(screen.getByText('02 / 04')).toBeInTheDocument();

    // Prev button -> back to note 01, then wrap to note 04
    fireEvent.click(screen.getByRole('button', { name: /Previous wish note/i }));
    expect(await screen.findByText(notes[0].note)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Previous wish note/i }));
    expect(await screen.findByText(notes[3].note)).toBeInTheDocument();
    expect(screen.getByText('04 / 04')).toBeInTheDocument();

    // Keyboard ArrowRight wraps 04 -> 01
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(await screen.findByText(notes[0].note)).toBeInTheDocument();

    // Keyboard ArrowLeft wraps 01 -> 04
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(await screen.findByText(notes[3].note)).toBeInTheDocument();

    // Keyboard Escape closes the spotlight card
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByTestId('spotlight-lantern')).toBeNull();
      expect(screen.queryByText(notes[3].note)).toBeNull();
    });
  });
});
