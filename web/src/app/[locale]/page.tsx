import Link from "next/link";
import { notFound } from "next/navigation";
import { locales, localeLabels, type Locale } from "@/lib/i18n/config";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";
import { Card } from "@/components/ui/Card";
import { DEFAULT_PRICING } from "@/lib/payments/products";

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!locales.includes(raw as Locale)) notFound();
  const locale = raw as Locale;
  const dict = await getDictionary(locale);

  const features = [
    {
      icon: "🔌",
      title: t(dict, "landing.feature1Title"),
      desc: t(dict, "landing.feature1Desc"),
    },
    {
      icon: "📅",
      title: t(dict, "landing.feature2Title"),
      desc: t(dict, "landing.feature2Desc"),
    },
    {
      icon: "🧾",
      title: t(dict, "landing.feature3Title"),
      desc: t(dict, "landing.feature3Desc"),
    },
  ];

  return (
    <div className="min-h-screen bg-grid">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2 font-bold text-white">
            <span className="text-2xl">⚡</span>
            {t(dict, "brand.name")}
          </div>
          <div className="flex items-center gap-3">
            <div className="flex gap-1 rounded-full bg-white/10 p-1 text-xs">
              {locales.map((loc) => (
                <Link
                  key={loc}
                  href={`/${loc}`}
                  className={`rounded-full px-3 py-1 transition ${
                    loc === locale
                      ? "bg-amber-400 font-semibold text-slate-900"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {localeLabels[loc]}
                </Link>
              ))}
            </div>
            <Link
              href={`/${locale}/auth`}
              className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              {t(dict, "nav.signIn")}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-16">
        <div className="text-center">
          <p className="mb-4 text-sm font-medium uppercase tracking-widest text-amber-400/80">
            Karachi · K-Electric
          </p>
          <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl">
            {t(dict, "landing.heroTitle")}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-400">
            {t(dict, "landing.heroSubtitle")}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href={`/${locale}/auth`}
              className="inline-flex items-center justify-center rounded-xl bg-amber-400 px-6 py-3 text-base font-semibold text-slate-900 transition hover:bg-amber-300"
            >
              {t(dict, "landing.ctaStart")}
            </Link>
            <Link
              href={`/${locale}/dashboard`}
              className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-base font-semibold text-white transition hover:bg-white/20"
            >
              {t(dict, "nav.dashboard")}
            </Link>
          </div>
        </div>

        <div className="mt-20 grid gap-6 sm:grid-cols-3">
          {features.map(({ icon, title, desc }) => (
            <Card key={title}>
              <span className="mb-3 block text-3xl">{icon}</span>
              <h3 className="font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm text-slate-400">{desc}</p>
            </Card>
          ))}
        </div>

        <Card className="mt-16">
          <h2 className="text-xl font-bold text-white">
            {t(dict, "landing.pricingTitle")}
          </h2>
          <ul className="mt-4 space-y-2 text-slate-300">
            <li>✓ {t(dict, "landing.priceMonthly")}</li>
            <li>✓ {t(dict, "landing.priceBill")}</li>
            <li>✓ {t(dict, "landing.priceAi")}</li>
            <li>✓ {t(dict, "landing.priceConcierge")}</li>
          </ul>
          <p className="mt-4 text-xs text-slate-500">
            Concierge: Rs {DEFAULT_PRICING.concierge_setup} — chatbot + OCR + full setup
          </p>
        </Card>
      </main>
    </div>
  );
}
