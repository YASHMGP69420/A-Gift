import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ContactFooter } from '../components/sections/ContactFooter';
import { ModeProvider } from '../context/ModeContext';
import { ThemeProvider } from '../context/ThemeContext';
import { PROFILE } from '../data/profile';

function mockMatchMedia() {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: query.includes('prefers-reduced-motion: reduce'),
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

function renderFooter(initialMode: 'regular' | 'birthday' = 'regular') {
  return render(
    <ModeProvider initialMode={initialMode}>
      <ThemeProvider>
        <ContactFooter />
      </ThemeProvider>
    </ModeProvider>,
  );
}

describe('ContactFooter (SHOW-05 & MODE-02)', () => {
  const originalClipboard = navigator.clipboard;
  const originalExecCommand = document.execCommand;

  beforeEach(() => {
    mockMatchMedia();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      writable: true,
      value: originalClipboard,
    });
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      writable: true,
      value: originalExecCommand,
    });
  });

  it('renders headline, metadata, and 2-column social links with noopener noreferrer', () => {
    renderFooter();

    expect(
      screen.getByRole('heading', { name: "Let's Connect" }),
    ).toBeInTheDocument();
    expect(screen.getByText(PROFILE.role)).toBeInTheDocument();
    expect(screen.getByText(PROFILE.city)).toBeInTheDocument();
    expect(screen.getByText(PROFILE.availability.trim())).toBeInTheDocument();

    const socialLinks = PROFILE.socials.map((social) =>
      screen.getByRole('link', { name: new RegExp(social.label, 'i') }),
    );
    expect(socialLinks).toHaveLength(PROFILE.socials.length);
    for (const link of socialLinks) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('copies bookingEmail via navigator.clipboard and shows auto-dismissing frosted toast', async () => {
    vi.useFakeTimers();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      writable: true,
      value: { writeText: writeTextMock },
    });

    renderFooter();

    const emailBtn = screen.getByRole('button', {
      name: `Copy booking email ${PROFILE.bookingEmail}`,
    });

    await act(async () => {
      fireEvent.click(emailBtn);
    });

    expect(writeTextMock).toHaveBeenCalledWith(PROFILE.bookingEmail);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Email copied to clipboard',
    );

    act(() => {
      vi.advanceTimersByTime(2600);
    });

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('falls back to document.execCommand copy when navigator.clipboard is unavailable', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      writable: true,
      value: undefined,
    });
    const execCommandMock = vi.fn().mockReturnValue(true);
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      writable: true,
      value: execCommandMock,
    });

    renderFooter();

    const emailBtn = screen.getByRole('button', {
      name: `Copy booking email ${PROFILE.bookingEmail}`,
    });

    await act(async () => {
      fireEvent.click(emailBtn);
    });

    expect(execCommandMock).toHaveBeenCalledWith('copy');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Email copied to clipboard',
    );
  });

  it('hides the preview button in regular mode and allows exiting birthday mode via Exit Birthday Preview', () => {
    const replaceStateSpy = vi.spyOn(window.history, 'replaceState');

    const { unmount } = renderFooter('regular');
    expect(screen.queryByRole('button', { name: '01/07 Preview' })).toBeNull();
    unmount();

    renderFooter('birthday');
    const exitBtn = screen.getByRole('button', {
      name: 'Exit Birthday Preview',
    });
    expect(exitBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(exitBtn);

    expect(replaceStateSpy).toHaveBeenCalled();
    expect(window.location.search).toBe('?preview=regular');
    expect(screen.queryByRole('button', { name: 'Exit Birthday Preview' })).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('Regular Mode active');

    replaceStateSpy.mockRestore();
  });

  it('uses md:grid-cols-2 lg:grid-cols-3 info band, 44px+ mobile nav buttons, and Dock-safe toast positioning', async () => {
    renderFooter('regular');

    const navEl = screen.getByRole('navigation', { name: 'Footer section links' });
    const infoBand = navEl.closest('div.grid');
    expect(infoBand).not.toBeNull();
    expect(infoBand?.className).toContain('md:grid-cols-2');
    expect(infoBand?.className).toContain('lg:grid-cols-3');

    const navButtons = navEl.querySelectorAll('button');
    expect(navButtons.length).toBeGreaterThan(0);
    for (const btn of navButtons) {
      expect(btn.className).toContain('min-h-[44px]');
      expect(btn.className).toContain('lg:min-h-0');
    }

    const emailBtn = screen.getByRole('button', {
      name: `Copy booking email ${PROFILE.bookingEmail}`,
    });
    await act(async () => {
      fireEvent.click(emailBtn);
    });

    const toast = screen.getByRole('status');
    expect(toast.className).toContain('bottom-[calc(env(safe-area-inset-bottom)+5.5rem)]');
    expect(toast.className).toContain('lg:bottom-6');
  });
});
