import AsyncStorage from "@react-native-async-storage/async-storage";
import type {
  AppStore,
  ChatMessage,
  DemoProfile,
  Gender,
  LocalMatch,
  LookingFor,
  RelationshipIntent,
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
  return Array.isArray(value) ? [...new Set(value.filter(isString))] : [];
}

function getAgeFromBirthDate(value: string): number | null {
  const parts = value.split(".");
  if (parts.length !== 3 || parts[0].length !== 2 || parts[1].length !== 2 || parts[2].length !== 4) {
    return null;
  }

  const day = Number(parts[0]);
  const month = Number(parts[1]);
  const year = Number(parts[2]);
  if (!Number.isInteger(day) || !Number.isInteger(month) || !Number.isInteger(year) || year < 1900) {
    return null;
  }

  const birthDate = new Date(year, month - 1, day);
  if (
    birthDate.getFullYear() !== year ||
    birthDate.getMonth() !== month - 1 ||
    birthDate.getDate() !== day ||
    birthDate > new Date()
  ) {
    return null;
  }

  const today = new Date();
  let age = today.getFullYear() - year;
  if (
    today.getMonth() < month - 1 ||
    (today.getMonth() === month - 1 && today.getDate() < day)
  ) {
    age -= 1;
  }
  return age;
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

function isRelationshipIntent(value: unknown): value is RelationshipIntent {
  return value === "longTerm" || value === "open" ||
    value === "friends" || value === "unsure";
}

function cleanProfile(value: unknown): UserProfile | null {
  if (!isRecord(value)) return null;
  const savedBirthDate = isString(value.birthDate) ? value.birthDate : null;
  const calculatedAge = savedBirthDate ? getAgeFromBirthDate(savedBirthDate) : null;
  const resolvedAge = calculatedAge ?? value.age;

  if (
    !isString(value.name) ||
    !value.name.trim() ||
    !isFiniteNumber(resolvedAge) ||
    resolvedAge < 18 ||
    resolvedAge > 130 ||
    !isString(value.city) ||
    !value.city.trim() ||
    !isString(value.bio) ||
    !value.bio.trim() ||
    !Array.isArray(value.interests) ||
    !isString(value.promptAnswer)
  ) return null;

  const profile: UserProfile = {
    name: value.name.trim(),
    age: resolvedAge,
    city: value.city.trim(),
    bio: value.bio.trim(),
    interests: interestArray(value.interests),
    promptAnswer: value.promptAnswer,
  };

  // A valid date of birth is authoritative so displayed age stays current
  // when the app is reopened after the user's birthday.
  if (savedBirthDate && calculatedAge !== null) profile.birthDate = savedBirthDate;
  if (isGender(value.gender)) profile.gender = value.gender;
  if (isString(value.promptQuestion)) profile.promptQuestion = value.promptQuestion;
  if (isString(value.photoUri) && value.photoUri.trim()) {
    profile.photoUri = value.photoUri;
  }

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
    !value.id.trim() ||
    !isString(value.name) ||
    !value.name.trim() ||
    !isFiniteNumber(value.age) ||
    !Number.isInteger(value.age) ||
    value.age < 18 ||
    (value.gender !== "woman" && value.gender !== "man") ||
    !isString(value.city) ||
    !value.city.trim() ||
    !isString(value.bio) ||
    !value.bio.trim() ||
    !Array.isArray(value.interests) ||
    !isString(value.prompt) ||
    !value.prompt.trim() ||
    !isString(value.promptAnswer) ||
    !value.promptAnswer.trim() ||
    !isString(value.imageUrl) ||
    !value.imageUrl.trim()
  ) return null;

  const imageUrl = value.imageUrl.trim();
  const profile: DemoProfile = {
    id: value.id,
    name: value.name.trim(),
    age: value.age,
    gender: value.gender,
    city: value.city.trim(),
    bio: value.bio.trim(),
    interests: interestArray(value.interests),
    prompt: value.prompt.trim(),
    promptAnswer: value.promptAnswer.trim(),
    imageUrl,
  };

  if (isRelationshipIntent(value.relationshipIntent)) {
    profile.relationshipIntent = value.relationshipIntent;
  }

  if (Array.isArray(value.imageUrls)) {
    const gallery = value.imageUrls
      .filter((uri): uri is string => isString(uri) && uri.trim().length > 0)
      .map((uri) => uri.trim());
    profile.imageUrls = [...new Set([imageUrl, ...gallery])];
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
    !value.id.trim() ||
    !isString(value.text) ||
    !value.text.trim() ||
    (value.sender !== "me" && value.sender !== "them") ||
    !isFiniteNumber(value.createdAt) ||
    value.createdAt < 0
  ) return null;

  return {
    id: value.id,
    text: value.text.trim().slice(0, 1000),
    sender: value.sender,
    createdAt: value.createdAt,
    reactions: stringArray(value.reactions),
  };
}

function cleanMatch(value: unknown): LocalMatch | null {
  if (!isRecord(value) || !isString(value.id) || !isFiniteNumber(value.matchedAt) || value.matchedAt < 0) {
    return null;
  }
  const profile = cleanDemoProfile(value.profile);
  if (!profile || profile.id !== value.id || !Array.isArray(value.messages)) {
    return null;
  }
  const messagesById = new Map<string, ChatMessage>();
  for (const candidate of value.messages) {
    const message = cleanMessage(candidate);
    if (message && !messagesById.has(message.id)) {
      messagesById.set(message.id, message);
    }
  }

  return {
    id: value.id,
    profile,
    matchedAt: value.matchedAt,
    messages: [...messagesById.values()].sort((a, b) => a.createdAt - b.createdAt),
  };
}

function normalizeAppStore(value: unknown): AppStore {
  if (!isRecord(value) || value.schemaVersion !== 1) return emptyAppStore;

  const matchesById = new Map<string, LocalMatch>();
  if (Array.isArray(value.matches)) {
    for (const candidate of value.matches) {
      const match = cleanMatch(candidate);
      if (match && !matchesById.has(match.id)) {
        matchesById.set(match.id, match);
      }
    }
  }

  return {
    schemaVersion: 1,
    profile: cleanProfile(value.profile),
    seenProfileIds: stringArray(value.seenProfileIds),
    matches: [...matchesById.values()],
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
