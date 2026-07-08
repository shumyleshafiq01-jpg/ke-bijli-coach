import { useCallback, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { theme } from "@/constants/Theme";
import {
  ensureDefaultHome,
  updateHome,
  type LocalHome,
} from "@/src/store/home-store";
import { generateSchedule } from "@/src/lib/scheduler/engine";
import { estimateKeBill } from "@/src/lib/ke/tariff";

export default function HomeTab() {
  const [home, setHome] = useState<LocalHome | null>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");

  const load = useCallback(async () => {
    const h = await ensureDefaultHome();
    setHome(h);
    setName(h.name);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function saveName() {
    if (!home || !name.trim()) return;
    await updateHome(home.id, { name: name.trim() });
    setEditing(false);
    load();
  }

  if (!home) return null;

  const schedule = generateSchedule(home.appliances, home.unitTarget);
  const bill = estimateKeBill({
    units: schedule.monthlyUnits,
    sanctionedLoadKw: home.sanctionedLoadKw,
    isProtected: home.unitTarget <= 200,
  });

  return (
    <Screen
      title="KE Bijli Coach"
      subtitle="Bijli bachao. Bill samjho. 200 unit ke neeche raho."
    >
      <Card>
        <Text style={styles.label}>Ghar</Text>
        {editing ? (
          <View style={styles.row}>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholderTextColor={theme.muted}
            />
            <Pressable style={styles.btn} onPress={saveName}>
              <Text style={styles.btnText}>Save</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable onPress={() => setEditing(true)}>
            <Text style={styles.value}>{home.name} ✏️</Text>
          </Pressable>
        )}
        <Text style={styles.meta}>
          Target: {home.unitTarget || "∞"} units · {home.appliances.length} saman
        </Text>
      </Card>

      <View style={styles.stats}>
        <Card style={styles.stat}>
          <Text style={styles.statLabel}>Rozana</Text>
          <Text style={styles.statValue}>{schedule.dailyUnits}</Text>
          <Text style={styles.statUnit}>units</Text>
        </Card>
        <Card style={styles.stat}>
          <Text style={styles.statLabel}>Mahana</Text>
          <Text style={[styles.statValue, { color: theme.amber }]}>
            {schedule.monthlyUnits}
          </Text>
          <Text style={styles.statUnit}>/ {home.unitTarget}</Text>
        </Card>
        <Card style={styles.stat}>
          <Text style={styles.statLabel}>Andaza bill</Text>
          <Text style={[styles.statValue, { color: theme.emerald }]}>
            Rs {bill.total.toLocaleString()}
          </Text>
        </Card>
      </View>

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
            : "⚠️ Budget se zyada — Schedule tab dekhein"}
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, color: theme.muted, textTransform: "uppercase" },
  value: { fontSize: 20, fontWeight: "600", color: theme.text, marginTop: 4 },
  meta: { fontSize: 13, color: theme.amber, marginTop: 8 },
  row: { flexDirection: "row", gap: 8, marginTop: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    padding: 12,
    color: theme.text,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  btn: {
    backgroundColor: theme.amber,
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: "center",
  },
  btnText: { color: "#0f172a", fontWeight: "700" },
  stats: { flexDirection: "row", gap: 8 },
  stat: { flex: 1, alignItems: "center" },
  statLabel: { fontSize: 10, color: theme.muted, textTransform: "uppercase" },
  statValue: { fontSize: 22, fontWeight: "700", color: theme.text, marginTop: 4 },
  statUnit: { fontSize: 11, color: theme.muted },
  status: { fontSize: 15, color: theme.text, fontWeight: "600" },
});
