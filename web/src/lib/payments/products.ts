export const PRODUCT_KEYS = {
  subscription_monthly: "subscription_monthly",
  bill_parse_local: "bill_parse_local",
  ai_scan_pack: "ai_scan_pack",
  concierge_setup: "concierge_setup",
} as const;

export type ProductKey = (typeof PRODUCT_KEYS)[keyof typeof PRODUCT_KEYS];

export const DEFAULT_PRICING: Record<ProductKey, number> = {
  subscription_monthly: 50,
  bill_parse_local: 50,
  ai_scan_pack: 100,
  concierge_setup: 299,
};
