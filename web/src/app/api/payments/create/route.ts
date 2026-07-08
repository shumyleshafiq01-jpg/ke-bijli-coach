import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import {
  DEFAULT_PRICING,
  PRODUCT_KEYS,
  type ProductKey,
} from "@/lib/payments/products";
import { getMemoryPricing } from "@/lib/admin/memory-store";

export async function POST(request: Request) {
  try {
    const { product } = (await request.json()) as { product: ProductKey };

    if (!product || !(product in DEFAULT_PRICING)) {
      return NextResponse.json({ error: "Invalid product" }, { status: 400 });
    }

    const pricing = getMemoryPricing();
    const amount = pricing[product] ?? DEFAULT_PRICING[product];
    const reference = `KE-${randomUUID().slice(0, 8).toUpperCase()}`;

    const gateway = process.env.PAYMENT_GATEWAY ?? "manual";

    if (gateway === "sandbox" || gateway === "manual") {
      return NextResponse.json({
        manual: true,
        reference,
        amount,
        product,
        instructions: `Pay Rs ${amount} via JazzCash/EasyPaisa. Reference: ${reference}. Admin will approve.`,
      });
    }

    // Extend: Safepay/JazzCash API redirect URL
    const checkoutUrl = `${process.env.NEXT_PUBLIC_APP_URL}/payment/pending?ref=${reference}`;
    return NextResponse.json({ checkoutUrl, reference, amount, product });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Payment failed" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ products: PRODUCT_KEYS, pricing: getMemoryPricing() });
}
