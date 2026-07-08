"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useLocale } from "@/components/providers/LocaleProvider";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { DEFAULT_PRICING, type ProductKey } from "@/lib/payments/products";
import type { Locale } from "@/lib/i18n/config";

export default function AdminPricingPage() {
  const { locale } = useLocale();
  const params = useParams();
  const loc = (params.locale as Locale) || locale;
  const [pricing, setPricing] = useState<Record<string, number>>(DEFAULT_PRICING);

  useEffect(() => {
    fetch("/api/admin/pricing")
      .then((r) => r.json())
      .then((d) => {
        if (d.pricing) setPricing(d.pricing);
      })
      .catch(() => {});
  }, []);

  async function save() {
    await fetch("/api/admin/pricing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pricing }),
    });
    alert("Saved");
  }

  return (
    <div className="min-h-screen bg-grid px-4 py-8">
      <div className="mx-auto max-w-lg space-y-6">
        <Link href={`/${loc}/admin`} className="text-sm text-slate-400">
          ← Admin
        </Link>
        <h1 className="text-2xl font-bold text-white">Pricing (PKR)</h1>
        <Card className="space-y-4">
          {(Object.keys(DEFAULT_PRICING) as ProductKey[]).map((key) => (
            <Input
              key={key}
              label={key.replace(/_/g, " ")}
              type="number"
              value={pricing[key] ?? DEFAULT_PRICING[key]}
              onChange={(e) =>
                setPricing({ ...pricing, [key]: parseInt(e.target.value) || 0 })
              }
            />
          ))}
          <Button onClick={save}>Save pricing</Button>
        </Card>
      </div>
    </div>
  );
}
