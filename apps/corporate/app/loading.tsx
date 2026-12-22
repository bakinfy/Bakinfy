export default function HomeLoading() {
  return (
    <div aria-busy="true" aria-label="Loading BAKINFY storefront" className="w-full">
      {/* 1. Hero banner skeleton matching HeroCarousel exact heights */}
      <div className="relative min-h-[500px] w-full bg-navy sm:min-h-[580px] lg:min-h-[650px]">
        <div className="mx-auto flex min-h-[500px] w-full max-w-7xl flex-col justify-end px-4 pb-12 pt-16 sm:min-h-[580px] sm:px-8 sm:pb-14 lg:min-h-[650px] lg:px-20 lg:pb-16">
          <div className="max-w-xl space-y-4">
            <div className="h-10 w-3/4 rounded-lg bg-white/12 sm:h-14" />
            <div className="h-10 w-1/2 rounded-lg bg-white/10 sm:h-14" />
            <div className="h-4 w-2/3 rounded bg-white/10" />
            <div className="pt-3">
              <div className="h-12 w-40 rounded-full bg-gold/30" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Promise ticker bar skeleton */}
      <div className="h-9 w-full border-b border-gold/25 bg-navy" />

      {/* 3. 4-up category strip skeleton */}
      <div className="mx-auto w-full max-w-7xl px-4 pb-2 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <div className="bakinfy-skeleton h-6 w-44 rounded-md sm:h-7" />
          <div className="bakinfy-skeleton h-8 w-20 rounded-full" />
        </div>
        <div className="mt-3.5 grid grid-cols-4 gap-2 sm:mt-4 sm:gap-5">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="space-y-2">
              <div className="bakinfy-skeleton aspect-square w-full rounded-xl sm:aspect-[4/3] sm:rounded-2xl" />
              <div className="bakinfy-skeleton mx-auto h-3 w-4/5 rounded" />
              <div className="bakinfy-skeleton mx-auto h-2.5 w-1/2 rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* 4. Bestsellers 4:5 card grid skeleton */}
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex items-end justify-between gap-3">
          <div className="bakinfy-skeleton h-9 w-40 rounded-lg sm:h-12 sm:w-52" />
          <div className="bakinfy-skeleton h-9 w-36 rounded-full" />
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 lg:gap-7">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-xl border border-border bg-surface sm:rounded-2xl"
            >
              <div className="bakinfy-skeleton aspect-[4/5] w-full" />
              <div className="space-y-2.5 p-2.5 sm:p-4">
                <div className="bakinfy-skeleton h-4 w-4/5 rounded" />
                <div className="bakinfy-skeleton h-3.5 w-1/2 rounded" />
                <div className="bakinfy-skeleton h-8 w-full rounded-full sm:h-10" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
