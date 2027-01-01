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
  useOptionalMotion: () => ({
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
  mobileDrawer = false,
}: {
  hoverFine: boolean;
  reducedMotion: boolean;
  desktop?: boolean;
  mobileDrawer?: boolean;
}) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (query: string) => {
      let matches = false;
      if (query.includes('hover: hover') && query.includes('pointer: fine')) {
        matches = hoverFine;
      } else if (query.includes('prefers-reduced-motion: reduce')) {
        matches = reducedMotion;
      } else if (query.includes('min-width: 768px')) {
        matches = desktop;
      } else if (query.includes('max-width: 767px')) {
        matches = mobileDrawer;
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
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    stopScrollSpy.mockClear();
    startScrollSpy.mockClear();
    mockMedia({ hoverFine: true, reducedMotion: false, desktop: true });
  });

  afterEach(() => {
    cleanup();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: originalMatchMedia,
    });
    vi.restoreAllMocks();
  });

  it('renders all 4 placeholder projects in Scroll Stage with 4:5 and 16:10 aspect ratios, counter, and snap rail fallback', () => {
    const { container, unmount } = renderShowcase();

    expect(
      screen.getByRole('heading', { name: 'Selected Works' }),
    ).toBeInTheDocument();
    expect(screen.getByText('01 — CASE STUDIES')).toBeInTheDocument();
    expect(screen.getByTestId('projects-counter')).toHaveTextContent(
      '01 / 06',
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

    expect(container.querySelectorAll('.md\\:aspect-\\[4\\/5\\]').length).toBe(3);
    expect(container.querySelectorAll('.md\\:aspect-\\[16\\/10\\]').length).toBe(3);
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

  it('does not render Flowing Index toggle and opens ProjectDrawer from Scroll Stage card', async () => {
    mockMedia({ hoverFine: true, reducedMotion: true, desktop: true });
    renderShowcase();

    expect(
      screen.queryByRole('button', { name: 'Flowing Index' }),
    ).not.toBeInTheDocument();

    const targetProject = PROJECTS[2];
    const cardButton = screen
      .getByText(targetProject.title)
      .closest('button') as HTMLButtonElement;

    fireEvent.click(cardButton);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(targetProject.client)).toBeInTheDocument();
    expect(stopScrollSpy).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(startScrollSpy).toHaveBeenCalledTimes(1);
    expect(cardButton).toHaveFocus();
  });

  it('activates TiltedCard on desktop fine pointer and disables it on touch or reduced motion', () => {
    const { container, unmount } = renderShowcase();
    const activeCards = container.querySelectorAll('[data-tilt-active="true"]');
    expect(activeCards.length).toBe(PROJECTS.length);
    unmount();

    mockMedia({ hoverFine: false, reducedMotion: false, desktop: false });
    const touchRender = renderShowcase();
    expect(
      touchRender.container.querySelectorAll('[data-tilt-active="false"]')
        .length,
    ).toBe(PROJECTS.length);
    touchRender.unmount();

    mockMedia({ hoverFine: true, reducedMotion: true, desktop: true });
    const reducedRender = renderShowcase();
    expect(
      reducedRender.container.querySelectorAll('[data-tilt-active="false"]')
        .length,
    ).toBe(PROJECTS.length);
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
    expect(screen.getByLabelText('Close project details')).toHaveFocus();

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
    fireEvent.click(screen.getByLabelText('Close project details'));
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

    const closeButton = screen.getByLabelText('Close project details');
    expect(closeButton).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab' });
    expect(closeButton).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(closeButton).toHaveFocus();
  });

  it('renders ProjectDrawer as a mobile bottom sheet when (max-width: 767px) matches', () => {
    mockMedia({
      hoverFine: false,
      reducedMotion: false,
      desktop: false,
      mobileDrawer: true,
    });
    renderShowcase();

    const triggerButton = screen
      .getByText(PROJECTS[0].title)
      .closest('button') as HTMLButtonElement;
    fireEvent.click(triggerButton);

    const dialog = screen.getByRole('dialog');
    expect(dialog.className).toContain('max-h-[88dvh]');
    expect(dialog.className).toContain('rounded-t-2xl');

    const closeButton = within(dialog).getByLabelText('Close project details');
    expect(closeButton).toBeInTheDocument();
    expect(closeButton.className).toContain('min-h-[44px]');
  });

  it('renders mobile snap-start w-[82vw] cards and 44px+ filter chips in ProjectsShowcase', () => {
    mockMedia({
      hoverFine: false,
      reducedMotion: false,
      desktop: false,
      mobileDrawer: true,
    });
    const { container } = renderShowcase();

    const articles = container.querySelectorAll('article');
    expect(articles.length).toBe(PROJECTS.length);
    for (const article of articles) {
      expect(article.className).toContain('snap-start');
      expect(article.className).toContain('w-[82vw]');
    }

    const filterGroup = screen.getByRole('group', {
      name: 'Filter projects by category',
    });
    const filterButtons = within(filterGroup).getAllByRole('button');
    expect(filterButtons.length).toBeGreaterThan(0);
    for (const button of filterButtons) {
      expect(button.className).toContain('min-h-[44px]');
    }
  });

  it('enforces 48px+ mobile touch targets with 12px labels on category filter chips and preserves md:/lg: desktop sizes (D-05, D-06)', () => {
    renderShowcase();

    const filterGroup = screen.getByRole('group', {
      name: 'Filter projects by category',
    });
    const filterButtons = within(filterGroup).getAllByRole('button');
    expect(filterButtons.length).toBeGreaterThan(0);
    for (const button of filterButtons) {
      expect(button.className).toContain('min-h-[48px]');
      expect(button.className).toContain('md:min-h-[44px]');
      expect(button.className).toContain('lg:min-h-[34px]');
      expect(button.className).toContain('text-[12px]');
      expect(button.className).toContain('md:text-[10px]');
    }
  });
});
