"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useLocale } from "@/components/providers/LocaleProvider";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { AiProviderType } from "@/lib/ai/providers";
import type { Locale } from "@/lib/i18n/config";

type Provider = {
  id: string;
  name: string;
  provider_type: AiProviderType;
  api_key_encrypted: string;
  base_url?: string;
  default_model?: string;
  is_enabled: boolean;
  priority: number;
};

type Routing = {
  feature: string;
  provider_id: string | null;
  fallback_provider_id: string | null;
};

const PROVIDER_TYPES: AiProviderType[] = [
  "anthropic",
  "openai",
  "gemini",
  "deepseek",
  "openrouter",
  "manus",
  "cursor",
  "custom",
];

const FEATURES = ["ai_scan", "chatbot", "bill_ocr_cloud", "concierge"];

export default function AdminProvidersPage() {
  const { locale } = useLocale();
  const params = useParams();
  const loc = (params.locale as Locale) || locale;
  const [providers, setProviders] = useState<Provider[]>([]);
  const [routing, setRouting] = useState<Routing[]>([]);
  const [form, setForm] = useState({
    name: "",
    provider_type: "gemini" as AiProviderType,
    api_key: "",
    base_url: "",
    default_model: "",
    priority: 0,
  });
  const [testResult, setTestResult] = useState("");

  async function load() {
    const res = await fetch("/api/admin/providers");
    const data = await res.json();
    setProviders(data.providers ?? []);
    setRouting(data.routing ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function saveProvider() {
    await fetch("/api/admin/providers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({
      name: "",
      provider_type: "gemini",
      api_key: "",
      base_url: "",
      default_model: "",
      priority: 0,
    });
    load();
  }

  async function testProvider(id: string) {
    setTestResult("Testing…");
    const res = await fetch("/api/admin/providers/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ providerId: id }),
    });
    const data = await res.json();
    setTestResult(data.ok ? "✓ Connection OK" : `✗ ${data.error}`);
  }

  async function updateRouting(feature: string, providerId: string | null) {
    await fetch("/api/admin/providers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ feature, provider_id: providerId }),
    });
    load();
  }

  return (
    <div className="min-h-screen bg-grid px-4 py-8">
      <div className="mx-auto max-w-3xl space-y-8">
        <Link href={`/${loc}/admin`} className="text-sm text-slate-400">
          ← Admin
        </Link>
        <h1 className="text-2xl font-bold text-white">API Providers</h1>

        <Card className="space-y-4">
          <h2 className="font-semibold text-white">Add provider</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <label className="block text-sm text-slate-300">
              Type
              <select
                className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3"
                value={form.provider_type}
                onChange={(e) =>
                  setForm({ ...form, provider_type: e.target.value as AiProviderType })
                }
              >
                {PROVIDER_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <Input
              label="API Key"
              type="password"
              value={form.api_key}
              onChange={(e) => setForm({ ...form, api_key: e.target.value })}
            />
            <Input
              label="Default model"
              value={form.default_model}
              onChange={(e) => setForm({ ...form, default_model: e.target.value })}
            />
            <Input
              label="Base URL (optional)"
              value={form.base_url}
              onChange={(e) => setForm({ ...form, base_url: e.target.value })}
            />
          </div>
          <Button onClick={saveProvider}>Save provider</Button>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-semibold text-white">Saved providers</h2>
          {providers.length === 0 && (
            <p className="text-sm text-slate-500">No providers yet (using env fallback if set).</p>
          )}
          {providers.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/5 p-3"
            >
              <div>
                <p className="font-medium text-white">
                  {p.name} · {p.provider_type}
                </p>
                <p className="text-xs text-slate-500">
                  {p.default_model ?? "default model"} · key ••••
                  {p.api_key_encrypted.slice(-4)}
                </p>
              </div>
              <Button size="sm" variant="secondary" onClick={() => testProvider(p.id)}>
                Test
              </Button>
            </div>
          ))}
          {testResult && <p className="text-sm text-slate-400">{testResult}</p>}
        </Card>

        <Card className="space-y-4">
          <h2 className="font-semibold text-white">Feature routing</h2>
          {FEATURES.map((feature) => {
            const route = routing.find((r) => r.feature === feature);
            return (
              <label key={feature} className="flex items-center justify-between gap-4 text-sm">
                <span className="text-slate-300">{feature}</span>
                <select
                  className="rounded-lg border border-white/15 bg-white/5 px-3 py-2"
                  value={route?.provider_id ?? ""}
                  onChange={(e) =>
                    updateRouting(feature, e.target.value || null)
                  }
                >
                  <option value="">— none —</option>
                  {providers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
            );
          })}
        </Card>
      </div>
    </div>
  );
}
