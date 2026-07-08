import { NextResponse } from "next/server";
import {
  getMemoryPricing,
  setMemoryPricing,
} from "@/lib/admin/memory-store";
import { createServiceClient } from "@/lib/supabase/server";
import { DEFAULT_PRICING } from "@/lib/payments/products";

export async function GET() {
  const supabase = await createServiceClient();
  if (supabase) {
    const { data } = await supabase.from("pricing_config").select("key, amount_pkr");
    const pricing: Record<string, number> = { ...DEFAULT_PRICING };
    data?.forEach((row) => {
      pricing[row.key] = row.amount_pkr;
    });
    return NextResponse.json({ pricing });
  }
  return NextResponse.json({ pricing: getMemoryPricing() });
}

export async function POST(request: Request) {
  const { pricing } = await request.json();
  const supabase = await createServiceClient();

  if (supabase) {
    for (const [key, amount] of Object.entries(pricing)) {
      await supabase
        .from("pricing_config")
        .update({ amount_pkr: amount as number, updated_at: new Date().toISOString() })
        .eq("key", key);
    }
  } else {
    setMemoryPricing(pricing);
  }

  return NextResponse.json({ ok: true });
}
