import { useCallback, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { theme } from "@/constants/Theme";
import { APPLIANCE_CATALOG, wattsToDailyUnits } from "@/src/lib/appliances/catalog";
import type { ApplianceInput } from "@/src/lib/scheduler/engine";
import { ensureDefaultHome, updateHome, type LocalHome } from "@/src/store/home-store";

export default function AppliancesTab() {
  const [home, setHome] = useState<LocalHome | null>(null);
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [watts, setWatts] = useState("");
  const [hours, setHours] = useState("8");

  const load = useCallback(async () => {
    setHome(await ensureDefaultHome());
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function save(appliances: ApplianceInput[]) {
    if (!home) return;
    await updateHome(home.id, { appliances });
    load();
  }

  function addAppliance() {
    if (!selected || !home) return;
    const cat = APPLIANCE_CATALOG.find((c) => c.id === selected);
    const item: ApplianceInput = {
      id: `${Date.now()}`,
      categoryId: selected,
      watts: parseFloat(watts) || cat?.defaultWatts || 100,
      hoursPerDay: parseFloat(hours) || 0,
      essential: cat?.essential,
    };
    save([...home.appliances, item]);
    setAdding(false);
    setSelected(null);
  }

  if (!home) return null;

  const totalDaily = home.appliances.reduce(
    (s, a) => s + wattsToDailyUnits(a.watts, a.hoursPerDay),
    0
  );

  return (
    <Screen title="Saman" subtitle={`Rozana andaza: ${totalDaily.toFixed(1)} units`}>
      <Pressable style={styles.addBtn} onPress={() => setAdding(true)}>
        <Text style={styles.addBtnText}>+ Saman add karein</Text>
      </Pressable>

      {home.appliances.length === 0 && !adding && (
        <Card>
          <Text style={styles.empty}>Abhi koi saman add nahi hua.</Text>
        </Card>
      )}

      {home.appliances.map((a) => {
        const cat = APPLIANCE_CATALOG.find((c) => c.id === a.categoryId);
        return (
          <Card key={a.id}>
            <View style={styles.row}>
              <Text style={styles.icon}>{cat?.icon ?? "⚡"}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>
                  {cat?.labels["ur-roman"] ?? a.categoryId}
                </Text>
                <Text style={styles.meta}>
                  {a.watts}W · {wattsToDailyUnits(a.watts, a.hoursPerDay).toFixed(1)} units/roz
                </Text>
              </View>
              <Pressable
                onPress={() =>
                  save(home.appliances.filter((x) => x.id !== a.id))
                }
              >
                <Text style={styles.remove}>✕</Text>
              </Pressable>
            </View>
            <Text style={styles.sliderLabel}>
              Ghante: {a.hoursPerDay}h
            </Text>
          </Card>
        );
      })}

      {adding && (
        <Card>
          <Text style={styles.section}>List se chunein</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.catalog}>
              {APPLIANCE_CATALOG.map((cat) => (
                <Pressable
                  key={cat.id}
                  style={[
                    styles.catBtn,
                    selected === cat.id && styles.catBtnActive,
                  ]}
                  onPress={() => {
                    setSelected(cat.id);
                    setWatts(String(cat.defaultWatts));
                  }}
                >
                  <Text style={styles.catIcon}>{cat.icon}</Text>
                  <Text style={styles.catLabel}>{cat.labels["ur-roman"]}</Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
          {selected && (
            <View style={styles.fields}>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={watts}
                onChangeText={setWatts}
                placeholder="Watts"
                placeholderTextColor={theme.muted}
              />
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={hours}
                onChangeText={setHours}
                placeholder="Ghante/roz"
                placeholderTextColor={theme.muted}
              />
            </View>
          )}
          <View style={styles.row}>
            <Pressable
              style={[styles.btn, !selected && { opacity: 0.5 }]}
              onPress={addAppliance}
              disabled={!selected}
            >
              <Text style={styles.btnText}>Save</Text>
            </Pressable>
            <Pressable style={styles.btnGhost} onPress={() => setAdding(false)}>
              <Text style={styles.btnGhostText}>Cancel</Text>
            </Pressable>
          </View>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  addBtn: {
    backgroundColor: theme.amber,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  addBtnText: { color: "#0f172a", fontWeight: "700", fontSize: 15 },
  empty: { color: theme.muted, textAlign: "center" },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: { fontSize: 28 },
  name: { fontSize: 16, fontWeight: "600", color: theme.text },
  meta: { fontSize: 12, color: theme.muted, marginTop: 2 },
  remove: { color: theme.red, fontSize: 18, padding: 8 },
  sliderLabel: { fontSize: 12, color: theme.muted, marginTop: 8 },
  section: { fontSize: 14, fontWeight: "600", color: theme.text, marginBottom: 12 },
  catalog: { flexDirection: "row", gap: 8, paddingBottom: 8 },
  catBtn: {
    width: 72,
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    alignItems: "center",
  },
  catBtnActive: { borderColor: theme.amber, backgroundColor: "rgba(251,191,36,0.1)" },
  catIcon: { fontSize: 24 },
  catLabel: { fontSize: 10, color: theme.muted, marginTop: 4, textAlign: "center" },
  fields: { flexDirection: "row", gap: 8, marginTop: 12 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    padding: 12,
    color: theme.text,
  },
  btn: {
    flex: 1,
    backgroundColor: theme.amber,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  btnText: { color: "#0f172a", fontWeight: "700" },
  btnGhost: { flex: 1, padding: 12, alignItems: "center" },
  btnGhostText: { color: theme.muted },
});
