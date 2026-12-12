import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { detectEditorialMode, type EditorialMode } from '../services/dateMode';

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
    () => initialMode ?? detectEditorialMode(),
  );

  const setPreviewMode = useCallback((nextMode: EditorialMode) => {
    if (nextMode !== 'birthday' && nextMode !== 'regular') {
      return;
    }

    setMode(nextMode);

    if (typeof window !== 'undefined' && typeof window.history?.replaceState === 'function') {
      const url = new URL(window.location.href);
      url.searchParams.set('preview', nextMode);
      window.history.replaceState(null, '', url.toString());
    }
  }, []);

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
