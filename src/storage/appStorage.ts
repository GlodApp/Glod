import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AppStore } from "../types";

const STORAGE_KEY = "@glod/local-mvp/v1";

export const emptyAppStore: AppStore = {
  schemaVersion: 1,
  profile: null,
  seenProfileIds: [],
  matches: [],
  blockedProfileIds: [],
  reportedProfileIds: [],
  discoveryPaused: false,
};

export async function loadAppStore(): Promise<AppStore> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return emptyAppStore;

  const parsed: unknown = JSON.parse(raw);
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("schemaVersion" in parsed) ||
    parsed.schemaVersion !== 1 ||
    !("seenProfileIds" in parsed) ||
    !Array.isArray(parsed.seenProfileIds) ||
    !("matches" in parsed) ||
    !Array.isArray(parsed.matches)
  ) {
    return emptyAppStore;
  }

  return {
    schemaVersion: 1,
    profile: "profile" in parsed ? (parsed.profile as AppStore["profile"]) : null,
    seenProfileIds: parsed.seenProfileIds.filter(
      (value): value is string => typeof value === "string",
    ),
    matches: parsed.matches as AppStore["matches"],
    blockedProfileIds: "blockedProfileIds" in parsed && Array.isArray(parsed.blockedProfileIds) ? parsed.blockedProfileIds.filter((value): value is string => typeof value === "string") : [],
    reportedProfileIds: "reportedProfileIds" in parsed && Array.isArray(parsed.reportedProfileIds) ? parsed.reportedProfileIds.filter((value): value is string => typeof value === "string") : [],
    discoveryPaused: "discoveryPaused" in parsed && parsed.discoveryPaused === true,
  };
}

export async function saveAppStore(value: AppStore): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(value));
}

export async function clearAppStore(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
