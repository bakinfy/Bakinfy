export default function CategoryLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading category"
      className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-16"
    >
      <div className="bakinfy-skeleton h-9 w-48 rounded-lg sm:h-12 sm:w-64" />
      <div className="bakinfy-skeleton mt-3 h-4 w-full max-w-lg rounded" />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-4 lg:gap-6">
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
