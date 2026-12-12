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
  desktop = true,
}: {
  hoverFine: boolean;
  reducedMotion: boolean;
  desktop?: boolean;
}) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => {
      let matches = false;
      if (query.includes('hover: hover') && query.includes('pointer: fine')) {
        matches = hoverFine;
      } else if (query.includes('prefers-reduced-motion: reduce')) {
        matches = reducedMotion;
      } else if (query.includes('min-width: 768px')) {
        matches = desktop;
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

describe('ProjectsShowcase & ProjectDrawer (SHOW-02, SHOW-03, MOTN-05)', () => {
  beforeEach(() => {
    stopScrollSpy.mockClear();
    startScrollSpy.mockClear();
    mockMedia({ hoverFine: true, reducedMotion: false, desktop: true });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders all 4 placeholder projects in Scroll Stage with 4:5 and 16:10 aspect ratios, counter, and snap rail fallback', () => {
    const { container, unmount } = renderShowcase();

    expect(
      screen.getByRole('heading', { name: 'Selected Works' }),
    ).toBeInTheDocument();
    expect(screen.getByText('01 — CASE STUDIES')).toBeInTheDocument();
    expect(screen.getByTestId('projects-counter')).toHaveTextContent(
      '01 / 04',
    );
    expect(
      screen.getByTestId('projects-progress-hairline'),
    ).toBeInTheDocument();

    const desktopStage = screen.getByTestId('projects-scroll-stage');
    expect(desktopStage).toBeInTheDocument();
    expect(desktopStage.className).toContain('min-h-[100dvh]');

    for (const project of PROJECTS) {
      expect(screen.getByText(project.title)).toBeInTheDocument();
      expect(screen.getByAltText(project.coverAlt)).toBeInTheDocument();
    }

    expect(container.querySelectorAll('.aspect-\\[4\\/5\\]').length).toBe(2);
    expect(container.querySelectorAll('.aspect-\\[16\\/10\\]').length).toBe(2);
    unmount();

    mockMedia({ hoverFine: false, reducedMotion: false, desktop: false });
    renderShowcase();
    const mobileStage = screen.getByTestId('projects-scroll-stage');
    expect(mobileStage.className).toContain('overflow-x-auto');
    expect(mobileStage.className).toContain('snap-x');
    expect(mobileStage.className).toContain('snap-mandatory');
  });

  it('renders snap rail when prefers-reduced-motion is enabled on desktop', () => {
    mockMedia({ hoverFine: true, reducedMotion: true, desktop: true });
    renderShowcase();

    const reducedStage = screen.getByTestId('projects-scroll-stage');
    expect(reducedStage.className).toContain('overflow-x-auto');
    expect(reducedStage.className).toContain('snap-x');
    expect(reducedStage.className).toContain('snap-mandatory');
  });

  it('switches to Flowing Index via 500px pill toggle, reveals marquee on hover/focus, and opens ProjectDrawer', async () => {
    mockMedia({ hoverFine: true, reducedMotion: true, desktop: true });
    renderShowcase();

    const indexToggle = screen.getByRole('button', { name: 'Flowing Index' });
    fireEvent.click(indexToggle);

    const flowingMenu = screen.getByTestId('flowing-menu');
    expect(flowingMenu).toBeInTheDocument();
    expect(
      screen.queryByTestId('projects-scroll-stage'),
    ).not.toBeInTheDocument();

    const targetProject = PROJECTS[2];
    const rowButton = within(flowingMenu)
      .getByText(targetProject.title)
      .closest('button') as HTMLButtonElement;

    expect(
      screen.queryByTestId(`flowing-menu-marquee-${targetProject.id}`),
    ).not.toBeInTheDocument();

    fireEvent.mouseEnter(rowButton);
    expect(
      screen.getByTestId(`flowing-menu-marquee-${targetProject.id}`),
    ).toBeInTheDocument();

    fireEvent.mouseLeave(rowButton);
    expect(
      screen.queryByTestId(`flowing-menu-marquee-${targetProject.id}`),
    ).not.toBeInTheDocument();

    fireEvent.focus(rowButton);
    expect(
      screen.getByTestId(`flowing-menu-marquee-${targetProject.id}`),
    ).toBeInTheDocument();

    fireEvent.click(rowButton);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(targetProject.client)).toBeInTheDocument();
    expect(stopScrollSpy).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(startScrollSpy).toHaveBeenCalledTimes(1);
    expect(rowButton).toHaveFocus();
  });

  it('activates TiltedCard on desktop fine pointer and disables it on touch or reduced motion', () => {
    const { container, unmount } = renderShowcase();
    const activeCards = container.querySelectorAll('[data-tilt-active="true"]');
    expect(activeCards.length).toBe(4);
    unmount();

    mockMedia({ hoverFine: false, reducedMotion: false, desktop: false });
    const touchRender = renderShowcase();
    expect(
      touchRender.container.querySelectorAll('[data-tilt-active="false"]')
        .length,
    ).toBe(4);
    touchRender.unmount();

    mockMedia({ hoverFine: true, reducedMotion: true, desktop: true });
    const reducedRender = renderShowcase();
    expect(
      reducedRender.container.querySelectorAll('[data-tilt-active="false"]')
        .length,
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
    mockMedia({ hoverFine: true, reducedMotion: true, desktop: true });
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
    mockMedia({ hoverFine: true, reducedMotion: true, desktop: true });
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
