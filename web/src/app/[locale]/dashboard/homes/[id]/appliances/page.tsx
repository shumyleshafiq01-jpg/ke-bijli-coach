"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useLocale } from "@/components/providers/LocaleProvider";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ApplianceManager } from "@/components/appliances/ApplianceManager";
import { PaywallButton, PRODUCT_KEYS } from "@/components/payments/PaywallButton";
import { getLocalHome, updateLocalHome } from "@/lib/store/local";
import type { ApplianceInput } from "@/lib/scheduler/engine";
import type { Locale } from "@/lib/i18n/config";

export default function AppliancesPage() {
  const { t, locale } = useLocale();
  const params = useParams();
  const loc = (params.locale as Locale) || locale;
  const homeId = params.id as string;
  const [appliances, setAppliances] = useState<ApplianceInput[]>([]);

  useEffect(() => {
    const home = getLocalHome(homeId);
    if (home) setAppliances(home.appliances);
  }, [homeId]);

  function save(next: ApplianceInput[]) {
    setAppliances(next);
    updateLocalHome(homeId, { appliances: next });
  }

  async function aiScan() {
    alert(t("paywall.aiScan", { amount: 100 }));
  }

  return (
    <DashboardShell locale={loc} homeId={homeId}>
      <ApplianceManager
        appliances={appliances}
        onChange={save}
        onAiScan={aiScan}
      />
      <div className="mt-8 flex flex-wrap gap-3">
        <PaywallButton
          product={PRODUCT_KEYS.ai_scan_pack}
          label={t("appliances.aiScan")}
        />
        <PaywallButton
          product={PRODUCT_KEYS.concierge_setup}
          label={t("paywall.concierge")}
        />
      </div>
    </DashboardShell>
  );
}
