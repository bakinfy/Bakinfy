export default function ProductDetailLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading product details"
      className="mx-auto w-full max-w-7xl px-4 pb-24 pt-3 sm:px-6 sm:pt-6 lg:px-8 lg:py-10"
    >
      <div className="bakinfy-skeleton h-10 w-36 rounded-full" />
      <div className="mt-3 grid grid-cols-1 gap-4 sm:mt-5 sm:gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
        <div className="bakinfy-skeleton aspect-[4/5] w-full rounded-2xl border border-border lg:col-span-6" />
        <div className="flex flex-col gap-4 lg:col-span-6">
          <div className="bakinfy-skeleton h-9 w-4/5 rounded-lg sm:h-12" />
          <div className="bakinfy-skeleton h-5 w-1/3 rounded" />
          <div className="flex gap-2">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="bakinfy-skeleton h-10 w-20 rounded-xl" />
            ))}
          </div>
          <div className="bakinfy-skeleton h-28 w-full rounded-2xl" />
          <div className="bakinfy-skeleton h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}
