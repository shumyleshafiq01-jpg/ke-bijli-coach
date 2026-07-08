import { NextResponse } from "next/server";
import { parseKeBillText } from "@/lib/ke/bill-parser";

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    let text = "";

    if (file.type === "application/pdf") {
      // PDF text extraction — extend with pdf-parse later
      text = await file.text().catch(() => "");
    } else {
      const buffer = Buffer.from(await file.arrayBuffer());
      text = buffer.toString("utf8");

      // If binary image, OCR would run here (Tesseract/cloud). For MVP return manual prompt.
      if (text.length < 20 || /[\x00-\x08]/.test(text.slice(0, 100))) {
        // Simulated demo parse for development — replace with real OCR
        return NextResponse.json({
          billingStart: "01/06/2026",
          billingEnd: "30/06/2026",
          previousReading: 12500,
          unitsConsumed: 285,
          confidence: 40,
          note: "Image OCR pending — enter readings manually or use concierge tier.",
        });
      }
    }

    const parsed = parseKeBillText(text);
    return NextResponse.json(parsed);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Parse failed" },
      { status: 500 }
    );
  }
}
