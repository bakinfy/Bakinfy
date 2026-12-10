export default function ProductDetailLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl animate-pulse px-4 pb-28 pt-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="h-9 w-36 rounded-full bg-surface" />
      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        <div className="aspect-[4/5] w-full rounded-2xl border border-border bg-surface lg:col-span-6" />
        <div className="flex flex-col gap-5 lg:col-span-6">
          <div className="h-10 w-4/5 rounded-lg bg-surface sm:h-12" />
          <div className="h-5 w-full rounded bg-surface" />
          <div className="h-5 w-2/3 rounded bg-surface" />
          <div className="mt-2 h-44 w-full rounded-2xl border border-border bg-surface" />
          <div className="h-12 w-full rounded-xl bg-surface" />
        </div>
      </div>
    </div>
  );
}
