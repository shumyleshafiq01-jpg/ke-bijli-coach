"use client";

import { useParams } from "next/navigation";
import { useLocale } from "@/components/providers/LocaleProvider";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ConciergeChat } from "@/components/chat/ConciergeChat";
import { Card } from "@/components/ui/Card";
import { PaywallButton, PRODUCT_KEYS } from "@/components/payments/PaywallButton";
import type { Locale } from "@/lib/i18n/config";

export default function SettingsPage() {
  const { t, locale } = useLocale();
  const params = useParams();
  const loc = (params.locale as Locale) || locale;

  return (
    <DashboardShell locale={loc}>
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-2xl font-bold text-white">{t("nav.settings")}</h1>
      <Card className="space-y-4">
        <h2 className="font-semibold text-white">Subscription</h2>
        <PaywallButton
          product={PRODUCT_KEYS.subscription_monthly}
          label={t("paywall.subscription", { amount: 50 })}
        />
        <PaywallButton
          product={PRODUCT_KEYS.concierge_setup}
          label={t("paywall.concierge")}
        />
        <p className="text-xs text-slate-500">{t("paywall.conciergeDesc")}</p>
      </Card>
      <ConciergeChat />
    </div>
    </DashboardShell>
  );
}
