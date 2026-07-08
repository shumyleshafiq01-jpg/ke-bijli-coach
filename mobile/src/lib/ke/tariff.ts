/** K-Electric domestic tariff — NEPRA 2026 base slabs (PKR per kWh) */

export type ConsumerType = "lifeline" | "protected" | "non_protected";

export const KE_FCA_DEFAULT = 3.2; // Rs per unit — update via admin

export const KE_SLABS_PROTECTED = [
  { from: 1, to: 50, rate: 3.95 },
  { from: 51, to: 100, rate: 7.74 },
  { from: 101, to: 200, rate: 13.01 },
];

export const KE_SLABS_NON_PROTECTED = [
  { from: 1, to: 100, rate: 22.44 },
  { from: 101, to: 200, rate: 28.91 },
  { from: 201, to: 300, rate: 33.1 },
  { from: 301, to: 400, rate: 37.99 },
  { from: 401, to: 500, rate: 40.22 },
  { from: 501, to: 600, rate: 41.62 },
  { from: 601, to: 700, rate: 42.76 },
  { from: 701, to: Infinity, rate: 47.69 },
];

export function fixedChargeForLoad(sanctionedLoadKw: number): number {
  if (sanctionedLoadKw <= 2) return 200;
  if (sanctionedLoadKw <= 3) return 300;
  if (sanctionedLoadKw <= 5) return 400;
  return Math.round(sanctionedLoadKw * 135);
}

function slabCost(units: number, slabs: { from: number; to: number; rate: number }[]): number {
  let remaining = units;
  let cost = 0;
  let prevTo = 0;

  for (const slab of slabs) {
    const slabSize = slab.to === Infinity ? remaining : slab.to - prevTo;
    const inSlab = Math.min(remaining, slabSize);
    if (inSlab <= 0) break;
    cost += inSlab * slab.rate;
    remaining -= inSlab;
    prevTo = slab.to === Infinity ? prevTo + inSlab : slab.to;
    if (remaining <= 0) break;
  }

  return cost;
}

export function getConsumerType(units: number, historicallyProtected = true): ConsumerType {
  if (units <= 100) return "lifeline";
  if (units <= 200 && historicallyProtected) return "protected";
  return "non_protected";
}

export type BillEstimate = {
  energyCost: number;
  fixedCharge: number;
  gst: number;
  fca: number;
  subtotal: number;
  total: number;
  consumerType: ConsumerType;
};

export function estimateKeBill(params: {
  units: number;
  sanctionedLoadKw?: number;
  isProtected?: boolean;
  fcaPerUnit?: number;
}): BillEstimate {
  const {
    units,
    sanctionedLoadKw = 5,
    isProtected = units <= 200,
    fcaPerUnit = KE_FCA_DEFAULT,
  } = params;

  const consumerType = getConsumerType(units, isProtected);
  const slabs =
    consumerType === "non_protected" ? KE_SLABS_NON_PROTECTED : KE_SLABS_PROTECTED;

  const energyCost = slabCost(units, slabs);
  const fixedCharge = units <= 50 && consumerType === "lifeline" ? 0 : fixedChargeForLoad(sanctionedLoadKw);
  const beforeGst = energyCost + fixedCharge;
  const gst = beforeGst * 0.18;
  const fca = units * fcaPerUnit;
  const subtotal = beforeGst + gst;
  const total = subtotal + fca;

  return {
    energyCost,
    fixedCharge,
    gst: Math.round(gst),
    fca: Math.round(fca),
    subtotal: Math.round(subtotal),
    total: Math.round(total),
    consumerType,
  };
}
