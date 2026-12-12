import { BIRTHDAY_DATA } from '../../data/birthday';
import { BlurText } from '../react-bits/BlurText';
import { SplitText } from '../react-bits/SplitText';

export function BirthdayTribute() {
  return (
    <section
      id="birthday-tribute"
      aria-label="Birthday Tribute"
      className="relative mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24 text-ink border-b border-[rgba(250,248,245,0.12)]"
    >
      <header className="max-w-3xl">
        <BlurText
          as="p"
          text={BIRTHDAY_DATA.tributeEyebrow}
          className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-accent-soft"
        />
        <SplitText
          as="h2"
          text={BIRTHDAY_DATA.tributeTitle}
          className="mt-3 font-display text-[clamp(36px,5.5vw,76px)] leading-[1.02] font-normal text-ink"
        />
      </header>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7 space-y-6">
          {BIRTHDAY_DATA.essayParagraphs.map((paragraph, idx) => (
            <p
              key={idx}
              className={
                idx === 0
                  ? 'font-sans text-base md:text-lg leading-relaxed text-ink/95 first-letter:font-display first-letter:text-4xl first-letter:leading-none first-letter:mr-2 first-letter:float-left first-letter:text-accent-soft'
                  : 'font-sans text-base md:text-lg leading-relaxed text-ink/85'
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
            <article
              key={item.id}
              className="border border-[rgba(250,248,245,0.14)] bg-glass/75 backdrop-blur-md p-5 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2 font-label text-xs uppercase tracking-[0.18em] text-accent-soft">
                <span>{item.index}</span>
                <span>{item.dateLabel}</span>
              </div>
              <p className="font-sans text-sm leading-relaxed text-ink/90">
                {item.note}
              </p>
              <footer className="font-label text-xs uppercase tracking-[0.16em] text-ink/65">
                <span>{item.author}</span>
                <span aria-hidden="true"> · </span>
                <span>{item.role}</span>
              </footer>
            </article>
          ))}
        </aside>
      </div>
    </section>
  );
}
