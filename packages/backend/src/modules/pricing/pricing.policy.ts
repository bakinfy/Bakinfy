import type {
  BusinessOverrideCandidate,
  QuantityTierCandidate,
  VariantPriceCandidate,
} from "@bakinfy/database";

export type WholesalePriceSource =
  | "negotiated_override"
  | "quantity_tier"
  | "base_wholesale";

export interface ResolvedWholesalePrice {
  unitPricePaise: number;
  source: WholesalePriceSource;
  overrideId?: string;
  tierMinQuantity?: number;
}

function isWithinValidityWindow(
  candidate: Pick<VariantPriceCandidate, "validFrom" | "validTo">,
  at: Date,
): boolean {
  if (candidate.validFrom && at.getTime() < candidate.validFrom.getTime()) {
    return false;
  }
  if (candidate.validTo && at.getTime() >= candidate.validTo.getTime()) {
    return false;
  }
  return true;
}

/**
 * Resolves wholesale unit price under BAKINFY's confirmed non-stacking precedence:
 * active negotiated override > applicable quantity tier > base wholesale price.
 */
export function resolveWholesaleUnitPricePaise(params: {
  quantity: number;
  at: Date;
  businessOverride: BusinessOverrideCandidate | null;
  quantityTiers: readonly QuantityTierCandidate[];
  baseWholesalePrice: VariantPriceCandidate | null;
}): ResolvedWholesalePrice | null {
  const { quantity, at, businessOverride, quantityTiers, baseWholesalePrice } =
    params;

  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new RangeError("Wholesale quantity must be a positive integer");
  }

  if (businessOverride && isWithinValidityWindow(businessOverride, at)) {
    return {
      unitPricePaise: businessOverride.amountPaise,
      source: "negotiated_override",
      overrideId: businessOverride.id,
    };
  }

  const matchingTier = [...quantityTiers]
    .filter(
      (tier) =>
        isWithinValidityWindow(tier, at) &&
        quantity >= tier.minQuantity &&
        (tier.maxQuantity === null || quantity <= tier.maxQuantity),
    )
    .sort((a, b) => b.minQuantity - a.minQuantity)[0];

  if (matchingTier) {
    return {
      unitPricePaise: matchingTier.amountPaise,
      source: "quantity_tier",
      tierMinQuantity: matchingTier.minQuantity,
    };
  }

  if (baseWholesalePrice && isWithinValidityWindow(baseWholesalePrice, at)) {
    return {
      unitPricePaise: baseWholesalePrice.amountPaise,
      source: "base_wholesale",
    };
  }

  return null;
}

/**
 * Resolves B2C retail unit price within validity dates without B2B fallback.
 */
export function resolveRetailUnitPricePaise(params: {
  at: Date;
  baseRetailPrice: VariantPriceCandidate | null;
}): { unitPricePaise: number; source: "base_retail" } | null {
  const { at, baseRetailPrice } = params;
  if (!baseRetailPrice || !isWithinValidityWindow(baseRetailPrice, at)) {
    return null;
  }
  return {
    unitPricePaise: baseRetailPrice.amountPaise,
    source: "base_retail",
  };
}
