import { useTheme } from '../../context/ThemeContext';
import { CountUp } from '../react-bits/CountUp';
import { DecryptedText } from '../react-bits/DecryptedText';
import { Magnet } from '../react-bits/Magnet';
import { ScrollReveal } from '../react-bits/ScrollReveal';
import { ShinyText } from '../react-bits/ShinyText';
import { SpotlightCard } from '../react-bits/SpotlightCard';

export const ABOUT_BIO =
  'B.Tech Computer Science student with hands-on experience building and deploying full-stack systems — RESTful APIs, database-driven backends, and cloud-hosted production apps. Comfortable with Java, Python, and JavaScript, and grounded in data structures, algorithms, and OOP fundamentals. Focused on writing efficient, scalable code and solving ambiguous technical problems in fast-paced environments.';

const ABOUT_PILLARS = [
  'B.Tech Computer Science',
  'Full-Stack Systems',
  'DSA & OOP',
  'Cloud-Hosted Apps',
] as const;

const ABOUT_HIGHLIGHTS = [
  {
    index: '01',
    label: 'Systems',
    value: 'RESTful APIs & SQL/NoSQL',
  },
  {
    index: '02',
    label: 'Languages',
    value: 'Python · JS · Java · SQL',
  },
  {
    index: '03',
    label: 'Degree',
    value: 'B.Tech CSE · CGPA 7.91',
  },
] as const;

const EDUCATION_TIMELINE = [
  {
    degree: 'B.Tech, Computer Science & Engineering',
    institution: 'ITER, SOA University',
    period: '4th Year (Ongoing)',
    score: 'CGPA: 7.91 (till 6th sem)',
  },
  {
    degree: 'Higher Secondary (CHSE)',
    institution: 'Talent Higher Secondary School of Science & Technology',
    period: '2021–2023',
    score: '68.5%',
  },
  {
    degree: 'Secondary (CBSE)',
    institution: 'Swami Vivekanand Banabharti Vidyapith, Koraput',
    period: '2021',
    score: '82.5%',
  },
] as const;

export function AboutSection() {
  const { activeLook } = useTheme();
  const spotlightTint = `${activeLook?.palette.accentPrimary ?? '#E11D48'}28`;

  return (
    <section
      id="about"
      aria-label="About Me"
      className="relative mx-auto max-w-[1440px] border-b border-[#4d4d4d] px-5 py-12 text-[#ffffff] md:px-10 md:py-16 lg:px-14 [content-visibility:auto] [contain-intrinsic-size:auto_700px]"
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
        <div className="mb-8 flex flex-col gap-5 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <ShinyText
              text="Profile & Background"
              className="font-label text-xs font-semibold uppercase tracking-[0.22em]"
            />
            <h2 className="mt-2 font-display text-[clamp(44px,7vw,104px)] font-bold uppercase leading-[0.9] tracking-[-0.03em]">
              <ShinyText
                text="About Me"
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
          </div>

          <div className="flex flex-wrap gap-2 lg:max-w-[460px] lg:justify-end">
            {ABOUT_PILLARS.map((pillar) => (
              <Magnet key={pillar} maxPull={6}>
                <span className="inline-flex items-center rounded-[500px] border border-[#4d4d4d] bg-[#09090c]/88 px-3.5 py-1.5 font-label text-[11px] font-medium uppercase tracking-[0.14em] text-[#c6c6c6] transition-colors hover:border-accent/60 hover:text-[#ffffff]">
                  {pillar}
                </span>
              </Magnet>
            ))}
          </div>
        </div>
      </ScrollReveal>

      <SpotlightCard
        spotlightColor={spotlightTint}
        className="w-full rounded-[12px] border border-[#4d4d4d] bg-[#09090c]/88 p-4 sm:p-6 md:p-8 lg:p-10"
      >
            <ScrollReveal
              as="p"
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
              className="font-sans text-lg leading-[1.75] text-[#f5f3ef] md:text-2xl md:leading-[1.6]"
            >
              {ABOUT_BIO}
            </ScrollReveal>

            <div className="mt-8 grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-[#4d4d4d] pt-6">
              <div>
                <CountUp
                  to={4}
                  padTo={2}
                  suffix="+"
                  className="font-display text-3xl font-black tracking-[-0.02em] text-accent-soft md:text-4xl"
                />
                <p className="mt-1 font-label text-[11px] md:text-[10px] uppercase tracking-[0.18em] text-[#808080]">
                  Production Systems
                </p>
              </div>
              <div>
                <CountUp
                  to={6}
                  padTo={2}
                  className="font-display text-3xl font-black tracking-[-0.02em] text-[#ffffff] md:text-4xl"
                />
                <p className="mt-1 font-label text-[11px] md:text-[10px] uppercase tracking-[0.18em] text-[#808080]">
                  Core CS Pillars
                </p>
              </div>
              <div>
                <CountUp
                  to={100}
                  suffix="%"
                  className="font-display text-3xl font-black tracking-[-0.02em] text-[#ffffff] md:text-4xl"
                />
                <p className="mt-1 font-label text-[11px] md:text-[10px] uppercase tracking-[0.18em] text-[#808080]">
                  Cloud &amp; API Focus
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#4d4d4d] pt-6 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3">
              {ABOUT_HIGHLIGHTS.map((item) => (
                <div key={item.index} className="space-y-1">
                  <div className="flex items-center gap-2 font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-[#808080]">
                    <span className="text-accent-soft">{item.index}</span>
                    <span>{item.label}</span>
                  </div>
                  <DecryptedText
                    text={item.value}
                    className="block font-display text-xl font-bold uppercase tracking-[0.01em] text-[#ffffff] md:text-2xl"
                  />
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-[#4d4d4d] pt-6">
              <p className="font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-[#808080]">
                Education
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {EDUCATION_TIMELINE.map((edu) => (
                  <div
                    key={edu.degree}
                    className="rounded-[10px] border border-[#4d4d4d]/80 bg-[#09090c]/85 p-4"
                  >
                    <p className="font-label text-[11px] md:text-[10px] uppercase tracking-[0.16em] text-accent-soft">
                      {edu.period}
                    </p>
                    <p className="mt-1.5 font-display text-base font-bold uppercase leading-tight text-[#ffffff]">
                      {edu.degree}
                    </p>
                    <p className="mt-1 font-sans text-xs leading-relaxed text-[#c6c6c6]">
                      {edu.institution}
                    </p>
                    <p className="mt-2 font-label text-[11px] font-semibold uppercase tracking-[0.14em] text-[#ffffff]">
                      {edu.score}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </SpotlightCard>
    </section>
  );
}
