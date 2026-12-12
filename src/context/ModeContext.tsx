import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { detectEditorialMode, type EditorialMode } from '../services/dateMode';

export interface ModeContextValue {
  mode: EditorialMode;
  isBirthdayMode: boolean;
  setMode: (mode: EditorialMode) => void;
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

  const value = useMemo<ModeContextValue>(
    () => ({
      mode,
      isBirthdayMode: mode === 'birthday',
      setMode,
    }),
    [mode],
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
