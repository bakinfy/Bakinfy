"use client";

import { ErrorBoundaryView } from "@bakinfy/ui";

export default function CorporateError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <ErrorBoundaryView eyebrow="www.bakinfy.com" onRetry={reset} />;
}
