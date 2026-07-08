import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { createServiceClient } from "@/lib/supabase/server";
import {
  addMemoryProvider,
  getMemoryProviders,
  getMemoryRouting,
  setMemoryRouting,
} from "@/lib/admin/memory-store";
import type { AiProviderType } from "@/lib/ai/providers";

export async function GET() {
  const supabase = await createServiceClient();

  if (supabase) {
    const [{ data: providers }, { data: routing }] = await Promise.all([
      supabase.from("api_providers").select("*").order("priority"),
      supabase.from("api_feature_routing").select("*"),
    ]);
    return NextResponse.json({ providers: providers ?? [], routing: routing ?? [] });
  }

  const mem = getMemoryProviders();
  const routingMap = getMemoryRouting();
  const routing = Object.entries(routingMap).map(([feature, provider_id]) => ({
    feature,
    provider_id,
    fallback_provider_id: null,
  }));

  return NextResponse.json({ providers: mem, routing });
}

export async function POST(request: Request) {
  const body = await request.json();
  const supabase = await createServiceClient();

  const record = {
    id: randomUUID(),
    name: body.name,
    provider_type: body.provider_type as AiProviderType,
    api_key_encrypted: body.api_key,
    base_url: body.base_url || null,
    default_model: body.default_model || null,
    is_enabled: true,
    priority: body.priority ?? 0,
  };

  if (supabase) {
    const { data, error } = await supabase
      .from("api_providers")
      .insert(record)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ provider: data });
  }

  addMemoryProvider(record);
  return NextResponse.json({ provider: record });
}

export async function PATCH(request: Request) {
  const { feature, provider_id } = await request.json();
  const supabase = await createServiceClient();

  if (supabase) {
    await supabase
      .from("api_feature_routing")
      .update({ provider_id, updated_at: new Date().toISOString() })
      .eq("feature", feature);
  } else {
    setMemoryRouting(feature, provider_id);
  }

  return NextResponse.json({ ok: true });
}
