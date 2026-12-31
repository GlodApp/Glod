export type UserProfile = {
  name: string;
  /** Birth date entered as DD.MM.YYYY. Optional only for compatibility with older local test profiles. */
  birthDate?: string;
  age: number;
  city: string;
  bio: string;
  interests: string[];
  promptAnswer: string;
  photoUri?: string;
};

export type DemoProfile = {
  id: string;
  name: string;
  age: number;
  city: string;
  bio: string;
  interests: string[];
  prompt: string;
  promptAnswer: string;
  imageUrl: string;
};

export type ChatMessage = {
  id: string;
  text: string;
  sender: "me" | "them";
  createdAt: number;
};

export type LocalMatch = {
  id: string;
  profile: DemoProfile;
  matchedAt: number;
  messages: ChatMessage[];
};

export type AppStore = {
  schemaVersion: 1;
  profile: UserProfile | null;
  seenProfileIds: string[];
  matches: LocalMatch[];
};
