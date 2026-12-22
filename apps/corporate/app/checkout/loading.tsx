export default function CheckoutLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading checkout"
      className="mx-auto w-full max-w-7xl px-4 pb-10 pt-3 sm:px-6 sm:pt-6 lg:px-8 lg:py-10"
    >
      <div className="border-b border-border pb-3 sm:pb-4">
        <div className="bakinfy-skeleton h-8 w-36 rounded-lg sm:h-10" />
        <div className="bakinfy-skeleton mt-2 h-4 w-64 rounded" />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-6 sm:mt-6 lg:grid-cols-12 lg:gap-8">
        <div className="bakinfy-skeleton h-80 rounded-2xl border border-border lg:col-span-7" />
        <div className="bakinfy-skeleton h-64 rounded-2xl border border-border lg:col-span-5" />
      </div>
    </div>
  );
}
