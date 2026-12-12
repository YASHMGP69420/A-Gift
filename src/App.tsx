import { MotionConfig } from 'motion/react';
import { MagneticCursor } from './components/chrome/MagneticCursor';
import { SilkBackground } from './components/chrome/SilkBackground';
import { ScrollVelocity } from './components/react-bits/ScrollVelocity';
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
            <SilkBackground />
            <MagneticCursor />
            <main className="relative z-10">
              <HeroStage />
              <section
                aria-label="Editorial Marquee"
                className="border-y border-[rgba(250,248,245,0.12)] bg-surface/60 backdrop-blur-xs py-6 md:py-8 space-y-4 overflow-hidden"
              >
                <ScrollVelocity
                  baseVelocity={-24}
                  ariaLabel="Sipra Mohanty Editorial Marquee"
                  items={[
                    { text: 'SIPRA MOHANTY', variant: 'serif-outline' },
                    { text: 'EDITORIAL', variant: 'grotesk-solid' },
                  ]}
                />
                <ScrollVelocity
                  baseVelocity={24}
                  ariaLabel="Lookbook and Projects Marquee"
                  items={[
                    { text: 'LOOKBOOK', variant: 'grotesk-solid' },
                    { text: 'PROJECTS', variant: 'serif-outline' },
                    { text: '01/07', variant: 'grotesk-solid' },
                  ]}
                />
              </section>
              <section
                id="lookbook"
                aria-label="Lookbook Anchor"
                className="min-h-[40vh] px-4 md:px-6 py-16 flex items-center justify-center"
              />
            </main>
          </MotionProvider>
        </ThemeProvider>
      </ModeProvider>
    </MotionConfig>
  );
}
