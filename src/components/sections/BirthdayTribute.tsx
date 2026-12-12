import { BIRTHDAY_DATA } from '../../data/birthday';
import { ShinyText } from '../react-bits/ShinyText';
import { SplitText } from '../react-bits/SplitText';
import { SpotlightCard } from '../react-bits/SpotlightCard';

export function BirthdayTribute() {
  return (
    <section
      id="birthday-tribute"
      aria-label="Birthday Tribute"
      className="relative mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24 text-[#ffffff] border-b border-[#4d4d4d]"
    >
      <header className="max-w-3xl">
        <p className="font-label text-xs font-normal uppercase tracking-[0.18em] text-[#c6c6c6]">
          <ShinyText text={BIRTHDAY_DATA.tributeEyebrow} />
        </p>
        <SplitText
          as="h2"
          text={BIRTHDAY_DATA.tributeTitle}
          className="mt-3 font-display text-[clamp(44px,7vw,112px)] font-bold uppercase tracking-[-0.03em] text-[#ffffff] leading-[0.9]"
        />
      </header>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7 space-y-6">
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
          className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4"
        >
          {BIRTHDAY_DATA.memoryNotes.map((item) => (
            <SpotlightCard
              key={item.id}
              className="rounded-[12px] border border-[#4d4d4d] bg-black/50 backdrop-blur-[4px] transition-transform duration-300 ease-out hover:-translate-y-1"
            >
              <article className="px-[28px] py-7 flex flex-col justify-between gap-4 h-full">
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
