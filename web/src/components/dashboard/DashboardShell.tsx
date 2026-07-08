"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Zap, Home, Plug, Calendar, Receipt, Settings, Shield } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import type { Locale } from "@/lib/i18n/config";

export function DashboardShell({
  locale,
  homeId,
  children,
  isAdmin,
}: {
  locale: Locale;
  homeId?: string;
  children: React.ReactNode;
  isAdmin?: boolean;
}) {
  const { t } = useLocale();
  const pathname = usePathname();
  const base = `/${locale}/dashboard`;
  const homeBase = homeId ? `${base}/homes/${homeId}` : base;

  const links = homeId
    ? [
        { href: base, icon: Home, label: t("nav.home") },
        { href: `${homeBase}/appliances`, icon: Plug, label: t("nav.appliances") },
        { href: `${homeBase}/scheduler`, icon: Calendar, label: t("nav.scheduler") },
        { href: `${homeBase}/bill`, icon: Receipt, label: t("nav.bill") },
      ]
    : [{ href: base, icon: Home, label: t("nav.home") }];

  return (
    <div className="min-h-screen bg-grid">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link href={`/${locale}`} className="flex items-center gap-2 font-bold text-white">
            <Zap className="h-5 w-5 text-amber-400" />
            KE Bijli Coach
          </Link>
          <LocaleSwitcher current={locale} />
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6">
        <aside className="hidden w-56 shrink-0 md:block">
          <nav className="space-y-1">
            {links.map(({ href, icon: Icon, label }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                    active
                      ? "bg-amber-400/15 text-amber-300"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
            {isAdmin && (
              <Link
                href={`/${locale}/admin`}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-violet-300 hover:bg-white/5"
              >
                <Shield className="h-4 w-4" />
                {t("nav.admin")}
              </Link>
            )}
            <Link
              href={`/${locale}/dashboard/settings`}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-400 hover:bg-white/5 hover:text-white"
            >
              <Settings className="h-4 w-4" />
              {t("nav.settings")}
            </Link>
          </nav>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
