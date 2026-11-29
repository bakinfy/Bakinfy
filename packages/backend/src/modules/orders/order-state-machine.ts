import type {
  FulfilmentStatus,
  OrderStatus,
  PaymentStatus,
} from "@bakinfy/database";

const PAYMENT_TRANSITIONS: Record<PaymentStatus, readonly PaymentStatus[]> = {
  not_started: ["pending"],
  pending: ["authorized", "paid", "failed", "cancelled"],
  authorized: ["paid", "cancelled"],
  paid: ["refund_pending"],
  failed: ["pending"],
  cancelled: ["pending"],
  refund_pending: ["partially_refunded", "refunded"],
  partially_refunded: ["refunded"],
  refunded: [],
};

const FULFILMENT_TRANSITIONS: Record<
  FulfilmentStatus,
  readonly FulfilmentStatus[]
> = {
  not_started: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["out_for_delivery", "picked_up", "cancelled"],
  out_for_delivery: ["delivered", "cancelled"],
  delivered: [],
  picked_up: [],
  cancelled: [],
};

export function canTransitionPaymentStatus(
  from: PaymentStatus,
  to: PaymentStatus,
): boolean {
  return PAYMENT_TRANSITIONS[from].includes(to);
}

/**
 * Protects earlier successful payments from failed retry overwrites (docs/06 §6).
 */
export function assertFailedRetryDoesNotOverwritePaidOrder(
  currentOrderPaymentStatus: PaymentStatus,
): void {
  if (
    currentOrderPaymentStatus === "paid" ||
    currentOrderPaymentStatus === "refund_pending" ||
    currentOrderPaymentStatus === "partially_refunded" ||
    currentOrderPaymentStatus === "refunded"
  ) {
    throw new Error(
      `Cannot overwrite settled payment state '${currentOrderPaymentStatus}' with a failed attempt`,
    );
  }
}

export function canTransitionFulfilmentStatus(
  from: FulfilmentStatus,
  to: FulfilmentStatus,
): boolean {
  return FULFILMENT_TRANSITIONS[from].includes(to);
}

/**
 * Order status state machine (docs/06 §5):
 * - pending_payment -> confirmed ONLY after verified paid payment (authorized is NOT paid).
 * - confirmed -> completed ONLY after delivered or picked_up.
 * - cancelled / completed are terminal.
 */
export function canTransitionOrderStatus(params: {
  from: OrderStatus;
  to: OrderStatus;
  paymentStatus: PaymentStatus;
  fulfilmentStatus: FulfilmentStatus;
  cancellationAuthorized?: boolean;
}): boolean {
  const {
    from,
    to,
    paymentStatus,
    fulfilmentStatus,
    cancellationAuthorized = false,
  } = params;

  if (from === "cancelled" || from === "completed") {
    return false;
  }

  if (from === "pending_payment" && to === "confirmed") {
    return paymentStatus === "paid";
  }

  if (from === "confirmed" && to === "completed") {
    return (
      fulfilmentStatus === "delivered" || fulfilmentStatus === "picked_up"
    );
  }

  if (
    (from === "pending_payment" || from === "confirmed") &&
    to === "cancelled"
  ) {
    return cancellationAuthorized;
  }

  return false;
}
