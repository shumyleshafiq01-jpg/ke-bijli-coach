"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useLocale } from "@/components/providers/LocaleProvider";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { SchedulerPanel } from "@/components/scheduler/SchedulerPanel";
import { getLocalHome } from "@/lib/store/local";
import type { ApplianceInput } from "@/lib/scheduler/engine";
import type { Locale } from "@/lib/i18n/config";

export default function SchedulerPage() {
  const { locale } = useLocale();
  const params = useParams();
  const loc = (params.locale as Locale) || locale;
  const homeId = params.id as string;
  const [appliances, setAppliances] = useState<ApplianceInput[]>([]);
  const [unitTarget, setUnitTarget] = useState(200);
  const [load, setLoad] = useState(5);

  useEffect(() => {
    const home = getLocalHome(homeId);
    if (home) {
      setAppliances(home.appliances);
      setUnitTarget(home.unitTarget);
      setLoad(home.sanctionedLoadKw);
    }
  }, [homeId]);

  return (
    <DashboardShell locale={loc} homeId={homeId}>
      <SchedulerPanel
        appliances={appliances}
        unitTarget={unitTarget}
        sanctionedLoadKw={load}
      />
    </DashboardShell>
  );
}
