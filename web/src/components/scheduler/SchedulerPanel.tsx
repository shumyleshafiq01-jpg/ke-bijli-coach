"use client";

import { useMemo } from "react";
import { generateSchedule } from "@/lib/scheduler/engine";
import type { ApplianceInput } from "@/lib/scheduler/engine";
import { useLocale } from "@/components/providers/LocaleProvider";
import { Card } from "@/components/ui/Card";
import { estimateKeBill } from "@/lib/ke/tariff";

type Props = {
  appliances: ApplianceInput[];
  unitTarget: number;
  sanctionedLoadKw?: number;
};

export function SchedulerPanel({
  appliances,
  unitTarget,
  sanctionedLoadKw = 5,
}: Props) {
  const { t } = useLocale();
  const schedule = useMemo(
    () => generateSchedule(appliances, unitTarget),
    [appliances, unitTarget]
  );

  const billEstimate = estimateKeBill({
    units: schedule.monthlyUnits,
    sanctionedLoadKw,
    isProtected: unitTarget <= 200,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">{t("scheduler.title")}</h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs uppercase tracking-wide text-slate-500">
            {t("scheduler.dailyUnits")}
          </p>
          <p className="mt-1 text-3xl font-bold text-white">{schedule.dailyUnits}</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wide text-slate-500">
            {t("scheduler.monthlyUnits")}
          </p>
          <p className="mt-1 text-3xl font-bold text-amber-300">
            {schedule.monthlyUnits}
          </p>
          <p className="text-xs text-slate-500">
            / {unitTarget || "∞"} {t("common.units")}
          </p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Andaza bill
          </p>
          <p className="mt-1 text-3xl font-bold text-emerald-300">
            {t("common.rs")} {billEstimate.total.toLocaleString()}
          </p>
        </Card>
      </div>

      <Card
        className={
          schedule.onTrack
            ? "border-emerald-500/30 bg-emerald-500/5"
            : "border-amber-500/30 bg-amber-500/5"
        }
      >
        <p className="font-semibold text-white">
          {schedule.onTrack
            ? t("scheduler.statusOk", { target: String(unitTarget) })
            : t("scheduler.statusOver")}
        </p>
        <p className="mt-1 text-sm text-slate-400">
          Daily target: {schedule.dailyTarget} {t("common.units")}
        </p>
      </Card>

      <div className="space-y-3">
        {schedule.recommendations
          .filter((r) => r.action !== "keep")
          .map((rec) => (
            <Card key={rec.applianceId} className="flex items-center gap-4">
              <span className="text-2xl">💡</span>
              <div>
                <p className="font-medium text-white">{rec.label}</p>
                <p className="text-sm text-slate-400">
                  {rec.action === "cap_minutes"
                    ? t("scheduler.tipCap", {
                        appliance: rec.label,
                        minutes: String(Math.round(rec.suggestedHours * 60)),
                      })
                    : rec.categoryId === "ac"
                      ? t("scheduler.tipAc", {
                          hours: String(
                            Math.round((rec.currentHours - rec.suggestedHours) * 10) / 10
                          ),
                        })
                      : t("scheduler.tipReduce", {
                          appliance: rec.label,
                          hours: String(
                            Math.round((rec.currentHours - rec.suggestedHours) * 10) / 10
                          ),
                        })}
                </p>
              </div>
            </Card>
          ))}
      </div>

      {schedule.recommendations.filter((r) => r.action !== "keep").length === 0 && (
        <Card className="text-center text-slate-400">
          ✅ Schedule looks good for your target.
        </Card>
      )}
    </div>
  );
}
