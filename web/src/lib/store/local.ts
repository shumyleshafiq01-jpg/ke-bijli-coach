"use client";

import type { Locale } from "@/lib/i18n/config";
import type { ApplianceInput } from "@/lib/scheduler/engine";

export type LocalHome = {
  id: string;
  name: string;
  address?: string;
  sanctionedLoadKw: number;
  unitTarget: number;
  appliances: (ApplianceInput & { categoryId: string })[];
  createdAt: string;
};

export type LocalUser = {
  id: string;
  email: string;
  locale: Locale;
  subscriptionTier: "free" | "basic" | "concierge";
  aiScanCredits: number;
  chatMessagesRemaining: number;
};

const USER_KEY = "ke-bijli-user";
const HOMES_KEY = "ke-bijli-homes";

function uid() {
  return crypto.randomUUID();
}

export function getLocalUser(): LocalUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  return raw ? (JSON.parse(raw) as LocalUser) : null;
}

export function setLocalUser(user: LocalUser) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function signInLocalDemo(email: string, locale: Locale = "ur-roman"): LocalUser {
  const existing = getLocalUser();
  if (existing) return existing;
  const user: LocalUser = {
    id: uid(),
    email,
    locale,
    subscriptionTier: "free",
    aiScanCredits: 0,
    chatMessagesRemaining: 0,
  };
  setLocalUser(user);
  return user;
}

export function getLocalHomes(): LocalHome[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(HOMES_KEY);
  return raw ? (JSON.parse(raw) as LocalHome[]) : [];
}

export function saveLocalHomes(homes: LocalHome[]) {
  localStorage.setItem(HOMES_KEY, JSON.stringify(homes));
}

export function addLocalHome(home: Omit<LocalHome, "id" | "createdAt" | "appliances">): LocalHome {
  const homes = getLocalHomes();
  const newHome: LocalHome = {
    ...home,
    id: uid(),
    appliances: [],
    createdAt: new Date().toISOString(),
  };
  homes.push(newHome);
  saveLocalHomes(homes);
  return newHome;
}

export function updateLocalHome(id: string, patch: Partial<LocalHome>) {
  const homes = getLocalHomes().map((h) => (h.id === id ? { ...h, ...patch } : h));
  saveLocalHomes(homes);
}

export function getLocalHome(id: string): LocalHome | undefined {
  return getLocalHomes().find((h) => h.id === id);
}
