import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GlassSurface } from '../components/react-bits/GlassSurface';

function mockMatchMedia(matchesMap: { mobile?: boolean; coarse?: boolean }) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (query: string) => {
      const mobile = Boolean(matchesMap.mobile);
      const coarse = Boolean(matchesMap.coarse);
      let matches = false;
      if (query.includes('(max-width: 767px)') && query.includes('(pointer: coarse)')) {
        matches = mobile || coarse;
      } else if (query.includes('(max-width: 767px)')) {
        matches = mobile;
      } else if (query.includes('(pointer: coarse)')) {
        matches = coarse;
      }
      return {
        matches,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(() => false),
      };
    },
  });
}

describe('GlassSurface mobile/coarse fast-path', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders frosted fallback without SVG filter or feDisplacementMap on < 768px', () => {
    mockMatchMedia({ mobile: true, coarse: false });

    const { container } = render(
      <GlassSurface>
        <span>Mobile Glass</span>
      </GlassSurface>,
    );

    expect(screen.getByText('Mobile Glass')).toBeInTheDocument();
    const surface = container.querySelector('.glass-surface') as HTMLElement;
    expect(surface).toHaveClass('glass-surface--fallback');
    expect(surface).not.toHaveClass('glass-surface--svg');
    expect(container.querySelector('svg.glass-surface__filter')).toBeNull();
    expect(container.querySelector('feDisplacementMap')).toBeNull();
  });

  it('renders frosted fallback without SVG filter on pointer: coarse', () => {
    mockMatchMedia({ mobile: false, coarse: true });

    const { container } = render(
      <GlassSurface>
        <span>Coarse Glass</span>
      </GlassSurface>,
    );

    expect(screen.getByText('Coarse Glass')).toBeInTheDocument();
    const surface = container.querySelector('.glass-surface') as HTMLElement;
    expect(surface).toHaveClass('glass-surface--fallback');
    expect(container.querySelector('svg.glass-surface__filter')).toBeNull();
    expect(container.querySelector('feDisplacementMap')).toBeNull();
  });

  it('renders SVG displacement filter on desktop fine pointer when backdrop-filter url() is supported', () => {
    mockMatchMedia({ mobile: false, coarse: false });
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
    );

    // Ensure jsdom's backdropFilter probe in readEngine() reports support
    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tagName: string, options?: ElementCreationOptions) => {
      const el = origCreateElement(tagName, options);
      if (tagName.toLowerCase() === 'div') {
        let backdropVal = '';
        Object.defineProperty(el.style, 'backdropFilter', {
          configurable: true,
          get: () => backdropVal,
          set: (v: string) => {
            backdropVal = v;
          },
        });
      }
      return el;
    });

    const { container } = render(
      <GlassSurface>
        <span>Desktop Glass</span>
      </GlassSurface>,
    );

    expect(screen.getByText('Desktop Glass')).toBeInTheDocument();
    const surface = container.querySelector('.glass-surface') as HTMLElement;
    expect(surface).toHaveClass('glass-surface--svg');
    expect(container.querySelector('svg.glass-surface__filter')).toBeInTheDocument();
    expect(container.querySelector('feDisplacementMap')).toBeInTheDocument();
  });
});
