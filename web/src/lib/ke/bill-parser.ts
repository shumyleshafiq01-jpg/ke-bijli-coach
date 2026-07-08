export type ParsedKeBill = {
  billingStart?: string;
  billingEnd?: string;
  previousReading?: number;
  currentReading?: number;
  unitsConsumed?: number;
  consumerNumber?: string;
  amountPayable?: number;
  confidence: number;
  rawMatches: string[];
};

/** Local regex-based KE bill parser — train/extend with more patterns */
export function parseKeBillText(text: string): ParsedKeBill {
  const normalized = text.replace(/\r/g, "\n");
  const rawMatches: string[] = [];
  let confidence = 0;

  const result: ParsedKeBill = { confidence: 0, rawMatches };

  // Billing period: 01-MAR-2026 to 31-MAR-2026 or 01/03/2026 - 31/03/2026
  const periodMatch =
    normalized.match(
      /(\d{1,2}[-/]\w{3,9}[-/]\d{2,4}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\s*(?:to|TO|-–)\s*(\d{1,2}[-/]\w{3,9}[-/]\d{2,4}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/i
    ) ??
    normalized.match(
      /Billing Period[:\s]*(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\s*(?:to|-)\s*(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/i
    );

  if (periodMatch) {
    result.billingStart = periodMatch[1];
    result.billingEnd = periodMatch[2];
    rawMatches.push(periodMatch[0]);
    confidence += 25;
  }

  // Units consumed
  const unitsMatch =
    normalized.match(/(?:Units Consumed|UNITS CONSUMED|Total Units|KWH)[:\s]*([\d,]+(?:\.\d+)?)/i) ??
    normalized.match(/([\d,]+(?:\.\d+)?)\s*(?:KWH|kWh|Units)/i);

  if (unitsMatch) {
    result.unitsConsumed = parseFloat(unitsMatch[1].replace(/,/g, ""));
    rawMatches.push(unitsMatch[0]);
    confidence += 30;
  }

  // Meter readings
  const readingMatch = normalized.match(
    /(?:Present Reading|Current Reading|PRESENT)[:\s]*([\d,]+(?:\.\d+)?)/i
  );
  const prevReadingMatch = normalized.match(
    /(?:Previous Reading|PREVIOUS)[:\s]*([\d,]+(?:\.\d+)?)/i
  );

  if (readingMatch) {
    result.currentReading = parseFloat(readingMatch[1].replace(/,/g, ""));
    confidence += 15;
  }
  if (prevReadingMatch) {
    result.previousReading = parseFloat(prevReadingMatch[1].replace(/,/g, ""));
    confidence += 15;
  }

  // Consumer number
  const consumerMatch = normalized.match(
    /(?:Consumer No|Account No|Reference)[.:#\s]*([A-Z0-9-]{6,20})/i
  );
  if (consumerMatch) {
    result.consumerNumber = consumerMatch[1];
    confidence += 10;
  }

  // Amount payable
  const amountMatch = normalized.match(
    /(?:Amount Payable|Payable Amount|TOTAL AMOUNT)[:\s]*(?:Rs\.?|PKR)?\s*([\d,]+)/i
  );
  if (amountMatch) {
    result.amountPayable = parseFloat(amountMatch[1].replace(/,/g, ""));
    confidence += 5;
  }

  result.confidence = Math.min(100, confidence);
  result.rawMatches = rawMatches;
  return result;
}

export async function parseKeBillImage(file: File): Promise<ParsedKeBill> {
  // Browser: use Tesseract if available; server route handles OCR
  const text = await file.text().catch(() => "");
  if (text && text.length > 50) {
    return parseKeBillText(text);
  }
  return { confidence: 0, rawMatches: [], unitsConsumed: undefined };
}

export function parseDateFlexible(input: string): Date | null {
  const cleaned = input.trim();
  const dmy = cleaned.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})/);
  if (dmy) {
    const year = dmy[3].length === 2 ? 2000 + parseInt(dmy[3]) : parseInt(dmy[3]);
    return new Date(year, parseInt(dmy[2]) - 1, parseInt(dmy[1]));
  }
  const parsed = Date.parse(cleaned);
  return Number.isNaN(parsed) ? null : new Date(parsed);
}
