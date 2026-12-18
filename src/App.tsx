import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, MotionConfig, animate, motion, useReducedMotion } from 'motion/react';
import {
  Briefcase,
  Images,
  Layers,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { BirthdayAudioPill } from './components/chrome/BirthdayAudioPill';
import { FilmGrainOverlay } from './components/chrome/FilmGrainOverlay';
import { FloatingScrollTop } from './components/chrome/FloatingScrollTop';
import { MagneticCursor } from './components/chrome/MagneticCursor';
import { GooeyPreloader } from './components/chrome/GooeyPreloader';
import { ScrollProgressHairline } from './components/chrome/ScrollProgressHairline';
import { ShapeGridBackground } from './components/chrome/ShapeGridBackground';
import { SilkBackground } from './components/chrome/SilkBackground';
import { TopNav } from './components/chrome/TopNav';
import { BirthdayParticles } from './components/react-bits/BirthdayParticles';
import { ClickSpark } from './components/react-bits/ClickSpark';
import { Dock, type DockItem } from './components/react-bits/Dock';
import { PolaroidRain } from './components/react-bits/PolaroidRain';
import { ScrollVelocity } from './components/react-bits/ScrollVelocity';
import { AboutSection } from './components/sections/AboutSection';
import { ContactFooter } from './components/sections/ContactFooter';
import { HeroStage } from './components/sections/HeroStage';
import { PracticeShowcase } from './components/sections/PracticeShowcase';
import { ProjectsShowcase } from './components/sections/ProjectsShowcase';
import { ModeProvider, useMode } from './context/ModeContext';
import { MotionProvider, useOptionalMotion } from './context/MotionContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import {
  playConfettiPopSound,
  startBirthdayPads,
  stopBirthdayPads,
} from './services/birthdayAudio';
import { fireEditorialConfetti } from './services/editorialConfetti';
import { warmShowcaseAssets } from './services/preloadWarmup';

const loadBirthdayExperience = () =>
  import('./components/sections/BirthdayExperience');
const BirthdayExperience = lazy(loadBirthdayExperience);

function PortfolioShell() {
  const { isBirthdayMode, setPreviewMode } = useMode();
  const { activeLook } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const motionCtx = useOptionalMotion();
  const lenis = motionCtx?.lenis ?? null;
  const [introActive, setIntroActive] = useState(true);
  const [introColorized, setIntroColorized] = useState(false);
  const [transitionPulse, setTransitionPulse] = useState(0);
  const [isModeTransitioning, setIsModeTransitioning] = useState(false);
  const [polaroidState, setPolaroidState] = useState<{
    burstId: number;
    count: number;
    simultaneous: boolean;
  }>({ burstId: 0, count: 14, simultaneous: false });
  const prevBirthdayRef = useRef(isBirthdayMode);
  const mainRef = useRef<HTMLElement | null>(null);
  const warmupRef = useRef<ReturnType<typeof warmShowcaseAssets> | null>(null);
  if (!warmupRef.current && typeof window !== 'undefined') {
    warmupRef.current = warmShowcaseAssets({
      preloadBirthday: loadBirthdayExperience,
    });
  }

  const jumpTo = (target: string | number, duration = 1.15) => {
    if (lenis) {
      lenis.scrollTo(target, { duration });
      return;
    }
    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'smooth' });
    } else {
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (isBirthdayMode) {
      startBirthdayPads();
    } else {
      stopBirthdayPads();
    }
    return () => {
      stopBirthdayPads();
    };
  }, [isBirthdayMode]);

  useEffect(() => {
    if (isBirthdayMode || typeof window === 'undefined') {
      return;
    }
    const prefetch = () => {
      void loadBirthdayExperience();
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const idleId = w.requestIdleCallback(prefetch, { timeout: 1500 });
      return () => w.cancelIdleCallback?.(idleId);
    }
    const timerId = window.setTimeout(prefetch, 900);
    return () => window.clearTimeout(timerId);
  }, [isBirthdayMode]);

  useEffect(() => {
    if (prevBirthdayRef.current === isBirthdayMode) {
      return;
    }
    prevBirthdayRef.current = isBirthdayMode;
    setTransitionPulse((c) => c + 1);

    const scrolledDown = typeof window !== 'undefined' && window.scrollY > 120;
    if (scrolledDown) {
      setIsModeTransitioning(true);
      jumpTo(0, 0.9);
    }

    const settleDelay = scrolledDown ? 960 : 180;
    const settleTimer = window.setTimeout(() => {
      setIsModeTransitioning(false);
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }, settleDelay);

    return () => {
      window.clearTimeout(settleTimer);
      setIsModeTransitioning(false);
    };
  }, [isBirthdayMode]);

  useEffect(() => {
    const el = mainRef.current;
    if (!el || typeof ResizeObserver === 'undefined') {
      return;
    }

    let lastHeight = el.getBoundingClientRect().height;
    let rafTimer = 0;

    const observer = new ResizeObserver((entries) => {
      const nextHeight = entries[0]?.contentRect.height ?? el.getBoundingClientRect().height;
      if (Math.abs(nextHeight - lastHeight) < 2) {
        return;
      }
      lastHeight = nextHeight;
      window.clearTimeout(rafTimer);
      rafTimer = window.setTimeout(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      }, 120);
    });

    observer.observe(el);
    return () => {
      window.clearTimeout(rafTimer);
      observer.disconnect();
    };
  }, []);

  const dockItems: DockItem[] = [
    ...(isBirthdayMode
      ? [
          {
            id: 'lookbook',
            label: 'Lookbook',
            icon: <Images className="h-5 w-5 md:h-4 md:w-4" aria-hidden="true" />,
            onClick: () => jumpTo('#lookbook'),
          },
          {
            id: 'works',
            label: 'Works',
            icon: <Briefcase className="h-5 w-5 md:h-4 md:w-4" aria-hidden="true" />,
            onClick: () => jumpTo('#projects'),
          },
          {
            id: 'about',
            label: 'About',
            icon: <User className="h-5 w-5 md:h-4 md:w-4" aria-hidden="true" />,
            onClick: () => jumpTo('#about'),
          },
          {
            id: 'practice',
            label: 'Practice',
            icon: <Layers className="h-5 w-5 md:h-4 md:w-4" aria-hidden="true" />,
            onClick: () => jumpTo('#practice'),
          },
        ]
      : [
          {
            id: 'about',
            label: 'About',
            icon: <User className="h-5 w-5 md:h-4 md:w-4" aria-hidden="true" />,
            onClick: () => jumpTo('#about'),
          },
          {
            id: 'works',
            label: 'Works',
            icon: <Briefcase className="h-5 w-5 md:h-4 md:w-4" aria-hidden="true" />,
            onClick: () => jumpTo('#projects'),
          },
          {
            id: 'practice',
            label: 'Practice',
            icon: <Layers className="h-5 w-5 md:h-4 md:w-4" aria-hidden="true" />,
            onClick: () => jumpTo('#practice'),
          },
        ]),
    {
      id: 'connect',
      label: 'Connect',
      icon: <Mail className="h-5 w-5 md:h-4 md:w-4" aria-hidden="true" />,
      onClick: () => jumpTo('#contact'),
    },
    {
      id: 'birthday-mode',
      label: isBirthdayMode ? 'Regular Mode' : '01/07 Mode',
      icon: (
        <Sparkles
          className={`h-5 w-5 md:h-4 md:w-4 transition-colors ${isBirthdayMode ? 'text-[#f472b6]' : ''}`}
          aria-hidden="true"
        />
      ),
      onClick: () => {
        const nextMode = isBirthdayMode ? 'regular' : 'birthday';
        if (nextMode === 'birthday') {
          void loadBirthdayExperience();
        }
        setPreviewMode(nextMode);
      },
    },
  ];

  const triggerHeroElasticBounce = () => {
    if (prefersReducedMotion || !mainRef.current) return;
    animate(
      mainRef.current,
      { y: [0, 42, -16, 7, -2, 0] },
      {
        duration: 0.46,
        times: [0, 0.2, 0.46, 0.72, 0.88, 1],
        ease: [0.22, 1, 0.36, 1],
      },
    );
  };

  const triggerSlingTopShower = () => {
    let bounced = false;
    const landBounce = () => {
      if (bounced) return;
      bounced = true;
      triggerHeroElasticBounce();
    };

    if (lenis && !prefersReducedMotion) {
      lenis.scrollTo(0, {
        duration: 0.14,
        easing: (t) => Math.pow(t, 1.7),
        onComplete: landBounce,
      });
    } else if (prefersReducedMotion || typeof window === 'undefined') {
      if (typeof window !== 'undefined') {
        window.scrollTo(0, 0);
      }
    } else {
      const startY =
        window.scrollY ||
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        0;
      if (startY <= 0) {
        landBounce();
      } else {
        const durationMs = 180;
        const startTime = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - startTime) / durationMs);
          const eased = Math.pow(t, 1.7);
          const nextY = Math.round(startY * (1 - eased));
          window.scrollTo(0, nextY);
          if (t < 1) {
            window.requestAnimationFrame(step);
          } else {
            window.scrollTo(0, 0);
            landBounce();
          }
        };
        window.requestAnimationFrame(step);
      }
    }

    if (!isBirthdayMode || typeof window === 'undefined' || prefersReducedMotion) return;

    let settled = false;
    let fallbackId = 0;

    const fireMiniShower = () => {
      if (settled) return;
      settled = true;
      window.removeEventListener('scroll', onScrollCheck);
      window.clearTimeout(fallbackId);
      setPolaroidState((prev) => ({
        burstId: prev.burstId + 1,
        count: 6,
        simultaneous: true,
      }));
    };

    const onScrollCheck = () => {
      if (window.scrollY <= 80) {
        fireMiniShower();
      }
    };

    window.addEventListener('scroll', onScrollCheck, { passive: true });
    fallbackId = window.setTimeout(fireMiniShower, 180);
  };

  return (
    <ClickSpark>
      <GooeyPreloader
        getWarmupProgress={() => warmupRef.current?.getProgress() ?? 1}
        onDeveloping={() => setIntroColorized(true)}
        onComplete={() => {
          setIntroColorized(true);
          setIntroActive(false);
          requestAnimationFrame(() => {
            ScrollTrigger.sort();
            ScrollTrigger.refresh();
          });
        }}
      />
      {isBirthdayMode ? (
        <>
          <SilkBackground isBirthdayMode />
          {!introActive && <BirthdayParticles />}
          <PolaroidRain
            burstId={polaroidState.burstId}
            count={polaroidState.count}
            simultaneous={polaroidState.simultaneous}
            onComplete={() => setPolaroidState((prev) => ({ ...prev, burstId: 0 }))}
          />
        </>
      ) : (
        <ShapeGridBackground />
      )}
      <ScrollProgressHairline />
      <FilmGrainOverlay />
      <TopNav
        introActive={introActive}
        polaroidActive={polaroidState.burstId > 0}
        onPolaroidRain={() => {
          setPolaroidState((prev) => ({
            burstId: prev.burstId + 1,
            count: 14,
            simultaneous: false,
          }));
          if (activeLook) {
            void playConfettiPopSound();
            fireEditorialConfetti(activeLook.palette, prefersReducedMotion, 'entry');
          }
        }}
      />
      <MagneticCursor />
      <FloatingScrollTop onScrollTop={triggerSlingTopShower} />
      {isBirthdayMode && <BirthdayAudioPill />}
      <Dock items={dockItems} />
      <AnimatePresence>
        {transitionPulse > 0 && !prefersReducedMotion && (
          <motion.div
            key={transitionPulse}
            aria-hidden="true"
            initial={{ opacity: 0.36 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-0 z-40 bg-black will-change-[opacity]"
          />
        )}
      </AnimatePresence>
      <main ref={mainRef} className="relative z-10 overflow-x-clip">
        <HeroStage introActive={introActive} introColorized={introColorized} />
        <section
          aria-label="Editorial Marquee"
          className="relative z-10 border-t border-white/10 border-b border-[#4d4d4d] bg-black/35 backdrop-blur-sm py-5 md:py-6 space-y-3 overflow-hidden [contain:layout_paint] [transform:translateZ(0)]"
        >
          <ScrollVelocity
            baseVelocity={-24}
            ariaLabel={
              isBirthdayMode
                ? 'Happy Birthday Sipra Marquee'
                : 'Sipra Mohanty Editorial Marquee'
            }
            items={
              isBirthdayMode
                ? [
                    { text: 'HAPPY BIRTHDAY SIPRA', variant: 'serif-outline' },
                    { text: '01/07', variant: 'grotesk-solid' },
                  ]
                : [
                    { text: 'SIPRA MOHANTY', variant: 'serif-outline' },
                    { text: 'FULLSTACK DEV', variant: 'grotesk-solid' },
                  ]
            }
          />
          <ScrollVelocity
            baseVelocity={24}
            ariaLabel={
              isBirthdayMode
                ? 'Birthday 01/07 Marquee'
                : 'Practice and Projects Marquee'
            }
            items={
              isBirthdayMode
                ? [
                    { text: 'HAPPY BIRTHDAY SIPRA', variant: 'grotesk-solid' },
                    { text: '01/07', variant: 'serif-outline' },
                  ]
                : [
                    { text: 'SYSTEMS', variant: 'grotesk-solid' },
                    { text: 'PROJECTS', variant: 'serif-outline' },
                    { text: 'CLOUD', variant: 'grotesk-solid' },
                  ]
            }
          />
        </section>
        {isBirthdayMode ? (
          <Suspense fallback={null}>
            <BirthdayExperience
              introActive={introActive}
              transitioning={isModeTransitioning}
            />
          </Suspense>
        ) : (
          <AboutSection />
        )}
        <ProjectsShowcase />
        {isBirthdayMode && <AboutSection />}
        <PracticeShowcase />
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
