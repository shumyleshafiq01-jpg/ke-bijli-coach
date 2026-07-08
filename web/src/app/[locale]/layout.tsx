import { notFound } from "next/navigation";
import { locales, localeDir, type Locale } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!locales.includes(raw as Locale)) notFound();
  const locale = raw as Locale;

  return (
    <div lang={locale === "ur" ? "ur" : "en"} dir={localeDir[locale]}>
      {children}
    </div>
  );
}
