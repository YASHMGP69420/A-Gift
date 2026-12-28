import { useEffect, useRef, useState, type PointerEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Award } from 'lucide-react';
import {
  CERTIFICATIONS,
  PRACTICE_DISCIPLINES,
  PRACTICE_EYEBROW,
  PRACTICE_INTRO,
  PRACTICE_TITLE,
} from '../../data/practice';
import { DecryptedText } from '../react-bits/DecryptedText';
import { Magnet } from '../react-bits/Magnet';
import { OptionWheel } from '../react-bits/OptionWheel';
import { ScrollReveal } from '../react-bits/ScrollReveal';
import { ShinyText } from '../react-bits/ShinyText';
import { SpotlightCard } from '../react-bits/SpotlightCard';
import { TiltedCard } from '../react-bits/TiltedCard';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const WHEEL_SHORT_TITLES: Record<string, string> = {
  'core-cs': 'Core CS',
  languages: 'Languages',
  'backend-databases': 'Backend & DB',
  'frontend-cloud': 'Frontend & Cloud',
};

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function PracticeShowcase() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement | null>(null);
  const wheelRowRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const certGridRef = useRef<HTMLDivElement | null>(null);
  const certGridRafRef = useRef<number>(0);
  const manualOverrideRef = useRef(false);
  const [activeId, setActiveId] = useState<string>(
    PRACTICE_DISCIPLINES[0]?.id ?? '',
  );
  const [hoveredCertId, setHoveredCertId] = useState<string>('');

  const handleCertGridPointerMove = (
    event: PointerEvent<HTMLDivElement>,
  ) => {
    if (prefersReducedMotion || !certGridRef.current) return;
    const { clientX, clientY } = event;
    if (certGridRafRef.current) return;
    certGridRafRef.current = requestAnimationFrame(() => {
      certGridRafRef.current = 0;
      const el = certGridRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--grid-mx', `${(clientX - rect.left).toFixed(1)}px`);
      el.style.setProperty('--grid-my', `${(clientY - rect.top).toFixed(1)}px`);
      el.style.setProperty('--grid-active', '1');
    });
  };

  const handleCertGridPointerLeave = () => {
    if (certGridRafRef.current) {
      cancelAnimationFrame(certGridRafRef.current);
      certGridRafRef.current = 0;
    }
    if (certGridRef.current) {
      certGridRef.current.style.setProperty('--grid-active', '0');
    }
  };

  useEffect(() => {
    return () => {
      if (certGridRafRef.current) {
        cancelAnimationFrame(certGridRafRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (
      prefersReducedMotion ||
      !sectionRef.current ||
      typeof window === 'undefined'
    ) {
      return;
    }

    const isDesktop =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(min-width: 768px)').matches;

    if (!isDesktop) {
      return;
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wheelRowRef.current ?? sectionRef.current,
        start: 'top 55%',
        end: 'bottom 55%',
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const progress = Math.max(0, Math.min(1, self.progress));
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${Math.max(0.12, progress)})`;
          }
          if (manualOverrideRef.current) return;
          const idx = Math.min(
            PRACTICE_DISCIPLINES.length - 1,
            Math.floor(progress * PRACTICE_DISCIPLINES.length),
          );
          const next = PRACTICE_DISCIPLINES[idx];
          if (next) {
            setActiveId((prev) => (prev === next.id ? prev : next.id));
          }
        },
      });
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  const handleSelectDiscipline = (id: string) => {
    manualOverrideRef.current = true;
    setActiveId(id);
  };

  const activeDiscipline =
    PRACTICE_DISCIPLINES.find((item) => item.id === activeId) ??
    PRACTICE_DISCIPLINES[0];

  if (!activeDiscipline) {
    return null;
  }

  const activeIndex = Math.max(
    0,
    PRACTICE_DISCIPLINES.findIndex((item) => item.id === activeDiscipline.id),
  );

  const wheelItems = PRACTICE_DISCIPLINES.map(
    (discipline) =>
      `${discipline.index} ${WHEEL_SHORT_TITLES[discipline.id] ?? discipline.title}`,
  );

  return (
    <section
      ref={sectionRef}
      id="practice"
      aria-label="Practice & Capabilities"
      style={{ contain: 'layout style' }}
      className="relative mx-auto max-w-[1440px] overflow-x-clip px-5 py-12 md:px-10 md:py-16 lg:px-14 text-[#ffffff] border-b border-[#4d4d4d]"
    >
      <ScrollReveal
        as="div"
        highlightColor={null}
        mode="scrub"
        splitBy="words"
        effect="fade"
        stagger={0.05}
        duration={0.8}
        smoothing={0}
        baseOpacity={0.1}
        baseRotation={3}
        baseOffset={0}
        enableBlur={true}
        blurStrength={4}
      >
        <header className="mb-10 md:mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <ShinyText
            text={PRACTICE_EYEBROW}
            className="font-label text-xs font-semibold uppercase tracking-[0.22em]"
          />
          <h2 className="mt-3 font-display text-[clamp(36px,5vw,64px)] font-bold uppercase leading-[0.95] tracking-[-0.02em]">
            <ShinyText
              text={PRACTICE_TITLE}
              color="#b5b5b5"
              shineColor="#ffffff"
              speed={2}
              shineWidth={54}
              softness={0.95}
              trigger="loop"
              glow={0.5}
              yoyo
              followPointer
            />
          </h2>
          <p className="mt-4 font-sans text-base leading-[1.75] text-[#c6c6c6]">
            {PRACTICE_INTRO}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start md:self-auto rounded-[500px] border border-[#4d4d4d] bg-black/70 backdrop-blur-md px-4 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c6c6c6]">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-accent"
          />
          <span>
            {String(PRACTICE_DISCIPLINES.length).padStart(2, '0')} PILLARS
          </span>
        </div>
      </header>
      </ScrollReveal>

      <div className="mb-6 h-[1px] w-full overflow-hidden bg-[#4d4d4d]/50">
        <div
          ref={progressBarRef}
          data-testid="practice-progress-hairline"
          style={{
            transform: 'scaleX(0.12)',
            transformOrigin: 'left',
          }}
          className="h-full w-full bg-accent will-change-transform"
        />
      </div>

      {/* Mobile-only sticky pill strip replacing the tall OptionWheel */}
      <div
        role="tablist"
        aria-label="Practice disciplines"
        className="sticky top-14 z-20 -mx-5 mb-4 flex gap-2 overflow-x-auto bg-black/85 px-5 py-2.5 backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:hidden"
      >
        {PRACTICE_DISCIPLINES.map((discipline) => {
          const isActive = discipline.id === activeDiscipline.id;
          return (
            <button
              key={discipline.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                handleSelectDiscipline(discipline.id);
                if (progressBarRef.current) {
                  const idx = PRACTICE_DISCIPLINES.findIndex((d) => d.id === discipline.id);
                  const ratio = (idx + 1) / Math.max(1, PRACTICE_DISCIPLINES.length);
                  progressBarRef.current.style.transform = `scaleX(${ratio})`;
                }
              }}
              className={`relative shrink-0 whitespace-nowrap rounded-[500px] border px-3.5 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                isActive
                  ? 'border-accent/80 text-[#ffffff]'
                  : 'border-[#4d4d4d] bg-black/50 text-[#c6c6c6]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="practice-mobile-pill"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 380, damping: 32 }
                  }
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[500px] bg-accent/25"
                />
              )}
              <span className="relative z-10">
                {discipline.index} {WHEEL_SHORT_TITLES[discipline.id] ?? discipline.title}
              </span>
            </button>
          );
        })}
      </div>

      <div ref={wheelRowRef} className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-12 md:gap-5 lg:grid-cols-12 lg:gap-4">
        <div className="hidden md:flex md:col-span-5 lg:col-span-6 relative min-h-[480px] lg:min-h-[560px] items-center">
          {/* Subtle accent radial glow behind the active wheel row */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -right-12 top-1/2 -translate-y-1/2 h-[460px] opacity-40"
            style={{
              background:
                'radial-gradient(ellipse 46% 44% at 48% 50%, color-mix(in srgb, var(--accent-primary) 26%, transparent) 0%, transparent 65%)',
            }}
          />
          <div
            className="relative h-[420px] sm:h-[480px] lg:h-[560px] w-full"
            style={{
              WebkitMaskImage:
                'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
              maskImage:
                'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
            }}
          >
            <OptionWheel
              ariaLabel="Creative disciplines"
              items={wheelItems}
              defaultSelected={0}
              selectedIndex={activeIndex}
              onChange={(idx) => {
                const chosen = PRACTICE_DISCIPLINES[idx];
                if (chosen) handleSelectDiscipline(chosen.id);
              }}
              textColor="#808080"
              activeColor="#ffffff"
              side="left"
              fontSize={4.25}
              spacing={1.38}
              curve={1.15}
              tilt={8.5}
              blur={2}
              fade={0.32}
              minOpacity={0.12}
              smoothing={200}
              inset={56}
              loop={false}
              draggable
              className="overflow-hidden lg:!overflow-visible"
              itemClassName="font-display uppercase tracking-[-0.02em]"
            />
          </div>
        </div>

        <div className="md:col-span-7 lg:col-span-6 relative flex flex-col justify-center lg:border-l lg:border-white/15 lg:pl-10">
          {/* Active row connector accent tick on the vertical divider */}
          <span
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute -left-[1px] top-1/2 -translate-y-1/2 h-14 w-[2px] bg-accent shadow-[0_0_16px_var(--accent-primary)]"
          />

          <motion.div
            key={activeDiscipline.id}
            initial={prefersReducedMotion ? false : { opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.32,
              ease: EDITORIAL_EASE,
            }}
            className="relative flex min-h-[460px] md:min-h-[500px] lg:min-h-[560px] flex-col justify-between rounded-[14px] bg-[#09090c]/85 p-5 md:p-7"
          >
            {/* Subtle oversized index watermark behind the open dossier */}
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute -top-4 right-0 font-display text-[clamp(84px,11vw,148px)] font-black leading-none tracking-[-0.04em] text-white/[0.035]"
            >
              /{activeDiscipline.index}
            </span>

            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-5">
                <div className="flex items-baseline gap-3">
                  <DecryptedText
                    key={`idx-${activeDiscipline.id}`}
                    text={`/${activeDiscipline.index}`}
                    className="font-label text-xs font-bold uppercase tracking-[0.2em] text-accent-soft"
                  />
                  <h3 className="font-display text-3xl md:text-5xl font-bold uppercase leading-none tracking-[-0.015em] text-[#ffffff]">
                    {activeDiscipline.title}
                  </h3>
                </div>

                <span className="inline-flex items-center gap-1 rounded-[500px] border border-white/20 bg-white/[0.04] px-3 py-1 font-label text-[11px] font-medium uppercase tracking-[0.16em] text-[#c6c6c6]">
                  <span>CAPABILITY</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
                </span>
              </div>

              <p className="mt-6 font-sans text-base md:text-[18px] leading-[1.8] text-[#e5e5e5]">
                {activeDiscipline.summary}
              </p>

              <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2">
                <div>
                  <h4 className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-[#808080]">
                    Focus Areas
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {activeDiscipline.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 font-sans text-sm leading-relaxed text-[#c6c6c6]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent-soft"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-[#808080]">
                    Core Stack &amp; Skills
                  </h4>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {activeDiscipline.tools.map((tool) => (
                      <Magnet key={tool} maxPull={6}>
                        <span className="inline-flex items-center rounded-[500px] border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-label text-[11px] font-medium uppercase tracking-[0.14em] text-[#e5e5e5] transition-colors hover:border-accent/60 hover:text-[#ffffff]">
                          {tool}
                        </span>
                      </Magnet>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
              <span className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-[#808080]">
                {activeDiscipline.metric.label}
              </span>
              <DecryptedText
                key={`metric-${activeDiscipline.id}`}
                text={activeDiscipline.metric.value}
                className="font-display text-3xl md:text-4xl font-black tracking-[-0.02em] text-accent-soft"
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Dedicated 3×2 Certifications & Training Bento Grid */}
      <div className="mt-14 border-t border-[#4d4d4d] pt-12">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <ShinyText
              text="Verified Credentials"
              className="font-label text-xs font-semibold uppercase tracking-[0.22em]"
            />
            <h3 className="mt-2 font-display text-3xl md:text-5xl font-bold uppercase leading-[0.92] tracking-[-0.02em] text-[#ffffff]">
              Certifications &amp; Training
            </h3>
          </div>
          <DecryptedText
            text={`${String(CERTIFICATIONS.length).padStart(2, '0')} CREDENTIALS`}
            className="font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c6c6c6]"
          />
        </div>

        <div
          ref={certGridRef}
          onPointerMove={handleCertGridPointerMove}
          onPointerLeave={handleCertGridPointerLeave}
          className="relative grid grid-cols-1 gap-5 rounded-[16px] sm:grid-cols-2 lg:grid-cols-3"
        >
          {/* Shared grid proximity aura bleeding softly across neighboring card borders with zero edge cutoff */}
          {!prefersReducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-24 transition-opacity duration-300"
              style={{
                opacity: 'var(--grid-active, 0)',
                background:
                  'radial-gradient(220px circle at calc(var(--grid-mx, -999px) + 96px) calc(var(--grid-my, -999px) + 96px), color-mix(in srgb, var(--accent-primary) 18%, transparent), transparent 72%)',
                maskImage:
                  'radial-gradient(closest-side at 50% 50%, black 48%, transparent 98%)',
                WebkitMaskImage:
                  'radial-gradient(closest-side at 50% 50%, black 48%, transparent 98%)',
              }}
            />
          )}
          {CERTIFICATIONS.map((cert) => {
            const isActive = cert.id === hoveredCertId;
            const hasActiveCert = Boolean(hoveredCertId);
            return (
              <TiltedCard
                key={cert.id}
                maxTilt={7}
                className={`h-full rounded-[12px] transition-opacity duration-300 ${
                  hasActiveCert && !isActive ? 'opacity-75' : 'opacity-100'
                }`}
              >
                <SpotlightCard
                  className={`h-full rounded-[12px] border bg-[#09090c]/88 transition-colors duration-300 ${
                    isActive
                      ? 'border-accent/80 bg-[#343755]/25 shadow-[0_12px_36px_-12px_color-mix(in_srgb,var(--accent-primary)_35%,transparent)]'
                      : 'border-[#4d4d4d] hover:border-white/45'
                  }`}
                >
                  <article
                    onMouseEnter={() => setHoveredCertId(cert.id)}
                    onMouseLeave={() =>
                      setHoveredCertId((prev) => (prev === cert.id ? '' : prev))
                    }
                    className="flex h-full w-full flex-col justify-between p-5 text-left md:p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <DecryptedText
                          key={isActive ? `cert-idx-active-${cert.id}` : `cert-idx-${cert.id}`}
                          text={`/${cert.index}`}
                          className="font-label text-[11px] font-bold uppercase tracking-[0.2em] text-accent-soft"
                        />
                        <span className="inline-flex items-center gap-1.5 rounded-[500px] border border-[#4d4d4d] bg-black/55 px-2.5 py-0.5 font-label text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c6c6c6]">
                          <Award className="h-3 w-3 text-accent-soft" aria-hidden="true" />
                          <span>{cert.badge}</span>
                        </span>
                      </div>

                      <h4 className="mt-4 font-display text-xl font-bold uppercase leading-[1.02] tracking-[-0.01em] text-[#ffffff] md:text-2xl">
                        {cert.title}
                      </h4>
                      <p className="mt-1.5 font-label text-[11px] uppercase tracking-[0.16em] text-[#999999]">
                        {cert.issuer}
                      </p>

                      <p className="mt-3 font-sans text-sm leading-relaxed text-[#d4d4d4]">
                        {cert.summary}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-1.5 border-t border-[#4d4d4d]/70 pt-4">
                      {cert.skills.map((skill) => (
                        <Magnet key={skill} maxPull={5}>
                          <span className="inline-flex items-center rounded-[500px] border border-[#4d4d4d] bg-black/50 px-2.5 py-0.5 font-label text-[10px] uppercase tracking-[0.12em] text-[#c6c6c6] transition-colors hover:border-accent/60 hover:text-[#ffffff]">
                            {skill}
                          </span>
                        </Magnet>
                      ))}
                    </div>
                  </article>
                </SpotlightCard>
              </TiltedCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
