import type { AiFeature, ApiProvider } from "@/lib/ai/providers";
import { findMemoryProvider, getMemoryProviders, getMemoryRouting } from "@/lib/admin/memory-store";
import { createServiceClient } from "@/lib/supabase/server";

export async function getProviderForFeature(
  feature: AiFeature
): Promise<ApiProvider | null> {
  const supabase = await createServiceClient();
  if (!supabase) {
    const routing = getMemoryRouting();
    const pid = routing[feature];
    if (pid) {
      const p = findMemoryProvider(pid);
      if (p) return p;
    }
    const first = getMemoryProviders().find((p) => p.is_enabled);
    if (first) return first;
    return getEnvFallbackProvider();
  }

  const { data: routing } = await supabase
    .from("api_feature_routing")
    .select("provider_id, fallback_provider_id")
    .eq("feature", feature)
    .single();

  if (routing?.provider_id) {
    const { data: provider } = await supabase
      .from("api_providers")
      .select("*")
      .eq("id", routing.provider_id)
      .eq("is_enabled", true)
      .single();
    if (provider) return provider as ApiProvider;
  }

  if (routing?.fallback_provider_id) {
    const { data: fallback } = await supabase
      .from("api_providers")
      .select("*")
      .eq("id", routing.fallback_provider_id)
      .eq("is_enabled", true)
      .single();
    if (fallback) return fallback as ApiProvider;
  }

  const { data: anyEnabled } = await supabase
    .from("api_providers")
    .select("*")
    .eq("is_enabled", true)
    .order("priority", { ascending: true })
    .limit(1)
    .single();

  return (anyEnabled as ApiProvider) ?? getEnvFallbackProvider();
}

function getEnvFallbackProvider(): ApiProvider | null {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return null;
  return {
    id: "env-openrouter",
    name: "OpenRouter (env)",
    provider_type: "openrouter",
    api_key_encrypted: key,
    base_url: "https://openrouter.ai/api/v1",
    default_model: "openai/gpt-4o-mini",
    is_enabled: true,
    priority: 0,
  };
}
