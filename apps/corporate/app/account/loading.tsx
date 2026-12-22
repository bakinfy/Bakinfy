export default function AccountLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading account"
      className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="bakinfy-skeleton h-9 w-48 rounded-lg" />
      <div className="mt-6 space-y-4">
        <div className="bakinfy-skeleton h-28 w-full rounded-2xl border border-border" />
        <div className="bakinfy-skeleton h-36 w-full rounded-2xl border border-border" />
      </div>
    </div>
  );
}
