import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { reference, status = "paid" } = body;

    const supabase = await createServiceClient();
    if (!supabase) {
      return NextResponse.json({ ok: true, mode: "manual" });
    }

    const { data: payment } = await supabase
      .from("payments")
      .update({ status, paid_at: new Date().toISOString() })
      .eq("gateway_ref", reference)
      .select()
      .single();

    if (payment) {
      const product = payment.product as string;
      const userId = payment.user_id;

      if (product === "subscription_monthly") {
        const until = new Date();
        until.setMonth(until.getMonth() + 1);
        await supabase
          .from("profiles")
          .update({ subscription_tier: "basic", subscription_until: until.toISOString() })
          .eq("id", userId);
      } else if (product === "ai_scan_pack") {
        await supabase
          .from("profiles")
          .update({ ai_scan_credits: 3 })
          .eq("id", userId);
      } else if (product === "concierge_setup") {
        await supabase
          .from("profiles")
          .update({
            subscription_tier: "concierge",
            chat_messages_remaining: 50,
          })
          .eq("id", userId);
      }
    }

    return NextResponse.json({ ok: true, payment });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Webhook failed" },
      { status: 500 }
    );
  }
}
