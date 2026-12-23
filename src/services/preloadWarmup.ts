import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BIRTHDAY_DATA } from '../data/birthday';
import { GALLERY_ITEMS } from '../data/gallery';
import { HERO_LOOKS } from '../data/looks';
import { PROJECTS } from '../data/projects';

export interface WarmupHandle {
  getProgress: () => number;
  done: Promise<void>;
}

const decodedUrlCache = new Set<string>();
let activeWarmup: WarmupHandle | null = null;

function collectShowcaseImageUrls(): string[] {
  const isMobileViewport =
    typeof window !== 'undefined' && window.innerWidth < 768;

  const urls: string[] = [];
  const seen = new Set<string>();

  const push = (url: string | undefined) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    urls.push(url);
  };

  for (const look of HERO_LOOKS) {
    if (isMobileViewport) {
      push(look.mobileImageUrl ?? look.imageUrl);
    } else {
      push(look.imageUrl);
    }
  }

  for (const item of GALLERY_ITEMS) {
    push(item.imageUrl);
  }

  for (const project of PROJECTS) {
    push(project.coverImage);
  }

  for (const note of BIRTHDAY_DATA.memoryNotes) {
    push(note.portraitUrl);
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

/**
 * Warms heavy showcase assets (BirthdayExperience chunk, Hero/Lookbook/Project
 * bitmaps via img.decode(), and document.fonts.ready) during the preloader
 * window so first scroll and mode switches avoid main-thread decode hitches.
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

  const urls = collectShowcaseImageUrls();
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

  if (options?.preloadBirthday) {
    track(options.preloadBirthday());
  }

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    track(document.fonts.ready);
  }

  for (const url of urls) {
    track(preloadAndDecodeImage(url));
  }

  const total = tasks.length;
  const maxWaitMs = options?.maxWaitMs ?? 4500;
  let timedOut = false;

  const timeoutPromise = new Promise<void>((resolve) => {
    window.setTimeout(() => {
      timedOut = true;
      resolve();
    }, maxWaitMs);
  });

  const allTasks = Promise.all(tasks).then(() => {
    try {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    } catch {
      // ignore if ScrollTrigger is not initialized in test environments
    }
  });

  const done = Promise.race([allTasks, timeoutPromise]);

  activeWarmup = {
    getProgress: () => {
      if (timedOut || total === 0) return 1;
      return Math.min(1, completed / total);
    },
    done,
  };

  return activeWarmup;
}

/**
 * Forces a fresh warmup pass specifically for Birthday Mode (chunk + lantern
 * portrait charms + lookbook gallery + fonts). Already-decoded URLs resolve
 * immediately from decodedUrlCache so repeat switches stay fast.
 */
export function warmBirthdayAssets(options?: {
  preloadBirthday?: () => Promise<unknown>;
  maxWaitMs?: number;
}): WarmupHandle {
  if (typeof window === 'undefined') {
    return {
      getProgress: () => 1,
      done: Promise.resolve(),
    };
  }

  const urls: string[] = [];
  const seen = new Set<string>();
  const push = (url: string | undefined) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    urls.push(url);
  };
  for (const note of BIRTHDAY_DATA.memoryNotes) {
    push(note.portraitUrl);
  }
  for (const item of GALLERY_ITEMS) {
    push(item.imageUrl);
  }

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

  if (options?.preloadBirthday) {
    track(options.preloadBirthday());
  }
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    track(document.fonts.ready);
  }
  for (const url of urls) {
    track(preloadAndDecodeImage(url));
  }

  const total = tasks.length;
  const maxWaitMs = options?.maxWaitMs ?? 3500;
  let timedOut = false;

  const timeoutPromise = new Promise<void>((resolve) => {
    window.setTimeout(() => {
      timedOut = true;
      resolve();
    }, maxWaitMs);
  });

  const done = Promise.race([
    Promise.all(tasks).then(() => undefined),
    timeoutPromise,
  ]);

  return {
    getProgress: () => {
      if (timedOut || total === 0) return 1;
      return Math.min(1, completed / total);
    },
    done,
  };
}
