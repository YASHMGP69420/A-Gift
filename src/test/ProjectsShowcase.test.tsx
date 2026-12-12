import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProjectsShowcase } from '../components/sections/ProjectsShowcase';
import { ModeProvider } from '../context/ModeContext';
import { ThemeProvider } from '../context/ThemeContext';
import { PROJECTS } from '../data/projects';

const stopScrollSpy = vi.fn();
const startScrollSpy = vi.fn();

vi.mock('../context/MotionContext', () => ({
  useMotion: () => ({
    lenis: null,
    isSmoothScrollEnabled: false,
    stopScroll: stopScrollSpy,
    startScroll: startScrollSpy,
  }),
}));

function mockMedia({
  hoverFine,
  reducedMotion,
}: {
  hoverFine: boolean;
  reducedMotion: boolean;
}) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => {
      let matches = false;
      if (query.includes('hover: hover') && query.includes('pointer: fine')) {
        matches = hoverFine;
      } else if (query.includes('prefers-reduced-motion: reduce')) {
        matches = reducedMotion;
      }

      return {
        matches,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      };
    },
  });
}

function renderShowcase() {
  return render(
    <MotionConfig reducedMotion="user">
      <ModeProvider>
        <ThemeProvider>
          <ProjectsShowcase />
        </ThemeProvider>
      </ModeProvider>
    </MotionConfig>,
  );
}

describe('ProjectsShowcase & ProjectDrawer (SHOW-02, SHOW-03)', () => {
  beforeEach(() => {
    stopScrollSpy.mockClear();
    startScrollSpy.mockClear();
    mockMedia({ hoverFine: true, reducedMotion: false });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders all 4 placeholder projects with 4:5 and 16:10 aspect ratios in an asymmetric 2-col grid', () => {
    const { container } = renderShowcase();

    expect(
      screen.getByRole('heading', { name: 'Selected Works' }),
    ).toBeInTheDocument();
    expect(screen.getByText('01 — CASE STUDIES')).toBeInTheDocument();

    for (const project of PROJECTS) {
      expect(screen.getByText(project.title)).toBeInTheDocument();
      expect(screen.getByAltText(project.coverAlt)).toBeInTheDocument();
    }

    expect(container.querySelectorAll('.aspect-\\[4\\/5\\]').length).toBe(2);
    expect(container.querySelectorAll('.aspect-\\[16\\/10\\]').length).toBe(2);
    expect(container.querySelectorAll('.md\\:mt-16').length).toBe(2);
  });

  it('activates TiltedCard on desktop fine pointer and disables it on touch or reduced motion', () => {
    const { container, unmount } = renderShowcase();
    const activeCards = container.querySelectorAll('[data-tilt-active="true"]');
    expect(activeCards.length).toBe(4);
    unmount();

    mockMedia({ hoverFine: false, reducedMotion: false });
    const touchRender = renderShowcase();
    expect(
      touchRender.container.querySelectorAll('[data-tilt-active="false"]').length,
    ).toBe(4);
    touchRender.unmount();

    mockMedia({ hoverFine: true, reducedMotion: true });
    const reducedRender = renderShowcase();
    expect(
      reducedRender.container.querySelectorAll('[data-tilt-active="false"]').length,
    ).toBe(4);
  });

  it('opens ProjectDrawer on card click, locks Lenis scroll, and displays full case study details', () => {
    renderShowcase();

    const firstProject = PROJECTS[0];
    const triggerButton = screen
      .getByText(firstProject.title)
      .closest('button') as HTMLButtonElement;

    fireEvent.click(triggerButton);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(stopScrollSpy).toHaveBeenCalledTimes(1);

    expect(within(dialog).getByText(firstProject.client)).toBeInTheDocument();
    expect(within(dialog).getByText(firstProject.role)).toBeInTheDocument();
    expect(within(dialog).getByText(firstProject.year)).toBeInTheDocument();
    for (const highlight of firstProject.highlights) {
      expect(within(dialog).getByText(highlight)).toBeInTheDocument();
    }
    expect(dialog.querySelector('[data-lenis-prevent]')).toBeInTheDocument();
  });

  it('closes on Escape, backdrop click, or close button, calls startScroll(), and restores focus to trigger', async () => {
    mockMedia({ hoverFine: true, reducedMotion: true });
    renderShowcase();

    const secondProject = PROJECTS[1];
    const triggerButton = screen
      .getByText(secondProject.title)
      .closest('button') as HTMLButtonElement;

    // 1. Close via Escape
    fireEvent.click(triggerButton);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByLabelText('Close case study')).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(startScrollSpy).toHaveBeenCalledTimes(1);
    expect(triggerButton).toHaveFocus();

    // 2. Close via backdrop click
    fireEvent.click(triggerButton);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('project-drawer-backdrop'));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(startScrollSpy).toHaveBeenCalledTimes(2);
    expect(triggerButton).toHaveFocus();

    // 3. Close via close button
    fireEvent.click(triggerButton);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Close case study'));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(startScrollSpy).toHaveBeenCalledTimes(3);
    expect(triggerButton).toHaveFocus();
  });

  it('traps Tab and Shift+Tab focus inside ProjectDrawer', () => {
    mockMedia({ hoverFine: true, reducedMotion: true });
    renderShowcase();

    const triggerButton = screen
      .getByText(PROJECTS[0].title)
      .closest('button') as HTMLButtonElement;
    fireEvent.click(triggerButton);

    const closeButton = screen.getByLabelText('Close case study');
    expect(closeButton).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab' });
    expect(closeButton).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(closeButton).toHaveFocus();
  });
});
