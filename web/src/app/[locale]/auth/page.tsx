"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Zap } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { signInLocalDemo } from "@/lib/store/local";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import type { Locale } from "@/lib/i18n/config";

export default function AuthPage() {
  const { t, locale } = useLocale();
  const router = useRouter();
  const params = useParams();
  const loc = (params.locale as Locale) || locale;
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function signInGoogle() {
    const supabase = createClient();
    if (!supabase) {
      signInLocalDemo("demo@kebijli.local", loc);
      router.push(`/${loc}/dashboard`);
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback?next=/${loc}/dashboard`,
      },
    });
    if (error) setMessage(error.message);
    setLoading(false);
  }

  async function sendOtp() {
    const supabase = createClient();
    if (!supabase) {
      signInLocalDemo(email || "demo@kebijli.local", loc);
      router.push(`/${loc}/dashboard`);
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/api/auth/callback` },
    });
    setLoading(false);
    if (error) setMessage(error.message);
    else {
      setStep("code");
      setMessage(t("auth.checkEmail"));
    }
  }

  async function verifyOtp() {
    const supabase = createClient();
    if (!supabase) return;
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: "email",
    });
    setLoading(false);
    if (error) setMessage(error.message);
    else router.push(`/${loc}/dashboard`);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-grid px-4">
      <Card className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link href={`/${loc}`} className="inline-flex items-center gap-2 font-bold text-white">
            <Zap className="h-5 w-5 text-amber-400" />
            KE Bijli Coach
          </Link>
          <h1 className="mt-4 text-xl font-bold text-white">{t("auth.title")}</h1>
        </div>

        <Button className="w-full" onClick={signInGoogle} disabled={loading}>
          {t("auth.google")}
        </Button>

        <div className="relative text-center text-xs text-slate-500">
          <span className="bg-ink-card px-2">or email</span>
          <div className="absolute inset-x-0 top-1/2 -z-10 border-t border-white/10" />
        </div>

        {step === "email" ? (
          <>
            <Input
              label={t("auth.emailLabel")}
              type="email"
              placeholder={t("auth.emailPlaceholder")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button className="w-full" onClick={sendOtp} disabled={loading || !email}>
              {t("auth.sendCode")}
            </Button>
          </>
        ) : (
          <>
            <Input
              label={t("auth.codeLabel")}
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <Button className="w-full" onClick={verifyOtp} disabled={loading}>
              {t("auth.verifyCode")}
            </Button>
          </>
        )}

        {!isSupabaseConfigured() && (
          <p className="rounded-lg bg-amber-400/10 p-3 text-xs text-amber-200">
            Demo mode: Supabase not configured. Sign in uses local storage.
          </p>
        )}

        {message && <p className="text-sm text-slate-400">{message}</p>}
      </Card>
    </div>
  );
}
