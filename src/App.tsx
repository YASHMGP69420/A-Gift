export default function App() {
  return (
    <div className="min-h-dvh bg-surface text-ink p-4 md:p-6 flex flex-col">
      <div className="relative flex-1 border border-ink/15 flex flex-col justify-between p-4 md:p-6">
        <header className="flex items-center justify-between">
          <span className="font-label text-xs uppercase tracking-[0.18em] text-ink">
            SM
          </span>
          <span className="font-label text-xs uppercase tracking-[0.18em] text-ink/75 border border-accent/50 px-2 py-1">
            REGULAR
          </span>
        </header>

        <main className="mt-auto">
          <h1 className="font-display text-[clamp(48px,8.5vw,128px)] leading-none font-normal text-ink">
            Sipra Mohanty
          </h1>
          <p className="mt-3 font-sans text-base text-ink/80">
            Model · Creative · Portfolio
          </p>
        </main>
      </div>
    </div>
  );
}
