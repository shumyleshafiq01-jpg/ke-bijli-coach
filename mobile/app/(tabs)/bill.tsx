import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect } from "expo-router";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { theme } from "@/constants/Theme";
import { API_URL } from "@/src/config";
import { parseDateFlexible } from "@/src/lib/ke/bill-parser";
import { estimateKeBill } from "@/src/lib/ke/tariff";
import { projectBillCycle } from "@/src/lib/scheduler/engine";
import { ensureDefaultHome, type LocalHome } from "@/src/store/home-store";

type ParsedBill = {
  billingStart?: string;
  billingEnd?: string;
  previousReading?: number;
  unitsConsumed?: number;
  confidence?: number;
};

export default function BillTab() {
  const [home, setHome] = useState<LocalHome | null>(null);
  const [parsed, setParsed] = useState<ParsedBill | null>(null);
  const [meterReading, setMeterReading] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useFocusEffect(
    useCallback(() => {
      ensureDefaultHome().then(setHome);
    }, [])
  );

  async function pickBill() {
    setError("");
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setError("Camera permission chahiye bill scan ke liye.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      allowsEditing: false,
    });

    if (result.canceled || !result.assets[0]) return;

    setLoading(true);
    try {
      const asset = result.assets[0];
      const form = new FormData();
      form.append("file", {
        uri: asset.uri,
        name: "bill.jpg",
        type: "image/jpeg",
      } as unknown as Blob);

      const res = await fetch(`${API_URL}/api/bill/parse`, {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Parse failed");
      setParsed(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  async function pickGallery() {
    setError("");
    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.8,
      mediaTypes: ["images"],
    });
    if (result.canceled || !result.assets[0]) return;

    setLoading(true);
    try {
      const asset = result.assets[0];
      const form = new FormData();
      form.append("file", {
        uri: asset.uri,
        name: "bill.jpg",
        type: asset.mimeType ?? "image/jpeg",
      } as unknown as Blob);

      const res = await fetch(`${API_URL}/api/bill/parse`, {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Parse failed");
      setParsed(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  const projection =
    parsed?.billingStart &&
    parsed?.billingEnd &&
    parsed.previousReading !== undefined &&
    meterReading &&
    home
      ? projectBillCycle({
          billingStart: parseDateFlexible(parsed.billingStart) ?? new Date(),
          billingEnd: parseDateFlexible(parsed.billingEnd) ?? new Date(),
          previousReading: parsed.previousReading,
          currentReading: parseFloat(meterReading),
          protectedLimit: home.unitTarget,
        })
      : null;

  const billEst =
    projection && home
      ? estimateKeBill({
          units: projection.projectedTotal,
          sanctionedLoadKw: home.sanctionedLoadKw,
          isProtected: home.unitTarget <= 200,
        })
      : null;

  return (
    <Screen title="Bill Tracker" subtitle="Pichla bill scan karein, meter reading daalein">
      <Card>
        <Text style={styles.label}>Bill photo</Text>
        <View style={styles.row}>
          <Pressable style={styles.btn} onPress={pickBill}>
            <Text style={styles.btnText}>📷 Camera</Text>
          </Pressable>
          <Pressable style={styles.btnSecondary} onPress={pickGallery}>
            <Text style={styles.btnSecondaryText}>🖼 Gallery</Text>
          </Pressable>
        </View>
        {loading && <ActivityIndicator color={theme.amber} style={{ marginTop: 12 }} />}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {parsed && (
          <View style={styles.parsed}>
            {parsed.billingStart && parsed.billingEnd && (
              <Text style={styles.parsedText}>
                Period: {parsed.billingStart} → {parsed.billingEnd}
              </Text>
            )}
            {parsed.previousReading !== undefined && (
              <Text style={styles.parsedText}>
                Previous reading: {parsed.previousReading}
              </Text>
            )}
            {parsed.confidence !== undefined && (
              <Text style={styles.confidence}>Confidence: {parsed.confidence}%</Text>
            )}
          </View>
        )}
      </Card>

      <Card>
        <Text style={styles.label}>Aaj ki meter reading</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={meterReading}
          onChangeText={setMeterReading}
          placeholder="Sirf numbers"
          placeholderTextColor={theme.muted}
        />
      </Card>

      {projection && (
        <Card>
          <Text style={styles.label}>Ab tak units</Text>
          <Text style={styles.big}>{projection.unitsUsedSoFar}</Text>
          <Text style={styles.sub}>
            Rozana avg: {projection.dailyAverage} · ~{projection.projectedTotal} projected
          </Text>
          {billEst && (
            <Text style={styles.billEst}>
              Andaza bill: Rs {billEst.total.toLocaleString()}
            </Text>
          )}
          {projection.losesProtected && (
            <Text style={styles.warn}>⚠️ Protected status khatam ho sakti hai!</Text>
          )}
          <Text style={styles.tip}>
            Rozana {projection.recommendedDailyMax} units se kam rakhein
          </Text>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, color: theme.muted, marginBottom: 8 },
  row: { flexDirection: "row", gap: 8 },
  btn: {
    flex: 1,
    backgroundColor: theme.amber,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  btnText: { color: "#0f172a", fontWeight: "700" },
  btnSecondary: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  btnSecondaryText: { color: theme.text, fontWeight: "600" },
  error: { color: theme.red, marginTop: 8, fontSize: 13 },
  parsed: { marginTop: 12, padding: 12, backgroundColor: "rgba(255,255,255,0.05)", borderRadius: 12 },
  parsedText: { color: theme.text, fontSize: 13, marginBottom: 4 },
  confidence: { color: theme.muted, fontSize: 11 },
  input: {
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    padding: 14,
    color: theme.text,
    fontSize: 18,
  },
  big: { fontSize: 28, fontWeight: "700", color: theme.text },
  sub: { fontSize: 13, color: theme.muted, marginTop: 4 },
  billEst: { fontSize: 15, color: theme.emerald, marginTop: 8, fontWeight: "600" },
  warn: { color: theme.red, marginTop: 8, fontWeight: "600" },
  tip: { color: theme.muted, marginTop: 8, fontSize: 13 },
});
