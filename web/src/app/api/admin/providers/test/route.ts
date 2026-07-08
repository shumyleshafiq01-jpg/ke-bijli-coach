import { NextResponse } from "next/server";
import { callChatCompletion } from "@/lib/ai/providers";
import { findMemoryProvider, getMemoryProviders } from "@/lib/admin/memory-store";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const { providerId } = await request.json();
    let provider = findMemoryProvider(providerId);

    if (!provider) {
      const supabase = await createServiceClient();
      if (supabase) {
        const { data } = await supabase
          .from("api_providers")
          .select("*")
          .eq("id", providerId)
          .single();
        provider = data ?? undefined;
      }
    }

    if (!provider) {
      provider = getMemoryProviders()[0];
    }

    if (!provider) {
      return NextResponse.json({ ok: false, error: "No provider found" });
    }

    const reply = await callChatCompletion({
      provider,
      messages: [{ role: "user", content: 'Reply with exactly: {"ok":true}' }],
      maxTokens: 50,
    });

    const ok = reply.includes("ok") || reply.length > 0;
    return NextResponse.json({ ok, reply: reply.slice(0, 100) });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      error: err instanceof Error ? err.message : "Test failed",
    });
  }
}
