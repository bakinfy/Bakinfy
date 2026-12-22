export default function ShopLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading menu"
      className="mx-auto w-full max-w-7xl px-4 pb-16 pt-4 sm:px-6 sm:pb-20 sm:pt-8 lg:px-8 lg:pb-24 lg:pt-12"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="bakinfy-skeleton h-8 w-44 rounded-lg sm:h-11 sm:w-64" />
        <div className="bakinfy-skeleton h-8.5 w-28 rounded-full sm:h-10" />
      </div>
      <div className="mt-5 flex gap-2 overflow-hidden">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="bakinfy-skeleton h-8.5 w-24 shrink-0 rounded-full" />
        ))}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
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
  );
}
