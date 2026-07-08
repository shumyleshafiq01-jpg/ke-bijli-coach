"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Shield, Key, DollarSign, Users } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { Card } from "@/components/ui/Card";
import type { Locale } from "@/lib/i18n/config";

export default function AdminPage() {
  const { t, locale } = useLocale();
  const params = useParams();
  const loc = (params.locale as Locale) || locale;

  const links = [
    {
      href: `/${loc}/admin/providers`,
      icon: Key,
      title: "API Providers",
      desc: "Anthropic, Gemini, GPT, DeepSeek, OpenRouter — keys & routing",
    },
    {
      href: `/${loc}/admin/pricing`,
      icon: DollarSign,
      title: "Pricing",
      desc: "Rs 50 sub, Rs 50 bill parse, Rs 100 AI scan, Rs 299 concierge",
    },
    {
      href: `/${loc}/admin/users`,
      icon: Users,
      title: "Users & payments",
      desc: "Approve manual payments, grant concierge",
    },
  ];

  return (
    <div className="min-h-screen bg-grid px-4 py-8">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="flex items-center gap-3">
          <Shield className="h-8 w-8 text-violet-400" />
          <div>
            <h1 className="text-2xl font-bold text-white">{t("nav.admin")}</h1>
            <p className="text-sm text-slate-400">NeuroGrid — KE Bijli Coach control room</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {links.map(({ href, icon: Icon, title, desc }) => (
            <Link key={href} href={href}>
              <Card className="h-full transition hover:border-violet-400/40">
                <Icon className="mb-2 h-6 w-6 text-violet-400" />
                <h3 className="font-semibold text-white">{title}</h3>
                <p className="mt-1 text-xs text-slate-500">{desc}</p>
              </Card>
            </Link>
          ))}
        </div>

        <Link href={`/${loc}/dashboard`} className="text-sm text-slate-400 hover:text-white">
          ← {t("nav.dashboard")}
        </Link>
      </div>
    </div>
  );
}
