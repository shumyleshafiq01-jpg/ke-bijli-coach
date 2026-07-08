export type AiProviderType =
  | "anthropic"
  | "openai"
  | "gemini"
  | "deepseek"
  | "openrouter"
  | "manus"
  | "cursor"
  | "custom";

export type AiFeature = "ai_scan" | "chatbot" | "bill_ocr_cloud" | "concierge";

export type ApiProvider = {
  id: string;
  name: string;
  provider_type: AiProviderType;
  api_key_encrypted: string;
  base_url?: string | null;
  default_model?: string | null;
  is_enabled: boolean;
  priority: number;
};

const DEFAULT_MODELS: Record<AiProviderType, string> = {
  anthropic: "claude-sonnet-4-20250514",
  openai: "gpt-4o-mini",
  gemini: "gemini-2.0-flash",
  deepseek: "deepseek-chat",
  openrouter: "anthropic/claude-3.5-sonnet",
  manus: "manus-1",
  cursor: "gpt-4o",
  custom: "default",
};

const DEFAULT_BASE_URLS: Partial<Record<AiProviderType, string>> = {
  anthropic: "https://api.anthropic.com/v1",
  openai: "https://api.openai.com/v1",
  gemini: "https://generativelanguage.googleapis.com/v1beta",
  deepseek: "https://api.deepseek.com/v1",
  openrouter: "https://openrouter.ai/api/v1",
};

export function resolveBaseUrl(provider: ApiProvider): string {
  if (provider.base_url) return provider.base_url;
  return DEFAULT_BASE_URLS[provider.provider_type] ?? "https://openrouter.ai/api/v1";
}

export function resolveModel(provider: ApiProvider): string {
  return provider.default_model ?? DEFAULT_MODELS[provider.provider_type];
}

export async function callChatCompletion(params: {
  provider: ApiProvider;
  messages: { role: "system" | "user" | "assistant"; content: string }[];
  maxTokens?: number;
}): Promise<string> {
  const { provider, messages, maxTokens = 2048 } = params;
  const apiKey = provider.api_key_encrypted;
  const model = resolveModel(provider);
  const base = resolveBaseUrl(provider);

  if (provider.provider_type === "anthropic") {
    const system = messages.find((m) => m.role === "system")?.content ?? "";
    const rest = messages.filter((m) => m.role !== "system");
    const res = await fetch(`${base}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens,
        system,
        messages: rest.map((m) => ({ role: m.role, content: m.content })),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message ?? "Anthropic error");
    return data.content?.[0]?.text ?? "";
  }

  if (provider.provider_type === "gemini") {
    const prompt = messages.map((m) => `${m.role}: ${m.content}`).join("\n");
    const res = await fetch(
      `${base}/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message ?? "Gemini error");
    return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  }

  // OpenAI-compatible: openai, deepseek, openrouter, custom
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages, max_tokens: maxTokens }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message ?? "AI provider error");
  return data.choices?.[0]?.message?.content ?? "";
}

export async function callVisionScan(params: {
  provider: ApiProvider;
  imageBase64: string;
  mimeType: string;
  prompt: string;
}): Promise<string> {
  const { provider, imageBase64, mimeType, prompt } = params;
  const apiKey = provider.api_key_encrypted;
  const model = resolveModel(provider);

  if (provider.provider_type === "openai" || provider.provider_type === "openrouter") {
    const base = resolveBaseUrl(provider);
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model.includes("gpt") ? model : "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              {
                type: "image_url",
                image_url: { url: `data:${mimeType};base64,${imageBase64}` },
              },
            ],
          },
        ],
        max_tokens: 1024,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message ?? "Vision error");
    return data.choices?.[0]?.message?.content ?? "";
  }

  if (provider.provider_type === "gemini") {
    const base = resolveBaseUrl(provider);
    const res = await fetch(
      `${base}/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType, data: imageBase64 } },
              ],
            },
          ],
        }),
      }
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message ?? "Gemini vision error");
    return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  }

  // Fallback: describe via chat without vision
  return callChatCompletion({
    provider,
    messages: [
      {
        role: "system",
        content: "Extract appliance wattage from user description. Return JSON array.",
      },
      { role: "user", content: prompt },
    ],
  });
}
