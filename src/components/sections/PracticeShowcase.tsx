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
import { CertificationArcDeck } from '../react-bits/CertificationArcDeck';
import { DecryptedText } from '../react-bits/DecryptedText';
import { Magnet } from '../react-bits/Magnet';
import { ShinyText } from '../react-bits/ShinyText';
import { SplitText } from '../react-bits/SplitText';
import { SpotlightCard } from '../react-bits/SpotlightCard';
import { TiltedCard } from '../react-bits/TiltedCard';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function PracticeShowcase() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const certGridRef = useRef<HTMLDivElement | null>(null);
  const certGridRafRef = useRef<number>(0);
  const manualOverrideRef = useRef(false);
  const [activeId, setActiveId] = useState<string>(
    PRACTICE_DISCIPLINES[0]?.id ?? '',
  );
  const [certViewMode, setCertViewMode] = useState<'arc' | 'grid'>('arc');
  const [hoveredCertId, setHoveredCertId] = useState<string>('');

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(rafId);
  }, [certViewMode]);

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
        trigger: sectionRef.current,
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

  return (
    <section
      ref={sectionRef}
      id="practice"
      aria-label="Practice & Capabilities"
      style={{ contain: 'layout style' }}
      className="relative mx-auto max-w-[1440px] px-5 py-12 md:px-10 md:py-16 lg:px-14 text-[#ffffff] border-b border-[#4d4d4d]"
    >
      <header className="mb-10 md:mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <ShinyText
            text={PRACTICE_EYEBROW}
            className="font-label text-xs font-semibold uppercase tracking-[0.22em]"
          />
          <SplitText
            as="h2"
            text={PRACTICE_TITLE}
            className="mt-3 font-display text-[clamp(36px,5vw,64px)] font-bold uppercase leading-[0.95] tracking-[-0.02em] text-[#ffffff]"
          />
          <p className="mt-4 font-sans text-base leading-[1.75] text-[#c6c6c6]">
            {PRACTICE_INTRO}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start md:self-auto rounded-[500px] border border-[#4d4d4d] bg-black/70 px-4 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c6c6c6]">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-accent"
          />
          <span>
            {String(PRACTICE_DISCIPLINES.length).padStart(2, '0')} PILLARS
          </span>
        </div>
      </header>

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

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div
          role="group"
          aria-label="Creative disciplines"
          className="lg:col-span-5 flex flex-col gap-3"
        >
          {PRACTICE_DISCIPLINES.map((discipline) => {
            const isActive = discipline.id === activeDiscipline.id;
            return (
              <button
                key={discipline.id}
                type="button"
                aria-pressed={isActive}
                data-cursor="VIEW"
                onClick={() => handleSelectDiscipline(discipline.id)}
                onMouseEnter={() => handleSelectDiscipline(discipline.id)}
                className={`group w-full min-h-[44px] rounded-[12px] border px-5 py-4 text-left transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-accent-soft ${
                  isActive
                    ? 'border-accent/80 bg-white/[0.06] text-[#ffffff]'
                    : 'border-[#4d4d4d] bg-black/40 text-[#c6c6c6] hover:border-white/40 hover:text-[#ffffff]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-baseline gap-3.5">
                    <span
                      className={`font-label text-xs font-bold uppercase tracking-[0.18em] transition-colors ${
                        isActive ? 'text-accent-soft' : 'text-[#808080]'
                      }`}
                    >
                      {discipline.index}
                    </span>
                    <div>
                      <span className="block font-display text-2xl md:text-[28px] font-bold uppercase leading-[1.05] tracking-[-0.01em]">
                        {discipline.title}
                      </span>
                      <span className="mt-1.5 block font-sans text-sm leading-snug text-[#a3a3a3]">
                        {discipline.tagline}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`mt-1 inline-flex shrink-0 items-center gap-1 rounded-[500px] border px-2.5 py-0.5 font-label text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                      isActive
                        ? 'border-accent/70 bg-accent/15 text-accent-soft'
                        : 'border-[#4d4d4d] bg-black/40 text-[#808080] group-hover:border-white/30 group-hover:text-[#c6c6c6]'
                    }`}
                  >
                    {isActive ? 'ACTIVE' : 'SELECT'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          <TiltedCard
            maxTilt={6}
            data-cursor="EXPLORE"
            className="h-full rounded-[12px]"
          >
            <SpotlightCard
              className="h-full rounded-[12px] border border-[#4d4d4d] bg-black/70"
            >
              <motion.div
                key={activeDiscipline.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.35,
                  ease: EDITORIAL_EASE,
                }}
                className="flex h-full flex-col justify-between p-6 md:p-8 lg:p-10"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#4d4d4d] pb-5">
                    <div className="flex items-baseline gap-3">
                      <DecryptedText
                        key={`idx-${activeDiscipline.id}`}
                        text={`/${activeDiscipline.index}`}
                        className="font-label text-xs font-bold uppercase tracking-[0.2em] text-accent-soft"
                      />
                      <h3 className="font-display text-3xl md:text-4xl font-bold uppercase leading-none tracking-[-0.01em] text-[#ffffff]">
                        {activeDiscipline.title}
                      </h3>
                    </div>

                    <span className="inline-flex items-center gap-1 rounded-[500px] border border-[#4d4d4d] bg-black/60 px-3 py-1 font-label text-[11px] font-medium uppercase tracking-[0.16em] text-[#c6c6c6]">
                      <span>CAPABILITY</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
                    </span>
                  </div>

                  <p className="mt-6 font-sans text-base md:text-[17px] leading-[1.8] text-[#e0e0e0]">
                    {activeDiscipline.summary}
                  </p>

                  <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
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
                            <span className="inline-flex items-center rounded-[500px] border border-[#4d4d4d] bg-black/60 px-3.5 py-1.5 font-label text-[11px] font-medium uppercase tracking-[0.14em] text-[#e5e5e5] transition-colors hover:border-accent/60 hover:text-[#ffffff]">
                              {tool}
                            </span>
                          </Magnet>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#4d4d4d] pt-5">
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
            </SpotlightCard>
          </TiltedCard>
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
          <div className="flex flex-wrap items-center gap-3">
            <DecryptedText
              text={`${String(CERTIFICATIONS.length).padStart(2, '0')} CREDENTIALS`}
              className="font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c6c6c6]"
            />
            <div
              role="group"
              aria-label="Certifications view mode"
              className="inline-flex items-center rounded-[500px] border border-[#4d4d4d] bg-black/60 p-1"
            >
              {(
                [
                  { id: 'arc', label: 'Arc Deck' },
                  { id: 'grid', label: 'Grid' },
                ] as const
              ).map((tab) => {
                const isSelected = certViewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setCertViewMode(tab.id)}
                    className={`relative min-h-[34px] rounded-[500px] px-4 py-1 font-label text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                      isSelected
                        ? 'text-[#ffffff]'
                        : 'text-[#c6c6c6] hover:text-[#ffffff]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="cert-view-pill"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 360, damping: 30 }
                        }
                        aria-hidden="true"
                        className="absolute inset-0 rounded-[500px] bg-[#343755]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {certViewMode === 'arc' ? (
          <CertificationArcDeck items={CERTIFICATIONS} />
        ) : (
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
          {CERTIFICATIONS.map((cert, idx) => {
            const isActive = cert.id === hoveredCertId;
            const hasActiveCert = Boolean(hoveredCertId);
            return (
              <motion.div
                key={cert.id}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 28, scale: 0.92 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        type: 'spring',
                        stiffness: 260,
                        damping: 26,
                        delay: idx * 0.04,
                      }
                }
                className="h-full"
              >
                <TiltedCard
                  maxTilt={7}
                  className={`h-full rounded-[12px] transition-opacity duration-300 ${
                    hasActiveCert && !isActive ? 'opacity-75' : 'opacity-100'
                  }`}
                >
                <SpotlightCard
                  className={`h-full rounded-[12px] border bg-black/60 transition-colors duration-300 ${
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
              </motion.div>
            );
          })}
        </div>
        )}
      </div>
    </section>
  );
}
