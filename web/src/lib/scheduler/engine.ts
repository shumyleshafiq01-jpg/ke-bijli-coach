import { getCategory } from "@/lib/appliances/catalog";

export type ApplianceInput = {
  id: string;
  categoryId: string;
  customName?: string;
  watts: number;
  hoursPerDay: number;
  essential?: boolean;
};

export type ScheduleRecommendation = {
  applianceId: string;
  categoryId: string;
  label: string;
  action: "reduce_hours" | "cap_minutes" | "keep" | "off_hours";
  currentHours: number;
  suggestedHours: number;
  savedUnitsPerDay: number;
  messageKey: "tipReduce" | "tipCap" | "tipAc";
};

export type ScheduleResult = {
  dailyUnits: number;
  monthlyUnits: number;
  targetMonthlyUnits: number;
  dailyTarget: number;
  onTrack: boolean;
  recommendations: ScheduleRecommendation[];
};

function dailyUnits(appliances: ApplianceInput[]): number {
  return appliances.reduce((sum, a) => sum + (a.watts * a.hoursPerDay) / 1000, 0);
}

function labelFor(appliance: ApplianceInput): string {
  const cat = getCategory(appliance.categoryId);
  return appliance.customName ?? cat?.labels["ur-roman"] ?? appliance.categoryId;
}

function priorityFor(appliance: ApplianceInput): number {
  const cat = getCategory(appliance.categoryId);
  if (appliance.essential || cat?.essential) return 1;
  return cat?.priority ?? 3;
}

export function generateSchedule(
  appliances: ApplianceInput[],
  monthlyTarget: number,
  daysInCycle = 30
): ScheduleResult {
  const targetDaily = monthlyTarget / daysInCycle;
  let currentDaily = dailyUnits(appliances);
  const recommendations: ScheduleRecommendation[] = [];

  if (currentDaily <= targetDaily || monthlyTarget === 0) {
    for (const a of appliances) {
      recommendations.push({
        applianceId: a.id,
        categoryId: a.categoryId,
        label: labelFor(a),
        action: "keep",
        currentHours: a.hoursPerDay,
        suggestedHours: a.hoursPerDay,
        savedUnitsPerDay: 0,
        messageKey: "tipReduce",
      });
    }
    return {
      dailyUnits: currentDaily,
      monthlyUnits: currentDaily * daysInCycle,
      targetMonthlyUnits: monthlyTarget,
      dailyTarget: targetDaily,
      onTrack: true,
      recommendations,
    };
  }

  const excessDaily = currentDaily - targetDaily;
  const sorted = [...appliances].sort((a, b) => priorityFor(b) - priorityFor(a));

  let remaining = excessDaily;

  for (const a of sorted) {
    const pri = priorityFor(a);
    if (pri <= 1 || remaining <= 0) {
      recommendations.push({
        applianceId: a.id,
        categoryId: a.categoryId,
        label: labelFor(a),
        action: "keep",
        currentHours: a.hoursPerDay,
        suggestedHours: a.hoursPerDay,
        savedUnitsPerDay: 0,
        messageKey: "tipReduce",
      });
      continue;
    }

    const maxSave = (a.watts * a.hoursPerDay) / 1000;
    const needSave = Math.min(remaining, maxSave * 0.85);

    if (a.categoryId === "iron" || a.categoryId === "kettle" || a.categoryId === "hair_dryer") {
      const currentMinutes = a.hoursPerDay * 60;
      const savedUnits = needSave;
      const savedHours = savedUnits / (a.watts / 1000);
      const newMinutes = Math.max(10, Math.round((a.hoursPerDay - savedHours) * 60));
      remaining -= (a.watts * (a.hoursPerDay - newMinutes / 60)) / 1000;
      recommendations.push({
        applianceId: a.id,
        categoryId: a.categoryId,
        label: labelFor(a),
        action: "cap_minutes",
        currentHours: a.hoursPerDay,
        suggestedHours: newMinutes / 60,
        savedUnitsPerDay: savedUnits,
        messageKey: "tipCap",
      });
      continue;
    }

    if (a.categoryId === "ac") {
      const savedHours = needSave / (a.watts / 1000);
      const newHours = Math.max(0, a.hoursPerDay - savedHours);
      remaining -= (a.watts * (a.hoursPerDay - newHours)) / 1000;
      recommendations.push({
        applianceId: a.id,
        categoryId: a.categoryId,
        label: labelFor(a),
        action: "reduce_hours",
        currentHours: a.hoursPerDay,
        suggestedHours: Math.round(newHours * 10) / 10,
        savedUnitsPerDay: needSave,
        messageKey: "tipAc",
      });
      continue;
    }

    if (pri >= 3 && a.hoursPerDay > 0) {
      const savedHours = Math.min(a.hoursPerDay, needSave / (a.watts / 1000));
      const newHours = Math.max(0, a.hoursPerDay - savedHours);
      remaining -= (a.watts * savedHours) / 1000;
      recommendations.push({
        applianceId: a.id,
        categoryId: a.categoryId,
        label: labelFor(a),
        action: "reduce_hours",
        currentHours: a.hoursPerDay,
        suggestedHours: Math.round(newHours * 10) / 10,
        savedUnitsPerDay: (a.watts * savedHours) / 1000,
        messageKey: "tipReduce",
      });
      continue;
    }

    recommendations.push({
      applianceId: a.id,
      categoryId: a.categoryId,
      label: labelFor(a),
      action: "keep",
      currentHours: a.hoursPerDay,
      suggestedHours: a.hoursPerDay,
      savedUnitsPerDay: 0,
      messageKey: "tipReduce",
    });
  }

  currentDaily = dailyUnits(
    appliances.map((a) => {
      const rec = recommendations.find((r) => r.applianceId === a.id);
      return rec ? { ...a, hoursPerDay: rec.suggestedHours } : a;
    })
  );

  return {
    dailyUnits: Math.round(currentDaily * 100) / 100,
    monthlyUnits: Math.round(currentDaily * daysInCycle * 100) / 100,
    targetMonthlyUnits: monthlyTarget,
    dailyTarget: Math.round(targetDaily * 100) / 100,
    onTrack: currentDaily <= targetDaily * 1.05,
    recommendations,
  };
}

export type BillProjection = {
  daysElapsed: number;
  daysRemaining: number;
  unitsUsedSoFar: number;
  dailyAverage: number;
  projectedTotal: number;
  losesProtected: boolean;
  recommendedDailyMax: number;
};

export function projectBillCycle(params: {
  billingStart: Date;
  billingEnd: Date;
  previousReading: number;
  currentReading: number;
  today?: Date;
  protectedLimit?: number;
}): BillProjection {
  const today = params.today ?? new Date();
  const { billingStart, billingEnd, previousReading, currentReading } = params;
  const protectedLimit = params.protectedLimit ?? 200;

  const msPerDay = 86400000;
  const daysTotal = Math.max(1, Math.ceil((billingEnd.getTime() - billingStart.getTime()) / msPerDay));
  const daysElapsed = Math.max(
    1,
    Math.ceil((today.getTime() - billingStart.getTime()) / msPerDay)
  );
  const daysRemaining = Math.max(0, daysTotal - daysElapsed);

  const unitsUsedSoFar = Math.max(0, currentReading - previousReading);
  const dailyAverage = unitsUsedSoFar / daysElapsed;
  const projectedTotal = dailyAverage * daysTotal;
  const losesProtected = projectedTotal > protectedLimit;
  const remainingBudget = Math.max(0, protectedLimit - unitsUsedSoFar);
  const recommendedDailyMax =
    daysRemaining > 0 ? remainingBudget / daysRemaining : 0;

  return {
    daysElapsed,
    daysRemaining,
    unitsUsedSoFar: Math.round(unitsUsedSoFar * 100) / 100,
    dailyAverage: Math.round(dailyAverage * 100) / 100,
    projectedTotal: Math.round(projectedTotal * 100) / 100,
    losesProtected,
    recommendedDailyMax: Math.round(recommendedDailyMax * 100) / 100,
  };
}
