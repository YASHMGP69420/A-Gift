import { lazy, Suspense, useState } from 'react';
import { MotionConfig } from 'motion/react';
import {
  ArrowUp,
  Briefcase,
  Images,
  Layers,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { FilmGrainOverlay } from './components/chrome/FilmGrainOverlay';
import { MagneticCursor } from './components/chrome/MagneticCursor';
import { PivenIntroPreloader } from './components/chrome/PivenIntroPreloader';
import { SilkBackground } from './components/chrome/SilkBackground';
import { TopNav } from './components/chrome/TopNav';
import { ClickSpark } from './components/react-bits/ClickSpark';
import { Dock, type DockItem } from './components/react-bits/Dock';
import { ScrollVelocity } from './components/react-bits/ScrollVelocity';
import { AboutSection } from './components/sections/AboutSection';
import { ContactFooter } from './components/sections/ContactFooter';
import { HeroStage } from './components/sections/HeroStage';
import { PracticeShowcase } from './components/sections/PracticeShowcase';
import { ProjectsShowcase } from './components/sections/ProjectsShowcase';
import { ModeProvider, useMode } from './context/ModeContext';
import { MotionProvider, useOptionalMotion } from './context/MotionContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';

const BirthdayExperience = lazy(
  () => import('./components/sections/BirthdayExperience'),
);

function PortfolioShell() {
  const { isBirthdayMode, setPreviewMode } = useMode();
  const { activeLook } = useTheme();
  const motionCtx = useOptionalMotion();
  const lenis = motionCtx?.lenis ?? null;
  const [introActive, setIntroActive] = useState(true);
  const [introColorized, setIntroColorized] = useState(false);

  const jumpTo = (target: string | number) => {
    if (lenis) {
      lenis.scrollTo(target);
      return;
    }
    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'smooth' });
    } else {
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const dockItems: DockItem[] = [
    {
      id: 'top',
      label: 'Top',
      icon: <ArrowUp className="h-4 w-4" aria-hidden="true" />,
      onClick: () => jumpTo(0),
    },
    ...(isBirthdayMode
      ? [
          {
            id: 'lookbook',
            label: 'Lookbook',
            icon: <Images className="h-4 w-4" aria-hidden="true" />,
            onClick: () => jumpTo('#lookbook'),
          },
        ]
      : [
          {
            id: 'about',
            label: 'About',
            icon: <User className="h-4 w-4" aria-hidden="true" />,
            onClick: () => jumpTo('#about'),
          },
        ]),
    {
      id: 'works',
      label: 'Works',
      icon: <Briefcase className="h-4 w-4" aria-hidden="true" />,
      onClick: () => jumpTo('#projects'),
    },
    ...(!isBirthdayMode
      ? [
          {
            id: 'practice',
            label: 'Practice',
            icon: <Layers className="h-4 w-4" aria-hidden="true" />,
            onClick: () => jumpTo('#practice'),
          },
        ]
      : []),
    {
      id: 'connect',
      label: 'Connect',
      icon: <Mail className="h-4 w-4" aria-hidden="true" />,
      onClick: () => jumpTo('#contact'),
    },
    {
      id: 'birthday-mode',
      label: isBirthdayMode ? 'Regular Mode' : '01/07 Mode',
      icon: <Sparkles className="h-4 w-4" aria-hidden="true" />,
      isActive: isBirthdayMode,
      onClick: () => {
        const nextMode = isBirthdayMode ? 'regular' : 'birthday';
        setPreviewMode(nextMode);
        if (nextMode === 'birthday') jumpTo(0);
      },
    },
  ];

  return (
    <ClickSpark sparkColor={activeLook?.palette.accentPrimary ?? '#E11D48'}>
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
      <Dock items={dockItems} />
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
            ariaLabel={
              isBirthdayMode
                ? 'Lookbook and Projects Marquee'
                : 'Practice and Projects Marquee'
            }
            items={
              isBirthdayMode
                ? [
                    { text: 'LOOKBOOK', variant: 'grotesk-solid' },
                    { text: 'PROJECTS', variant: 'serif-outline' },
                    { text: '01/07', variant: 'grotesk-solid' },
                  ]
                : [
                    { text: 'PRACTICE', variant: 'grotesk-solid' },
                    { text: 'PROJECTS', variant: 'serif-outline' },
                    { text: 'STUDIO', variant: 'grotesk-solid' },
                  ]
            }
          />
        </section>
        {isBirthdayMode ? (
          <Suspense fallback={null}>
            <BirthdayExperience />
          </Suspense>
        ) : (
          <AboutSection />
        )}
        <ProjectsShowcase />
        {!isBirthdayMode && <PracticeShowcase />}
        <ContactFooter />
      </main>
    </ClickSpark>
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
