"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, localeLabels, type Locale } from "@/lib/i18n/config";

export function LocaleSwitcher({ current }: { current: Locale }) {
  const pathname = usePathname();

  function hrefFor(locale: Locale) {
    const segments = pathname.split("/");
    if (locales.includes(segments[1] as Locale)) {
      segments[1] = locale;
      return segments.join("/") || `/${locale}`;
    }
    return `/${locale}${pathname}`;
  }

  return (
    <div className="flex gap-1 rounded-full bg-white/10 p-1 text-xs">
      {locales.map((locale) => (
        <Link
          key={locale}
          href={hrefFor(locale)}
          className={`rounded-full px-3 py-1 transition ${
            locale === current
              ? "bg-amber-400 font-semibold text-slate-900"
              : "text-slate-300 hover:text-white"
          }`}
        >
          {localeLabels[locale]}
        </Link>
      ))}
    </div>
  );
}
