import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ApplianceInput } from "../lib/scheduler/engine";

export type LocalHome = {
  id: string;
  name: string;
  address?: string;
  sanctionedLoadKw: number;
  unitTarget: number;
  appliances: ApplianceInput[];
  createdAt: string;
};

const HOMES_KEY = "ke-bijli-homes";
const ACTIVE_HOME_KEY = "ke-bijli-active-home";

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export async function getHomes(): Promise<LocalHome[]> {
  const raw = await AsyncStorage.getItem(HOMES_KEY);
  return raw ? (JSON.parse(raw) as LocalHome[]) : [];
}

async function saveHomes(homes: LocalHome[]) {
  await AsyncStorage.setItem(HOMES_KEY, JSON.stringify(homes));
}

export async function getActiveHomeId(): Promise<string | null> {
  return AsyncStorage.getItem(ACTIVE_HOME_KEY);
}

export async function setActiveHomeId(id: string) {
  await AsyncStorage.setItem(ACTIVE_HOME_KEY, id);
}

export async function getActiveHome(): Promise<LocalHome | null> {
  const homes = await getHomes();
  const activeId = await getActiveHomeId();
  if (activeId) {
    const found = homes.find((h) => h.id === activeId);
    if (found) return found;
  }
  return homes[0] ?? null;
}

export async function ensureDefaultHome(): Promise<LocalHome> {
  const existing = await getActiveHome();
  if (existing) return existing;

  const home: LocalHome = {
    id: uid(),
    name: "Mera Ghar",
    sanctionedLoadKw: 5,
    unitTarget: 200,
    appliances: [],
    createdAt: new Date().toISOString(),
  };
  await saveHomes([home]);
  await setActiveHomeId(home.id);
  return home;
}

export async function updateHome(id: string, patch: Partial<LocalHome>) {
  const homes = (await getHomes()).map((h) =>
    h.id === id ? { ...h, ...patch } : h
  );
  await saveHomes(homes);
}

export async function addHome(
  data: Omit<LocalHome, "id" | "createdAt" | "appliances">
): Promise<LocalHome> {
  const homes = await getHomes();
  const home: LocalHome = {
    ...data,
    id: uid(),
    appliances: [],
    createdAt: new Date().toISOString(),
  };
  homes.push(home);
  await saveHomes(homes);
  await setActiveHomeId(home.id);
  return home;
}
