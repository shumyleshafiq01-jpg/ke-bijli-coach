import { useCallback, useMemo, useState } from "react";
import { StyleSheet, Text } from "react-native";
import { useFocusEffect } from "expo-router";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { theme } from "@/constants/Theme";
import { generateSchedule } from "@/src/lib/scheduler/engine";
import { estimateKeBill } from "@/src/lib/ke/tariff";
import { ensureDefaultHome, type LocalHome } from "@/src/store/home-store";

export default function SchedulerTab() {
  const [home, setHome] = useState<LocalHome | null>(null);

  useFocusEffect(
    useCallback(() => {
      ensureDefaultHome().then(setHome);
    }, [])
  );

  const schedule = useMemo(
    () => (home ? generateSchedule(home.appliances, home.unitTarget) : null),
    [home]
  );

  const bill = useMemo(
    () =>
      schedule && home
        ? estimateKeBill({
            units: schedule.monthlyUnits,
            sanctionedLoadKw: home.sanctionedLoadKw,
            isProtected: home.unitTarget <= 200,
          })
        : null,
    [schedule, home]
  );

  if (!home || !schedule) return null;

  const tips = schedule.recommendations.filter((r) => r.action !== "keep");

  return (
    <Screen title="Schedule" subtitle={`Target: ${home.unitTarget} units/mah`}>
      <Card>
        <Text style={styles.label}>Rozana units</Text>
        <Text style={styles.big}>{schedule.dailyUnits}</Text>
      </Card>
      <Card>
        <Text style={styles.label}>Mahana andaza</Text>
        <Text style={[styles.big, { color: theme.amber }]}>
          {schedule.monthlyUnits}
        </Text>
        <Text style={styles.sub}>/ {home.unitTarget} units</Text>
      </Card>
      {bill && (
        <Card>
          <Text style={styles.label}>Andaza bill</Text>
          <Text style={[styles.big, { color: theme.emerald }]}>
            Rs {bill.total.toLocaleString()}
          </Text>
        </Card>
      )}

      <Card
        style={
          schedule.onTrack
            ? { borderColor: "rgba(52,211,153,0.3)" }
            : { borderColor: "rgba(251,191,36,0.3)" }
        }
      >
        <Text style={styles.status}>
          {schedule.onTrack
            ? `✅ ${home.unitTarget} units ke liye theek`
            : "⚠️ Budget se zyada — neeche tips dekhein"}
        </Text>
        <Text style={styles.sub}>
          Daily target: {schedule.dailyTarget} units
        </Text>
      </Card>

      {tips.length === 0 ? (
        <Card>
          <Text style={styles.ok}>✅ Schedule theek lag raha hai.</Text>
        </Card>
      ) : (
        tips.map((rec) => (
          <Card key={rec.applianceId}>
            <Text style={styles.tipTitle}>💡 {rec.label}</Text>
            <Text style={styles.tipBody}>
              {rec.action === "cap_minutes"
                ? `Roz zyada se zyada ${Math.round(rec.suggestedHours * 60)} minute`
                : rec.categoryId === "ac"
                  ? `AC roz ${Math.round((rec.currentHours - rec.suggestedHours) * 10) / 10} ghante kam`
                  : `${Math.round((rec.currentHours - rec.suggestedHours) * 10) / 10} ghante kam chalayein`}
            </Text>
          </Card>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 11, color: theme.muted, textTransform: "uppercase" },
  big: { fontSize: 32, fontWeight: "700", color: theme.text, marginTop: 4 },
  sub: { fontSize: 13, color: theme.muted, marginTop: 4 },
  status: { fontSize: 15, fontWeight: "600", color: theme.text },
  ok: { color: theme.muted, textAlign: "center" },
  tipTitle: { fontSize: 16, fontWeight: "600", color: theme.text },
  tipBody: { fontSize: 14, color: theme.muted, marginTop: 4 },
});
