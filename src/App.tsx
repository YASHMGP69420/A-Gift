import { MotionConfig } from 'motion/react';
import { HeroStage } from './components/sections/HeroStage';
import { ModeProvider } from './context/ModeContext';
import { ThemeProvider } from './context/ThemeContext';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ModeProvider>
        <ThemeProvider>
          <main>
            <HeroStage />
          </main>
        </ThemeProvider>
      </ModeProvider>
    </MotionConfig>
  );
}
