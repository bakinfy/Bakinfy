export default function OrderConfirmationLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading order confirmation"
      className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="bakinfy-skeleton mx-auto h-12 w-12 rounded-full" />
        <div className="bakinfy-skeleton mx-auto mt-4 h-8 w-56 rounded-lg" />
        <div className="bakinfy-skeleton mx-auto mt-2 h-4 w-40 rounded" />
        <div className="mt-6 space-y-3">
          <div className="bakinfy-skeleton h-14 w-full rounded-xl" />
          <div className="bakinfy-skeleton h-14 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
