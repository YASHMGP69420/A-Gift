import { MotionConfig } from 'motion/react';
import { HeroStage } from './components/sections/HeroStage';
import { ModeProvider } from './context/ModeContext';
import { MotionProvider } from './context/MotionContext';
import { ThemeProvider } from './context/ThemeContext';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ModeProvider>
        <ThemeProvider>
          <MotionProvider>
            <main className="relative z-10">
              <HeroStage />
            </main>
          </MotionProvider>
        </ThemeProvider>
      </ModeProvider>
    </MotionConfig>
  );
}
