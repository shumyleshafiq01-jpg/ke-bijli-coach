"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useLocale } from "@/components/providers/LocaleProvider";
import { Card } from "@/components/ui/Card";
import type { Locale } from "@/lib/i18n/config";

export default function AdminUsersPage() {
  const { locale } = useLocale();
  const params = useParams();
  const loc = (params.locale as Locale) || locale;

  return (
    <div className="min-h-screen bg-grid px-4 py-8">
      <div className="mx-auto max-w-lg space-y-6">
        <Link href={`/${loc}/admin`} className="text-sm text-slate-400">
          ← Admin
        </Link>
        <h1 className="text-2xl font-bold text-white">Users & payments</h1>
        <Card>
          <p className="text-sm text-slate-400">
            Connect Supabase to list users and approve manual JazzCash/EasyPaisa
            payments. Mark payment as paid to unlock subscription, AI credits, or
            concierge tier.
          </p>
        </Card>
      </div>
    </div>
  );
}
