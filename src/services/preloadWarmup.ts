import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GALLERY_ITEMS } from '../data/gallery';
import { HERO_LOOKS } from '../data/looks';
import { PROJECTS } from '../data/projects';

export interface WarmupHandle {
  getProgress: () => number;
  done: Promise<void>;
}

const decodedUrlCache = new Set<string>();
let activeWarmup: WarmupHandle | null = null;

function collectHeroImageUrls(): string[] {
  const isMobileViewport =
    typeof window !== 'undefined' && window.innerWidth < 768;

  const urls: string[] = [];
  const seen = new Set<string>();

  for (const look of HERO_LOOKS) {
    const url = isMobileViewport ? (look.mobileImageUrl ?? look.imageUrl) : look.imageUrl;
    if (url && !seen.has(url)) {
      seen.add(url);
      urls.push(url);
    }
  }

  return urls;
}

function collectBackgroundImageUrls(): string[] {
  const urls: string[] = [];
  const seen = new Set<string>();

  const push = (url: string | undefined) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    urls.push(url);
  };

  for (const item of GALLERY_ITEMS) {
    push(item.imageUrl);
  }

  for (const project of PROJECTS) {
    push(project.coverImage);
  }

  return urls;
}

function preloadAndDecodeImage(url: string): Promise<void> {
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve();
  }
  if (decodedUrlCache.has(url)) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';

    const finish = () => {
      decodedUrlCache.add(url);
      resolve();
    };

    const handleLoad = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish, finish);
      } else {
        finish();
      }
    };

    img.addEventListener('load', handleLoad, { once: true });
    img.addEventListener('error', finish, { once: true });
    img.src = url;

    if (img.complete) {
      handleLoad();
    }
  });
}

function warmBackgroundInIdle(urls: readonly string[]): void {
  if (typeof window === 'undefined' || urls.length === 0) return;

  const run = () => {
    let idx = 0;
    const batch = () => {
      const slice = urls.slice(idx, idx + 4);
      idx += 4;
      if (slice.length === 0) return;
      void Promise.all(slice.map(preloadAndDecodeImage)).then(() => {
        if (idx < urls.length) {
          window.setTimeout(batch, 120);
        }
      });
    };
    batch();
  };

  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof w.requestIdleCallback === 'function') {
    w.requestIdleCallback(run, { timeout: 1500 });
  } else {
    window.setTimeout(run, 600);
  }
}

/**
 * Gates the preloader strictly on critical above-the-fold assets:
 *   1. Web fonts (`document.fonts.ready`)
 *   2. Active viewport Hero look portraits (`img.decode()`)
 *   3. Optional `BirthdayExperience` lazy chunk
 *
 * Heavier below-the-fold images (Lookbook plates, project covers) are warmed
 * quietly in small batches after critical assets settle so they never starve
 * initial render bandwidth.
 */
export function warmShowcaseAssets(options?: {
  preloadBirthday?: () => Promise<unknown>;
  maxWaitMs?: number;
}): WarmupHandle {
  if (activeWarmup) {
    return activeWarmup;
  }

  if (typeof window === 'undefined') {
    return {
      getProgress: () => 1,
      done: Promise.resolve(),
    };
  }

  const criticalUrls = collectHeroImageUrls();
  const backgroundUrls = collectBackgroundImageUrls();
  const tasks: Array<Promise<unknown>> = [];
  let completed = 0;

  const track = (promise: Promise<unknown>) => {
    tasks.push(
      promise
        .catch(() => undefined)
        .finally(() => {
          completed += 1;
        }),
    );
  };

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    track(document.fonts.ready);
  }

  for (const url of criticalUrls) {
    track(preloadAndDecodeImage(url));
  }

  if (options?.preloadBirthday) {
    track(options.preloadBirthday());
  }

  const total = tasks.length;
  const maxWaitMs = options?.maxWaitMs ?? 8000;
  let timedOut = false;

  const timeoutPromise = new Promise<void>((resolve) => {
    window.setTimeout(() => {
      timedOut = true;
      resolve();
    }, maxWaitMs);
  });

  const allCritical = Promise.all(tasks).then(() => {
    try {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    } catch {
      // ignore if ScrollTrigger is not initialized in test environments
    }
    warmBackgroundInIdle(backgroundUrls);
  });

  const done = Promise.race([allCritical, timeoutPromise]);

  activeWarmup = {
    getProgress: () => {
      if (timedOut || total === 0) return 1;
      return Math.min(1, completed / total);
    },
    done,
  };

  return activeWarmup;
}
