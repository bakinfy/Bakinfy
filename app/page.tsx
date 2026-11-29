export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24 sm:px-8">
      <div className="w-full max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-cocoa">
          Varanasi, India
        </p>

        <h1 className="mt-8 text-balance font-display text-6xl font-medium tracking-[-0.03em] text-navy sm:text-7xl lg:text-8xl">
          BAKINFY
        </h1>

        <p className="mt-3 text-balance font-display text-3xl italic text-cocoa sm:text-4xl">
          The Art of Fine Baking.
        </p>

        <div className="mx-auto mt-10 h-px w-16 bg-gold" aria-hidden="true" />

        <p className="mx-auto mt-8 max-w-md text-base leading-7 text-cocoa sm:text-lg">
          A premium 100% eggless bakery, launching in Varanasi.
        </p>
      </div>
    </main>
  );
}
