import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TopNav } from '../components/chrome/TopNav';
import { ModeProvider } from '../context/ModeContext';

function mockViewport({
  width,
  reducedMotion = false,
}: {
  width: number;
  reducedMotion?: boolean;
}) {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  });

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches:
        (query.includes('max-width: 767px') && width < 768) ||
        (reducedMotion && query.includes('prefers-reduced-motion: reduce')),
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

function renderTopNav({
  onPolaroidRain = vi.fn(),
  polaroidActive = false,
}: {
  onPolaroidRain?: () => void;
  polaroidActive?: boolean;
} = {}) {
  return render(
    <MotionConfig reducedMotion="user">
      <ModeProvider>
        <TopNav onPolaroidRain={onPolaroidRain} polaroidActive={polaroidActive} />
      </ModeProvider>
    </MotionConfig>,
  );
}

describe('TopNav', () => {
  const initialInnerWidth = window.innerWidth;

  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  afterEach(() => {
    cleanup();
    window.history.pushState({}, '', '/');
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: initialInnerWidth,
    });
  });

  it('renders 56px docked MobileTopNav in Regular Mode (< 768px) with 48px Menu dropdown and no GooeyNav', async () => {
    mockViewport({ width: 390 });
    const { container } = renderTopNav();

    const header = screen.getByRole('banner', { name: 'Primary navigation' });
    expect(header.className).toContain('h-14');

    const brandLink = screen.getByRole('link', { name: 'SM' });
    expect(brandLink.className).toContain('min-h-[48px]');

    const menuButton = screen.getByRole('button', { name: 'Toggle navigation menu' });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(menuButton).toHaveAttribute('aria-controls', 'mobile-nav-menu');
    expect(menuButton.className).toContain('min-h-[48px]');
    expect(menuButton.className).toContain('min-w-[48px]');

    expect(screen.queryByText('01/07 EDITION')).not.toBeInTheDocument();
    expect(container.querySelector('.gooey-nav__list')).toBeNull();
    expect(document.getElementById('mobile-nav-menu')).toBeNull();

    // Open Menu
    fireEvent.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');

    const menu = document.getElementById('mobile-nav-menu');
    expect(menu).not.toBeNull();

    const worksLink = screen.getByRole('link', { name: 'Works' });
    const practiceLink = screen.getByRole('link', { name: 'Practice' });
    const connectLink = screen.getByRole('link', { name: 'Connect' });

    for (const link of [worksLink, practiceLink, connectLink]) {
      expect(link.className).toContain('min-h-[48px]');
      expect(link.className).toContain('text-[13px]');
    }

    // Clicking a link closes the menu
    fireEvent.click(worksLink);
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => {
      expect(document.getElementById('mobile-nav-menu')).toBeNull();
    });

    // Re-open and press Escape to close
    fireEvent.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => {
      expect(document.getElementById('mobile-nav-menu')).toBeNull();
    });
  });

  it('renders 01/07 EDITION toggle (min-h-[48px]) and Lookbook row in MobileTopNav Birthday Mode (< 768px)', () => {
    mockViewport({ width: 390 });
    window.history.pushState({}, '', '/?preview=birthday');
    const onPolaroidRain = vi.fn();
    renderTopNav({ onPolaroidRain });

    const editionBtn = screen.getByRole('button', { name: 'Trigger Polaroid Rain' });
    expect(editionBtn).toHaveTextContent('01/07 EDITION');
    expect(editionBtn.className).toContain('min-h-[48px]');

    fireEvent.click(editionBtn);
    expect(onPolaroidRain).toHaveBeenCalledTimes(1);

    const menuButton = screen.getByRole('button', { name: 'Toggle navigation menu' });
    fireEvent.click(menuButton);

    expect(screen.getByRole('link', { name: 'Lookbook' })).toHaveAttribute('href', '#lookbook');
    expect(screen.queryByRole('link', { name: 'Practice' })).not.toBeInTheDocument();
  });

  it('renders DesktopTopNav with GooeyNav and no mobile Menu button at >= 768px', () => {
    mockViewport({ width: 1024 });
    const { container } = renderTopNav();

    expect(screen.queryByRole('button', { name: 'Toggle navigation menu' })).not.toBeInTheDocument();
    expect(container.querySelector('.gooey-nav__list')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Works' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Practice' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Connect' })).toBeInTheDocument();
  });
});
