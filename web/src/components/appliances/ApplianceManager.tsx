"use client";

import { useState } from "react";
import { APPLIANCE_CATALOG } from "@/lib/appliances/catalog";
import { useLocale } from "@/components/providers/LocaleProvider";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { Locale } from "@/lib/i18n/config";
import type { ApplianceInput } from "@/lib/scheduler/engine";
import { wattsToDailyUnits } from "@/lib/appliances/catalog";

type Props = {
  appliances: ApplianceInput[];
  onChange: (appliances: ApplianceInput[]) => void;
  onAiScan?: () => void;
};

export function ApplianceManager({ appliances, onChange, onAiScan }: Props) {
  const { t, locale } = useLocale();
  const [adding, setAdding] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [watts, setWatts] = useState("");
  const [hours, setHours] = useState("8");
  const [customName, setCustomName] = useState("");

  function labelFor(catId: string) {
    const cat = APPLIANCE_CATALOG.find((c) => c.id === catId);
    return cat?.labels[locale as Locale] ?? catId;
  }

  function addAppliance() {
    if (!selectedCategory) return;
    const cat = APPLIANCE_CATALOG.find((c) => c.id === selectedCategory);
    const w = parseFloat(watts) || cat?.defaultWatts || 100;
    const h = parseFloat(hours) || 0;
    const item: ApplianceInput = {
      id: crypto.randomUUID(),
      categoryId: selectedCategory,
      customName: customName || undefined,
      watts: w,
      hoursPerDay: h,
      essential: cat?.essential,
    };
    onChange([...appliances, item]);
    setAdding(false);
    setSelectedCategory(null);
    setWatts("");
    setHours("8");
    setCustomName("");
  }

  function remove(id: string) {
    onChange(appliances.filter((a) => a.id !== id));
  }

  function updateHours(id: string, hoursPerDay: number) {
    onChange(
      appliances.map((a) => (a.id === id ? { ...a, hoursPerDay } : a))
    );
  }

  const totalDaily = appliances.reduce(
    (s, a) => s + wattsToDailyUnits(a.watts, a.hoursPerDay),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">{t("appliances.title")}</h2>
          <p className="text-sm text-slate-400">
            {t("appliances.totalDaily")}:{" "}
            <span className="font-semibold text-amber-300">
              {totalDaily.toFixed(1)} {t("common.units")}/{t("common.perDay")}
            </span>
          </p>
        </div>
        <div className="flex gap-2">
          {onAiScan && (
            <Button variant="secondary" size="sm" onClick={onAiScan}>
              {t("appliances.aiScan")}
            </Button>
          )}
          <Button size="sm" onClick={() => setAdding(true)}>
            + {t("appliances.add")}
          </Button>
        </div>
      </div>

      {appliances.length === 0 && !adding && (
        <Card className="text-center text-slate-400">{t("appliances.empty")}</Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {appliances.map((a) => {
          const cat = APPLIANCE_CATALOG.find((c) => c.id === a.categoryId);
          return (
            <Card key={a.id} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{cat?.icon ?? "⚡"}</span>
                  <div>
                    <p className="font-semibold text-white">
                      {a.customName ?? labelFor(a.categoryId)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {a.watts}W · {wattsToDailyUnits(a.watts, a.hoursPerDay).toFixed(1)}{" "}
                      {t("common.units")}/{t("common.perDay")}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => remove(a.id)}
                  className="text-xs text-red-400 hover:text-red-300"
                >
                  ✕
                </button>
              </div>
              <label className="block text-xs text-slate-400">
                {t("appliances.hours")}: {a.hoursPerDay}h
                <input
                  type="range"
                  min={0}
                  max={24}
                  step={0.5}
                  value={a.hoursPerDay}
                  onChange={(e) => updateHours(a.id, parseFloat(e.target.value))}
                  className="mt-1 w-full accent-amber-400"
                />
              </label>
            </Card>
          );
        })}
      </div>

      {adding && (
        <Card className="space-y-4">
          <p className="font-medium text-white">{t("appliances.catalog")}</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
            {APPLIANCE_CATALOG.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setWatts(String(cat.defaultWatts));
                }}
                className={`rounded-xl border p-3 text-center transition ${
                  selectedCategory === cat.id
                    ? "border-amber-400 bg-amber-400/10"
                    : "border-white/10 hover:border-white/25"
                }`}
              >
                <span className="text-2xl">{cat.icon}</span>
                <p className="mt-1 text-xs text-slate-300">
                  {cat.labels[locale as Locale]}
                </p>
              </button>
            ))}
          </div>

          {selectedCategory && (
            <div className="grid gap-3 sm:grid-cols-3">
              <Input
                label={t("appliances.watts") + " (W)"}
                type="number"
                value={watts}
                onChange={(e) => setWatts(e.target.value)}
              />
              <Input
                label={t("appliances.hours")}
                type="number"
                min={0}
                max={24}
                step={0.5}
                value={hours}
                onChange={(e) => setHours(e.target.value)}
              />
              <Input
                label="Name (optional)"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
              />
            </div>
          )}

          <div className="flex gap-2">
            <Button onClick={addAppliance} disabled={!selectedCategory}>
              {t("common.save")}
            </Button>
            <Button variant="ghost" onClick={() => setAdding(false)}>
              {t("common.cancel")}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
