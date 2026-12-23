type FrameCallback = (now: number) => void;
type PointerMoveCallback = (event: PointerEvent) => void;
type VoidCallback = () => void;

const frameSubscribers = new Set<FrameCallback>();
const oneShotFrames = new Set<FrameCallback>();
let sharedRafId = 0;
let visibilityBound = false;

const flushSharedFrame = (now: number) => {
  sharedRafId = 0;
  if (typeof document !== 'undefined' && document.hidden) {
    return;
  }

  if (oneShotFrames.size > 0) {
    const batch = Array.from(oneShotFrames);
    oneShotFrames.clear();
    for (const cb of batch) {
      cb(now);
    }
  }

  if (frameSubscribers.size > 0) {
    for (const cb of Array.from(frameSubscribers)) {
      if (frameSubscribers.has(cb)) {
        cb(now);
      }
    }
  }

  if ((frameSubscribers.size > 0 || oneShotFrames.size > 0) && !sharedRafId) {
    if (typeof document === 'undefined' || !document.hidden) {
      sharedRafId = window.requestAnimationFrame(flushSharedFrame);
    }
  }
};

const syncTabHiddenClass = () => {
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.classList.toggle('tab-hidden', document.hidden);
  }
};

const ensureRafRunning = () => {
  if (typeof window === 'undefined') return;
  if (!visibilityBound && typeof document !== 'undefined') {
    visibilityBound = true;
    syncTabHiddenClass();
    document.addEventListener(
      'visibilitychange',
      () => {
        syncTabHiddenClass();
        if (document.hidden) {
          if (sharedRafId) {
            window.cancelAnimationFrame(sharedRafId);
            sharedRafId = 0;
          }
        } else if (frameSubscribers.size > 0 || oneShotFrames.size > 0) {
          ensureRafRunning();
        }
      },
      { passive: true },
    );
  }
  if (!sharedRafId && (typeof document === 'undefined' || !document.hidden)) {
    sharedRafId = window.requestAnimationFrame(flushSharedFrame);
  }
};

/**
 * Subscribe a recurring callback to the single shared requestAnimationFrame loop.
 * Automatically starts when the first subscriber joins, pauses when the tab is hidden,
 * and stops when the last subscriber unsubscribes.
 */
export function subscribeFrame(cb: FrameCallback): () => void {
  frameSubscribers.add(cb);
  ensureRafRunning();
  return () => {
    frameSubscribers.delete(cb);
    if (frameSubscribers.size === 0 && oneShotFrames.size === 0 && sharedRafId) {
      window.cancelAnimationFrame(sharedRafId);
      sharedRafId = 0;
    }
  };
}

/**
 * Queue a one-shot callback on the single shared requestAnimationFrame tick.
 * Returns a cancel function.
 */
export function scheduleFrame(cb: FrameCallback): () => void {
  oneShotFrames.add(cb);
  ensureRafRunning();
  return () => {
    oneShotFrames.delete(cb);
    if (frameSubscribers.size === 0 && oneShotFrames.size === 0 && sharedRafId) {
      window.cancelAnimationFrame(sharedRafId);
      sharedRafId = 0;
    }
  };
}

const pointerMoveSubscribers = new Set<PointerMoveCallback>();
let pointerMoveBound = false;

const onGlobalPointerMove = (event: PointerEvent) => {
  for (const cb of pointerMoveSubscribers) {
    cb(event);
  }
};

/**
 * Subscribe to the single shared passive window `pointermove` listener.
 */
export function subscribePointerMove(cb: PointerMoveCallback): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  pointerMoveSubscribers.add(cb);
  if (!pointerMoveBound) {
    pointerMoveBound = true;
    window.addEventListener('pointermove', onGlobalPointerMove, { passive: true });
  }
  return () => {
    pointerMoveSubscribers.delete(cb);
    if (pointerMoveSubscribers.size === 0 && pointerMoveBound) {
      pointerMoveBound = false;
      window.removeEventListener('pointermove', onGlobalPointerMove);
    }
  };
}

const scrollSubscribers = new Set<VoidCallback>();
let scrollBound = false;

const onGlobalScroll = () => {
  for (const cb of scrollSubscribers) {
    cb();
  }
};

/**
 * Subscribe to the single shared passive window `scroll` listener.
 */
export function subscribeScroll(cb: VoidCallback): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  scrollSubscribers.add(cb);
  if (!scrollBound) {
    scrollBound = true;
    window.addEventListener('scroll', onGlobalScroll, { passive: true });
  }
  return () => {
    scrollSubscribers.delete(cb);
    if (scrollSubscribers.size === 0 && scrollBound) {
      scrollBound = false;
      window.removeEventListener('scroll', onGlobalScroll);
    }
  };
}

const resizeSubscribers = new Set<VoidCallback>();
let resizeBound = false;

const onGlobalResize = () => {
  for (const cb of resizeSubscribers) {
    cb();
  }
};

/**
 * Subscribe to the single shared passive window `resize` listener.
 */
export function subscribeResize(cb: VoidCallback): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  resizeSubscribers.add(cb);
  if (!resizeBound) {
    resizeBound = true;
    window.addEventListener('resize', onGlobalResize, { passive: true });
  }
  return () => {
    resizeSubscribers.delete(cb);
    if (resizeSubscribers.size === 0 && resizeBound) {
      resizeBound = false;
      window.removeEventListener('resize', onGlobalResize);
    }
  };
}
