"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useLocale } from "@/components/providers/LocaleProvider";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { BillTracker } from "@/components/bill/BillTracker";
import { getLocalHome } from "@/lib/store/local";
import type { Locale } from "@/lib/i18n/config";

export default function BillPage() {
  const { locale } = useLocale();
  const params = useParams();
  const loc = (params.locale as Locale) || locale;
  const homeId = params.id as string;
  const [unitTarget, setUnitTarget] = useState(200);
  const [load, setLoad] = useState(5);

  useEffect(() => {
    const home = getLocalHome(homeId);
    if (home) {
      setUnitTarget(home.unitTarget);
      setLoad(home.sanctionedLoadKw);
    }
  }, [homeId]);

  return (
    <DashboardShell locale={loc} homeId={homeId}>
      <BillTracker sanctionedLoadKw={load} unitTarget={unitTarget} />
    </DashboardShell>
  );
}
