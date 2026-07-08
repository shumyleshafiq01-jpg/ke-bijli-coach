"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { DEFAULT_PRICING, PRODUCT_KEYS, type ProductKey } from "@/lib/payments/products";

type Props = {
  product: ProductKey;
  label: string;
  onSuccess?: () => void;
};

export function PaywallButton({ product, label, onSuccess }: Props) {
  const [loading, setLoading] = useState(false);
  const amount = DEFAULT_PRICING[product];

  async function checkout() {
    setLoading(true);
    try {
      const res = await fetch("/api/payments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product }),
      });
      const data = await res.json();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      if (data.manual) {
        alert(
          `Pay Rs ${amount} via JazzCash/EasyPaisa to merchant.\nRef: ${data.reference}\nThen contact support or admin will approve.`
        );
        onSuccess?.();
        return;
      }
      if (data.error) alert(data.error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button onClick={checkout} disabled={loading} variant="secondary">
      {loading ? "…" : `${label} — Rs ${amount}`}
    </Button>
  );
}

export { PRODUCT_KEYS, DEFAULT_PRICING };
