import type { ApiProvider } from "@/lib/ai/providers";

/** In-memory fallback when Supabase not configured (dev/admin) */
const globalStore = globalThis as unknown as {
  keAdminProviders?: ApiProvider[];
  keAdminRouting?: Record<string, string | null>;
  keAdminPricing?: Record<string, number>;
};

export function getMemoryProviders(): ApiProvider[] {
  return globalStore.keAdminProviders ?? [];
}

export function addMemoryProvider(p: ApiProvider) {
  const list = getMemoryProviders();
  list.push(p);
  globalStore.keAdminProviders = list;
}

export function getMemoryRouting(): Record<string, string | null> {
  return globalStore.keAdminRouting ?? {};
}

export function setMemoryRouting(feature: string, providerId: string | null) {
  globalStore.keAdminRouting = {
    ...getMemoryRouting(),
    [feature]: providerId,
  };
}

export function getMemoryPricing(): Record<string, number> {
  return (
    globalStore.keAdminPricing ?? {
      subscription_monthly: 50,
      bill_parse_local: 50,
      ai_scan_pack: 100,
      concierge_setup: 299,
    }
  );
}

export function setMemoryPricing(pricing: Record<string, number>) {
  globalStore.keAdminPricing = pricing;
}

export function findMemoryProvider(id: string): ApiProvider | undefined {
  return getMemoryProviders().find((p) => p.id === id);
}
