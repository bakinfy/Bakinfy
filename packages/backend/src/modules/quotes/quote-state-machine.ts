import type { QuoteStatus } from "@bakinfy/database";

const QUOTE_TRANSITIONS: Record<QuoteStatus, readonly QuoteStatus[]> = {
  submitted: ["under_review", "withdrawn"],
  under_review: ["needs_information", "quoted", "declined", "withdrawn"],
  needs_information: ["under_review", "withdrawn"],
  quoted: ["accepted", "declined", "expired", "withdrawn"],
  accepted: ["converted_to_order"],
  declined: [],
  expired: [],
  withdrawn: [],
  converted_to_order: [],
};

export const TERMINAL_QUOTE_STATUSES: ReadonlySet<QuoteStatus> = new Set([
  "declined",
  "expired",
  "withdrawn",
  "converted_to_order",
]);

export function isTerminalQuoteStatus(status: QuoteStatus): boolean {
  return TERMINAL_QUOTE_STATUSES.has(status);
}

/**
 * Quote state machine (docs/06 §8). Acceptance records terms; it is not payment.
 */
export function canTransitionQuoteStatus(
  from: QuoteStatus,
  to: QuoteStatus,
): boolean {
  return QUOTE_TRANSITIONS[from].includes(to);
}
