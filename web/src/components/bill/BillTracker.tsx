"use client";

import { useState } from "react";
import { projectBillCycle } from "@/lib/scheduler/engine";
import { estimateKeBill } from "@/lib/ke/tariff";
import { parseDateFlexible } from "@/lib/ke/bill-parser";
import { useLocale } from "@/components/providers/LocaleProvider";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { DEFAULT_PRICING } from "@/lib/payments/products";

type ParsedBill = {
  billingStart?: string;
  billingEnd?: string;
  previousReading?: number;
  unitsConsumed?: number;
  confidence?: number;
};

export function BillTracker({
  sanctionedLoadKw = 5,
  unitTarget = 200,
}: {
  sanctionedLoadKw?: number;
  unitTarget?: number;
}) {
  const { t } = useLocale();
  const [parsed, setParsed] = useState<ParsedBill | null>(null);
  const [meterReading, setMeterReading] = useState("");
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState("");

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsing(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/bill/parse", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Parse failed");
      setParsed(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setParsing(false);
    }
  }

  const projection =
    parsed?.billingStart &&
    parsed?.billingEnd &&
    parsed.previousReading !== undefined &&
    meterReading
      ? projectBillCycle({
          billingStart: parseDateFlexible(parsed.billingStart) ?? new Date(),
          billingEnd: parseDateFlexible(parsed.billingEnd) ?? new Date(),
          previousReading: parsed.previousReading,
          currentReading: parseFloat(meterReading),
          protectedLimit: unitTarget,
        })
      : null;

  const billEst = projection
    ? estimateKeBill({
        units: projection.projectedTotal,
        sanctionedLoadKw,
        isProtected: unitTarget <= 200,
      })
    : null;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white">{t("bill.title")}</h2>

      <Card className="space-y-4">
        <label className="block">
          <span className="text-sm text-slate-300">{t("bill.upload")}</span>
          <input
            type="file"
            accept="image/*,.pdf"
            onChange={handleUpload}
            className="mt-2 block w-full text-sm text-slate-400 file:mr-4 file:rounded-lg file:border-0 file:bg-amber-400 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-slate-900"
          />
        </label>
        <p className="text-xs text-slate-500">
          {t("paywall.billParse", { amount: DEFAULT_PRICING.bill_parse_local })} — local
          parser, no AI.
        </p>
        {parsing && <p className="text-sm text-amber-300">{t("common.loading")}</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}
        {parsed && (
          <div className="rounded-xl bg-white/5 p-3 text-sm text-slate-300">
            {parsed.billingStart && parsed.billingEnd && (
              <p>
                {t("bill.billingPeriod")}: {parsed.billingStart} → {parsed.billingEnd}
              </p>
            )}
            {parsed.unitsConsumed !== undefined && (
              <p>
                Last bill units: {parsed.unitsConsumed}
              </p>
            )}
            {parsed.previousReading !== undefined && (
              <p>Previous reading: {parsed.previousReading}</p>
            )}
            {parsed.confidence !== undefined && (
              <p className="text-xs text-slate-500">
                Confidence: {parsed.confidence}%
              </p>
            )}
          </div>
        )}
      </Card>

      <Card className="space-y-4">
        <Input
          label={t("bill.meterLabel")}
          type="number"
          inputMode="numeric"
          placeholder={t("bill.meterPlaceholder")}
          value={meterReading}
          onChange={(e) => setMeterReading(e.target.value)}
        />

        {projection && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-white/5 p-4">
              <p className="text-xs text-slate-500">{t("bill.unitsUsed")}</p>
              <p className="text-2xl font-bold text-white">
                {projection.unitsUsedSoFar} {t("common.units")}
              </p>
              <p className="text-xs text-slate-500">
                {projection.daysElapsed} days elapsed
              </p>
            </div>
            <div className="rounded-xl bg-white/5 p-4">
              <p className="text-xs text-slate-500">{t("bill.dailyAvg")}</p>
              <p className="text-2xl font-bold text-amber-300">
                {projection.dailyAverage} {t("common.units")}
              </p>
            </div>
            <div className="rounded-xl bg-white/5 p-4 sm:col-span-2">
              <p className="text-xs text-slate-500">{t("bill.projected")}</p>
              <p className="text-2xl font-bold text-white">
                ~{projection.projectedTotal} {t("common.units")}
              </p>
              {billEst && (
                <p className="text-sm text-emerald-300">
                  Andaza bill: {t("common.rs")} {billEst.total.toLocaleString()}
                </p>
              )}
              {projection.losesProtected && (
                <p className="mt-2 text-sm font-semibold text-red-400">
                  ⚠️ {t("bill.warningProtected")}
                </p>
              )}
              <p className="mt-2 text-sm text-slate-400">
                {t("bill.saveTip", {
                  units: String(projection.recommendedDailyMax),
                })}
              </p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
