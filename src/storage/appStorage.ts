import AsyncStorage from "@react-native-async-storage/async-storage";
import type {
  AppStore,
  ChatMessage,
  DemoProfile,
  Gender,
  LocalMatch,
  LookingFor,
  UserProfile,
} from "../types";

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter(isString) : [];
}

function interestArray(value: unknown): string[] {
  const unique = new Map<string, string>();
  for (const item of stringArray(value)) {
    const clean = item.trim();
    const key = clean.toLocaleLowerCase("nb-NO");
    if (clean && !unique.has(key)) unique.set(key, clean);
  }
  return [...unique.values()].slice(0, 8);
}

function isGender(value: unknown): value is Gender {
  return value === "woman" || value === "man" ||
    value === "nonBinary" || value === "preferNotToSay";
}

function isLookingFor(value: unknown): value is LookingFor {
  return value === "women" || value === "men";
}

function cleanProfile(value: unknown): UserProfile | null {
  if (!isRecord(value)) return null;
  if (
    !isString(value.name) ||
    !isFiniteNumber(value.age) ||
    value.age < 18 ||
    value.age > 130 ||
    !isString(value.city) ||
    !isString(value.bio) ||
    !Array.isArray(value.interests) ||
    !isString(value.promptAnswer)
  ) return null;

  const profile: UserProfile = {
    name: value.name,
    age: value.age,
    city: value.city,
    bio: value.bio,
    interests: interestArray(value.interests),
    promptAnswer: value.promptAnswer,
  };

  if (isString(value.birthDate)) profile.birthDate = value.birthDate;
  if (isGender(value.gender)) profile.gender = value.gender;
  if (isString(value.promptQuestion)) profile.promptQuestion = value.promptQuestion;
  if (isString(value.photoUri)) profile.photoUri = value.photoUri;

  if (Array.isArray(value.lookingFor)) {
    profile.lookingFor = value.lookingFor.filter(isLookingFor);
  }

  if (
    value.relationshipIntent === "longTerm" ||
    value.relationshipIntent === "open" ||
    value.relationshipIntent === "friends" ||
    value.relationshipIntent === "unsure"
  ) profile.relationshipIntent = value.relationshipIntent;

  if (isRecord(value.lifestyle)) {
    const lifestyle: NonNullable<UserProfile["lifestyle"]> = {};
    if (value.lifestyle.smoking === "no" || value.lifestyle.smoking === "sometimes" || value.lifestyle.smoking === "yes") {
      lifestyle.smoking = value.lifestyle.smoking;
    }
    if (value.lifestyle.drinking === "no" || value.lifestyle.drinking === "sometimes" || value.lifestyle.drinking === "yes") {
      lifestyle.drinking = value.lifestyle.drinking;
    }
    if (value.lifestyle.exercise === "often" || value.lifestyle.exercise === "sometimes" || value.lifestyle.exercise === "rarely") {
      lifestyle.exercise = value.lifestyle.exercise;
    }
    if (value.lifestyle.children === "have" || value.lifestyle.children === "want" || value.lifestyle.children === "dontWant" || value.lifestyle.children === "unsure") {
      lifestyle.children = value.lifestyle.children;
    }
    if (Object.keys(lifestyle).length > 0) profile.lifestyle = lifestyle;
  }

  return profile;
}

function cleanDemoProfile(value: unknown): DemoProfile | null {
  if (!isRecord(value)) return null;
  if (
    !isString(value.id) ||
    !isString(value.name) ||
    !isFiniteNumber(value.age) ||
    (value.gender !== "woman" && value.gender !== "man") ||
    !isString(value.city) ||
    !isString(value.bio) ||
    !Array.isArray(value.interests) ||
    !isString(value.prompt) ||
    !isString(value.promptAnswer) ||
    !isString(value.imageUrl)
  ) return null;

  const profile: DemoProfile = {
    id: value.id,
    name: value.name,
    age: value.age,
    gender: value.gender,
    city: value.city,
    bio: value.bio,
    interests: stringArray(value.interests),
    prompt: value.prompt,
    promptAnswer: value.promptAnswer,
    imageUrl: value.imageUrl,
  };

  if (Array.isArray(value.imageUrls)) {
    profile.imageUrls = value.imageUrls.filter(isString);
  }
  if (
    isRecord(value.coordinates) &&
    isFiniteNumber(value.coordinates.latitude) &&
    isFiniteNumber(value.coordinates.longitude) &&
    value.coordinates.latitude >= -90 &&
    value.coordinates.latitude <= 90 &&
    value.coordinates.longitude >= -180 &&
    value.coordinates.longitude <= 180
  ) {
    profile.coordinates = {
      latitude: value.coordinates.latitude,
      longitude: value.coordinates.longitude,
    };
  }
  return profile;
}

function cleanMessage(value: unknown): ChatMessage | null {
  if (!isRecord(value)) return null;
  if (
    !isString(value.id) ||
    !isString(value.text) ||
    (value.sender !== "me" && value.sender !== "them") ||
    !isFiniteNumber(value.createdAt)
  ) return null;

  return {
    id: value.id,
    text: value.text,
    sender: value.sender,
    createdAt: value.createdAt,
    reactions: stringArray(value.reactions),
  };
}

function cleanMatch(value: unknown): LocalMatch | null {
  if (!isRecord(value) || !isString(value.id) || !isFiniteNumber(value.matchedAt)) {
    return null;
  }
  const profile = cleanDemoProfile(value.profile);
  if (!profile || profile.id !== value.id || !Array.isArray(value.messages)) {
    return null;
  }
  return {
    id: value.id,
    profile,
    matchedAt: value.matchedAt,
    messages: value.messages
      .map(cleanMessage)
      .filter((message): message is ChatMessage => message !== null),
  };
}

function normalizeAppStore(value: unknown): AppStore {
  if (!isRecord(value) || value.schemaVersion !== 1) return emptyAppStore;
  return {
    schemaVersion: 1,
    profile: cleanProfile(value.profile),
    seenProfileIds: stringArray(value.seenProfileIds),
    matches: Array.isArray(value.matches)
      ? value.matches.map(cleanMatch).filter((match): match is LocalMatch => match !== null)
      : [],
    blockedProfileIds: stringArray(value.blockedProfileIds),
    reportedProfileIds: stringArray(value.reportedProfileIds),
    discoveryPaused: value.discoveryPaused === true,
  };
}

export async function loadAppStore(): Promise<AppStore> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return emptyAppStore;

  try {
    return normalizeAppStore(JSON.parse(raw) as unknown);
  } catch {
    // Keep the app usable if a previous app version left malformed local JSON.
    return emptyAppStore;
  }
}

export async function saveAppStore(value: AppStore): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(value));
}

export async function clearAppStore(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
