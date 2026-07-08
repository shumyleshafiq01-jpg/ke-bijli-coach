export type ApplianceCategory = {
  id: string;
  icon: string;
  defaultWatts: number;
  priority: number; // lower = cut last (1 = never cut)
  essential?: boolean;
  labels: { en: string; ur: string; "ur-roman": string };
  variants?: { id: string; label: string; watts: number }[];
};

export const APPLIANCE_CATALOG: ApplianceCategory[] = [
  {
    id: "fridge",
    icon: "🧊",
    defaultWatts: 150,
    priority: 1,
    essential: true,
    labels: { en: "Refrigerator / Fridge", ur: "فریج", "ur-roman": "Fridge" },
    variants: [
      { id: "small", label: "Small", watts: 100 },
      { id: "medium", label: "Medium", watts: 150 },
      { id: "large", label: "Large / double door", watts: 250 },
    ],
  },
  {
    id: "ac",
    icon: "❄️",
    defaultWatts: 1800,
    priority: 5,
    labels: { en: "Air Conditioner (AC)", ur: "AC", "ur-roman": "AC" },
    variants: [
      { id: "1ton", label: "1 Ton", watts: 1200 },
      { id: "1.5ton", label: "1.5 Ton", watts: 1800 },
      { id: "2ton", label: "2 Ton", watts: 2400 },
    ],
  },
  {
    id: "fan",
    icon: "🌀",
    defaultWatts: 75,
    priority: 3,
    labels: { en: "Ceiling / Pedestal Fan", ur: "پنکھا", "ur-roman": "Pankha" },
  },
  {
    id: "tv",
    icon: "📺",
    defaultWatts: 80,
    priority: 3,
    labels: { en: "LED / LCD TV", ur: "TV", "ur-roman": "TV" },
    variants: [
      { id: "32", label: "32 inch", watts: 50 },
      { id: "43", label: "43 inch", watts: 80 },
      { id: "55", label: "55 inch+", watts: 120 },
    ],
  },
  {
    id: "cpu",
    icon: "🖥️",
    defaultWatts: 200,
    priority: 3,
    labels: { en: "Desktop PC / CPU", ur: "CPU", "ur-roman": "CPU" },
  },
  {
    id: "laptop",
    icon: "💻",
    defaultWatts: 65,
    priority: 3,
    labels: { en: "Laptop with adapter", ur: "لیپ ٹاپ", "ur-roman": "Laptop" },
  },
  {
    id: "mobile_charger",
    icon: "🔌",
    defaultWatts: 15,
    priority: 2,
    labels: { en: "Mobile charger", ur: "موبائل چارجر", "ur-roman": "Mobile charger" },
  },
  {
    id: "microwave",
    icon: "📻",
    defaultWatts: 1200,
    priority: 4,
    labels: { en: "Microwave oven", ur: "مائیکروویو", "ur-roman": "Microwave" },
  },
  {
    id: "kettle",
    icon: "☕",
    defaultWatts: 1500,
    priority: 4,
    labels: { en: "Electric kettle", ur: "کیتلی", "ur-roman": "Kettle" },
  },
  {
    id: "iron",
    icon: "👔",
    defaultWatts: 1000,
    priority: 4,
    labels: { en: "Electric iron", ur: "استری", "ur-roman": "Iron" },
  },
  {
    id: "washing_machine",
    icon: "🧺",
    defaultWatts: 500,
    priority: 6,
    labels: { en: "Washing machine", ur: "وashing machine", "ur-roman": "Washing machine" },
  },
  {
    id: "dispenser",
    icon: "💧",
    defaultWatts: 100,
    priority: 2,
    labels: { en: "Water dispenser", ur: "ڈispenser", "ur-roman": "Dispenser" },
  },
  {
    id: "bulb",
    icon: "💡",
    defaultWatts: 15,
    priority: 3,
    labels: { en: "Bulb / tube light", ur: "بلب", "ur-roman": "Bulb" },
    variants: [
      { id: "led9", label: "9W LED", watts: 9 },
      { id: "led15", label: "15W LED", watts: 15 },
      { id: "tube", label: "Tube 40W", watts: 40 },
    ],
  },
  {
    id: "led_strip",
    icon: "✨",
    defaultWatts: 30,
    priority: 3,
    labels: { en: "LED strip lights", ur: "LED strip", "ur-roman": "LED strip" },
  },
  {
    id: "hair_dryer",
    icon: "💇",
    defaultWatts: 1500,
    priority: 4,
    labels: { en: "Hair dryer", ur: "ہیئر ڈرائر", "ur-roman": "Hair dryer" },
  },
  {
    id: "straightener",
    icon: "💆",
    defaultWatts: 100,
    priority: 4,
    labels: { en: "Hair straightener", ur: "straightener", "ur-roman": "Straightener" },
  },
  {
    id: "speaker",
    icon: "🔊",
    defaultWatts: 50,
    priority: 3,
    labels: { en: "Speaker / woofer set", ur: "speaker", "ur-roman": "Speaker" },
  },
  {
    id: "ups",
    icon: "🔋",
    defaultWatts: 50,
    priority: 2,
    labels: { en: "UPS / Inverter (idle)", ur: "UPS", "ur-roman": "UPS" },
    variants: [
      { id: "idle", label: "Idle only", watts: 30 },
      { id: "1kva", label: "1 KVA + load", watts: 200 },
    ],
  },
  {
    id: "stove",
    icon: "🍳",
    defaultWatts: 2000,
    priority: 4,
    labels: { en: "Electric stove", ur: "الیکٹرک چولہا", "ur-roman": "Electric stove" },
  },
];

export function getCategory(id: string): ApplianceCategory | undefined {
  return APPLIANCE_CATALOG.find((c) => c.id === id);
}

export function wattsToDailyUnits(watts: number, hoursPerDay: number): number {
  return (watts * hoursPerDay) / 1000;
}

export function wattsToMonthlyUnits(
  watts: number,
  hoursPerDay: number,
  days = 30
): number {
  return wattsToDailyUnits(watts, hoursPerDay) * days;
}

/** Parse label text: 220V 2.5A, 1500W, 1.5kW */
export function parseWattsFromLabel(text: string): number | null {
  const normalized = text.replace(/\s+/g, " ").toUpperCase();

  const kwMatch = normalized.match(/(\d+(?:\.\d+)?)\s*KW/);
  if (kwMatch) return parseFloat(kwMatch[1]) * 1000;

  const wMatch = normalized.match(/(\d+(?:\.\d+)?)\s*W(?:ATTS?)?/);
  if (wMatch) return parseFloat(wMatch[1]);

  const vaMatch = normalized.match(/(\d+(?:\.\d+)?)\s*V[^0-9]*(\d+(?:\.\d+)?)\s*A/);
  if (vaMatch) {
    const volts = parseFloat(vaMatch[1]);
    const amps = parseFloat(vaMatch[2]);
    return Math.round(volts * amps * 0.9);
  }

  return null;
}

export function calcVoltsAmpsWatts(volts: number, amps: number, pf = 0.9): number {
  return Math.round(volts * amps * pf);
}
