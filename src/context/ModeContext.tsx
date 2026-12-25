import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  clearStoredPreviewMode,
  detectEditorialMode,
  getUrlPreviewMode,
  msUntilNextLocalMidnight,
  readStoredPreviewMode,
  writeStoredPreviewMode,
  type EditorialMode,
} from '../services/dateMode';
import { runModeVeil } from '../services/modeVeil';

export interface ModeContextValue {
  mode: EditorialMode;
  isBirthdayMode: boolean;
  setMode: (mode: EditorialMode) => void;
  setPreviewMode: (nextMode: EditorialMode) => void;
}

const ModeContext = createContext<ModeContextValue | null>(null);

export interface ModeProviderProps {
  children: ReactNode;
  initialMode?: EditorialMode;
}

export function ModeProvider({ children, initialMode }: ModeProviderProps) {
  const [mode, setMode] = useState<EditorialMode>(
    () =>
      initialMode ??
      detectEditorialMode(
        new Date(),
        typeof window !== 'undefined' ? window.location.search : '',
        readStoredPreviewMode(),
      ),
  );

  const modeRef = useRef(mode);
  modeRef.current = mode;

  const setPreviewMode = useCallback((nextMode: EditorialMode) => {
    if (nextMode !== 'birthday' && nextMode !== 'regular') {
      return;
    }

    const commit = () => startTransition(() => setMode(nextMode));
    if (nextMode === modeRef.current) {
      commit();
    } else {
      runModeVeil(nextMode, commit);
    }
    writeStoredPreviewMode(nextMode);

    if (
      typeof window !== 'undefined' &&
      typeof window.history?.replaceState === 'function'
    ) {
      const url = new URL(window.location.href);
      url.searchParams.set('preview', nextMode);
      window.history.replaceState(null, '', url.toString());
    }
  }, []);

  // Sync with browser Back/Forward (?preview= changes)
  useEffect(() => {
    if (initialMode || typeof window === 'undefined') {
      return;
    }

    const onPopState = () => {
      const urlPreview = getUrlPreviewMode(window.location.search);
      if (urlPreview) {
        writeStoredPreviewMode(urlPreview);
        setMode(urlPreview);
      } else {
        clearStoredPreviewMode();
        setMode(detectEditorialMode(new Date(), window.location.search));
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [initialMode]);

  // Live midnight rollover + wake-from-sleep check (when no explicit preview override is active)
  useEffect(() => {
    if (initialMode || typeof window === 'undefined') {
      return;
    }

    let timerId = 0;

    const evaluateDateRollover = () => {
      const hasExplicitPreview =
        getUrlPreviewMode(window.location.search) !== null ||
        readStoredPreviewMode() !== null;
      if (!hasExplicitPreview) {
        const next = detectEditorialMode(new Date(), window.location.search);
        // Midnight on 7 January gets the same curtain as a manual switch
        if (next !== modeRef.current) runModeVeil(next, () => setMode(next));
      }
    };

    const scheduleNextMidnight = () => {
      timerId = window.setTimeout(() => {
        evaluateDateRollover();
        scheduleNextMidnight();
      }, msUntilNextLocalMidnight());
    };

    const onVisibilityChange = () => {
      if (!document.hidden) {
        window.clearTimeout(timerId);
        evaluateDateRollover();
        scheduleNextMidnight();
      }
    };

    scheduleNextMidnight();
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.clearTimeout(timerId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [initialMode]);

  const value = useMemo<ModeContextValue>(
    () => ({
      mode,
      isBirthdayMode: mode === 'birthday',
      setMode,
      setPreviewMode,
    }),
    [mode, setPreviewMode],
  );

  return <ModeContext.Provider value={value}>{children}</ModeContext.Provider>;
}

export function useMode(): ModeContextValue {
  const ctx = useContext(ModeContext);
  if (!ctx) {
    throw new Error('useMode must be used within a ModeProvider');
  }
  return ctx;
}
