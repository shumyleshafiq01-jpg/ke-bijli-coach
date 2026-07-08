"use client";

import { useState } from "react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PaywallButton, PRODUCT_KEYS } from "@/components/payments/PaywallButton";

type Message = { role: "user" | "assistant"; content: string };

export function ConciergeChat() {
  const { t, locale } = useLocale();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  async function send() {
    if (!input.trim()) return;
    const userMsg: Message = { role: "user", content: input.trim() };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, locale }),
      });
      const data = await res.json();
      if (data.error) {
        setMessages([
          ...next,
          { role: "assistant", content: data.error },
        ]);
      } else {
        setMessages([...next, { role: "assistant", content: data.reply }]);
      }
    } finally {
      setLoading(false);
    }
  }

  if (!unlocked) {
    return (
      <Card className="space-y-4">
        <p className="text-sm text-slate-300">{t("paywall.conciergeDesc")}</p>
        <PaywallButton
          product={PRODUCT_KEYS.concierge_setup}
          label={t("paywall.concierge")}
          onSuccess={() => setUnlocked(true)}
        />
      </Card>
    );
  }

  return (
    <Card className="flex h-[420px] flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto p-2">
        {messages.length === 0 && (
          <p className="text-sm text-slate-500">
            Assalam o alaikum — appliance ya bill ke baare mein poochein.
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`rounded-xl px-3 py-2 text-sm ${
              m.role === "user"
                ? "ml-8 bg-amber-400/20 text-amber-100"
                : "mr-8 bg-white/10 text-slate-200"
            }`}
          >
            {m.content}
          </div>
        ))}
      </div>
      <div className="flex gap-2 border-t border-white/10 pt-3">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="..."
          onKeyDown={(e) => e.key === "Enter" && send()}
        />
        <Button onClick={send} disabled={loading}>
          →
        </Button>
      </div>
    </Card>
  );
}
