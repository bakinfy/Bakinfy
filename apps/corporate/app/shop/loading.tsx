export default function ShopLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl animate-pulse px-4 pb-10 pt-4 sm:px-6 sm:pb-14 sm:pt-8 lg:px-8 lg:py-12">
      <div className="h-4 w-28 rounded bg-surface" />
      <div className="mt-3 h-10 w-56 rounded-lg bg-surface sm:h-12" />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="overflow-hidden rounded-xl border border-border bg-surface sm:rounded-2xl"
          >
            <div className="aspect-[4/5] w-full bg-background/80" />
            <div className="space-y-2.5 p-3 sm:p-4">
              <div className="h-4 w-4/5 rounded bg-background" />
              <div className="h-4 w-1/2 rounded bg-background" />
              <div className="h-9 w-full rounded-lg bg-background" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
