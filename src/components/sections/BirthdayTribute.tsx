import { BIRTHDAY_DATA } from '../../data/birthday';
import { ScrollReveal } from '../react-bits/ScrollReveal';
import { ShinyText } from '../react-bits/ShinyText';
import { SpotlightCard } from '../react-bits/SpotlightCard';

export function BirthdayTribute() {
  return (
    <section
      id="birthday-tribute"
      aria-label="Birthday Tribute"
      className="relative mx-auto max-w-[1440px] overflow-x-clip px-5 py-12 md:px-10 md:py-16 lg:px-14 text-[#ffffff] border-b border-[#4d4d4d] [content-visibility:auto] [contain-intrinsic-size:auto_650px]"
    >
      <ScrollReveal
        as="div"
        mode="enter"
        effect="fade"
        duration={0.75}
        baseOpacity={0.12}
        baseRotation={2.5}
        enableBlur
        blurStrength={4}
      >
        <header className="max-w-4xl">
          <p className="font-label text-xs font-normal uppercase tracking-[0.18em] text-[#c6c6c6]">
            <ShinyText text={BIRTHDAY_DATA.tributeEyebrow} />
          </p>
          <h2 className="mt-3 font-display text-[clamp(44px,7vw,112px)] font-bold uppercase tracking-[-0.03em] leading-[0.9]">
            <ShinyText
              text={BIRTHDAY_DATA.tributeTitle}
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
        </header>
      </ScrollReveal>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5 space-y-5">
          {BIRTHDAY_DATA.essayParagraphs.map((paragraph, idx) => (
            <p
              key={idx}
              className={
                idx === 0
                  ? 'font-serif text-[16px] leading-[1.88] text-[#c6c6c6] first-letter:font-display first-letter:text-5xl first-letter:leading-[0.82] first-letter:mt-1.5 first-letter:mr-2.5 first-letter:float-left first-letter:text-[#ffffff]'
                  : 'font-serif text-[16px] leading-[1.88] text-[#c6c6c6]'
              }
            >
              {paragraph}
            </p>
          ))}
        </div>

        <aside
          aria-label="Birthday Memory Notes"
          className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {BIRTHDAY_DATA.memoryNotes.map((item) => (
            <SpotlightCard
              key={item.id}
              className="rounded-[12px] border border-[#4d4d4d] bg-black/70 transition-transform duration-300 ease-out hover:-translate-y-1"
            >
              <article className="px-5 py-6 md:px-[28px] md:py-7 flex flex-col justify-between gap-4 h-full">
                <div className="flex items-center justify-between gap-2 font-label text-[11px] uppercase tracking-[0.16em] text-[#999999]">
                  <span>{item.index}</span>
                  <span>{item.dateLabel}</span>
                </div>
                <p className="font-serif text-[16px] leading-[1.88] text-[#c6c6c6]">
                  {item.note}
                </p>
                <footer className="font-label text-[11px] uppercase tracking-[0.16em] text-[#999999]">
                  <span>{item.author}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{item.role}</span>
                </footer>
              </article>
            </SpotlightCard>
          ))}
        </aside>
      </div>
    </section>
  );
}
