"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useLocale } from "@/components/providers/LocaleProvider";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  addLocalHome,
  getLocalHomes,
  getLocalUser,
  signInLocalDemo,
  type LocalHome,
} from "@/lib/store/local";
import type { Locale } from "@/lib/i18n/config";

export default function DashboardPage() {
  const { t, locale } = useLocale();
  const params = useParams();
  const router = useRouter();
  const loc = (params.locale as Locale) || locale;
  const [homes, setHomes] = useState<LocalHome[]>([]);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [unitTarget, setUnitTarget] = useState(200);

  useEffect(() => {
    if (!getLocalUser()) signInLocalDemo("guest@local", loc);
    setHomes(getLocalHomes());
  }, [loc]);

  function createHome() {
    if (!name.trim()) return;
    const home = addLocalHome({
      name: name.trim(),
      address: address.trim() || undefined,
      sanctionedLoadKw: 5,
      unitTarget,
    });
    setHomes(getLocalHomes());
    setCreating(false);
    router.push(`/${loc}/dashboard/homes/${home.id}/appliances`);
  }

  return (
    <DashboardShell locale={loc}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">{t("home.title")}</h1>
          <Button size="sm" onClick={() => setCreating(true)}>
            + {t("home.create")}
          </Button>
        </div>

        {homes.length === 0 && !creating && (
          <Card className="text-center text-slate-400">{t("home.empty")}</Card>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {homes.map((home) => (
            <Link key={home.id} href={`/${loc}/dashboard/homes/${home.id}/appliances`}>
              <Card className="transition hover:border-amber-400/40">
                <h3 className="font-semibold text-white">{home.name}</h3>
                {home.address && (
                  <p className="text-sm text-slate-500">{home.address}</p>
                )}
                <p className="mt-2 text-xs text-amber-300">
                  Target: {home.unitTarget || "∞"} units · {home.appliances.length}{" "}
                  appliances
                </p>
              </Card>
            </Link>
          ))}
        </div>

        {creating && (
          <Card className="space-y-4">
            <Input
              label={t("home.name")}
              placeholder={t("home.namePlaceholder")}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label={t("home.address")}
              placeholder={t("home.addressPlaceholder")}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <label className="block text-sm text-slate-300">
              {t("home.target")}
              <select
                className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white"
                value={unitTarget}
                onChange={(e) => setUnitTarget(parseInt(e.target.value))}
              >
                <option value={200}>{t("home.target200")}</option>
                <option value={300}>{t("home.target300")}</option>
                <option value={500}>{t("home.target500")}</option>
                <option value={0}>{t("home.targetCustom")}</option>
              </select>
            </label>
            <div className="flex gap-2">
              <Button onClick={createHome}>{t("common.save")}</Button>
              <Button variant="ghost" onClick={() => setCreating(false)}>
                {t("common.cancel")}
              </Button>
            </div>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
