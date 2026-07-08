import { NextResponse } from "next/server";
import { getProviderForFeature } from "@/lib/ai/get-provider";
import { callVisionScan } from "@/lib/ai/providers";

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const files = form.getAll("images") as File[];
    const userId = form.get("userId") as string | null;

    if (!files.length) {
      return NextResponse.json({ error: "No images" }, { status: 400 });
    }

    const provider = await getProviderForFeature("ai_scan");
    if (!provider) {
      return NextResponse.json(
        { error: "AI not configured. Buy scan pack after admin adds API key." },
        { status: 503 }
      );
    }

    const results = [];
    for (const file of files.slice(0, 5)) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const base64 = buffer.toString("base64");
      const text = await callVisionScan({
        provider,
        imageBase64: base64,
        mimeType: file.type || "image/jpeg",
        prompt: `Identify this electric appliance from label/barcode photo. Return JSON only: {"name":"","watts":0,"volts":0,"amps":0,"category":""}. If watts not visible, calculate from V×A. Categories: ac, fridge, fan, tv, cpu, laptop, microwave, kettle, iron, bulb, other.`,
      });

      try {
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) results.push(JSON.parse(jsonMatch[0]));
      } catch {
        results.push({ raw: text });
      }
    }

    return NextResponse.json({
      appliances: results,
      userId,
      triesUsed: 1,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Scan failed" },
      { status: 500 }
    );
  }
}
