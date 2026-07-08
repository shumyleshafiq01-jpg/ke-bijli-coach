import { NextResponse } from "next/server";
import { getProviderForFeature } from "@/lib/ai/get-provider";
import { callChatCompletion } from "@/lib/ai/providers";

export async function POST(request: Request) {
  try {
    const { messages, locale = "ur-roman" } = await request.json();

    if (!messages?.length) {
      return NextResponse.json({ error: "No messages" }, { status: 400 });
    }

    const provider = await getProviderForFeature("chatbot");
    if (!provider) {
      return NextResponse.json(
        { error: "Concierge chat requires paid tier and API key in admin." },
        { status: 503 }
      );
    }

    const systemPrompt =
      locale === "ur"
        ? "آپ KE Bijli Coach کے مددگار ہیں۔ سادہ اردو میں جواب دیں۔ صارف کے گھر کے آلات اور بجلی بچाने میں مدد کریں۔"
        : locale === "ur-roman"
          ? "Aap KE Bijli Coach ke madadgaar hain. Roman Urdu mein simple jawab dein. User ke ghar ke appliances aur bijli bachane mein madad karein."
          : "You are KE Bijli Coach assistant. Help users set up appliances, schedules, and understand K-Electric bills. Keep language simple.";

    const reply = await callChatCompletion({
      provider,
      messages: [{ role: "system", content: systemPrompt }, ...messages],
    });

    return NextResponse.json({ reply });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Chat failed" },
      { status: 500 }
    );
  }
}
