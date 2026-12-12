import { lazy, Suspense, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { FilmGrainOverlay } from './components/chrome/FilmGrainOverlay';
import { MagneticCursor } from './components/chrome/MagneticCursor';
import { PivenIntroPreloader } from './components/chrome/PivenIntroPreloader';
import { SilkBackground } from './components/chrome/SilkBackground';
import { TopNav } from './components/chrome/TopNav';
import { ScrollVelocity } from './components/react-bits/ScrollVelocity';
import { ContactFooter } from './components/sections/ContactFooter';
import { HeroStage } from './components/sections/HeroStage';
import { LookbookGallery } from './components/sections/LookbookGallery';
import { ProjectsShowcase } from './components/sections/ProjectsShowcase';
import { ModeProvider, useMode } from './context/ModeContext';
import { MotionProvider } from './context/MotionContext';
import { ThemeProvider } from './context/ThemeContext';

const BirthdayExperience = lazy(
  () => import('./components/sections/BirthdayExperience'),
);

function PortfolioShell() {
  const { isBirthdayMode } = useMode();
  const [introActive, setIntroActive] = useState(true);
  const [introColorized, setIntroColorized] = useState(false);

  return (
    <>
      <PivenIntroPreloader
        onDeveloping={() => setIntroColorized(true)}
        onComplete={() => {
          setIntroColorized(true);
          setIntroActive(false);
        }}
      />
      <SilkBackground />
      <FilmGrainOverlay />
      <TopNav introActive={introActive} />
      <MagneticCursor />
      <main className="relative z-10 overflow-x-clip">
        <HeroStage introActive={introActive} introColorized={introColorized} />
        <section
          aria-label="Editorial Marquee"
          className="border-y border-[#4d4d4d] bg-black/50 backdrop-blur-[4px] py-4 md:py-5 space-y-3 overflow-hidden"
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
        {isBirthdayMode && (
          <Suspense fallback={null}>
            <BirthdayExperience />
          </Suspense>
        )}
        <ProjectsShowcase />
        <LookbookGallery />
        <ContactFooter />
      </main>
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ModeProvider>
        <ThemeProvider>
          <MotionProvider>
            <PortfolioShell />
          </MotionProvider>
        </ThemeProvider>
      </ModeProvider>
    </MotionConfig>
  );
}
