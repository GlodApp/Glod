export type Gender = "woman" | "man" | "nonBinary" | "preferNotToSay";
export type LookingFor = "women" | "men";
export type RelationshipIntent = "longTerm" | "open" | "friends" | "unsure";

export type UserProfile = {
  name: string;
  /** Birth date entered as DD.MM.YYYY. Optional for compatibility with older local profiles. */
  birthDate?: string;
  age: number;
  gender?: Gender;
  lookingFor?: LookingFor[];
  city: string;
  bio: string;
  interests: string[];
  /** Optional for compatibility with profiles saved before prompt selection was added. */
  promptQuestion?: string;
  promptAnswer: string;
  photoUri?: string;
  relationshipIntent?: RelationshipIntent;
  lifestyle?: {
    smoking?: "no" | "sometimes" | "yes";
    drinking?: "no" | "sometimes" | "yes";
    exercise?: "often" | "sometimes" | "rarely";
    children?: "have" | "want" | "dontWant" | "unsure";
  };
};

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type DemoProfile = {
  id: string;
  name: string;
  age: number;
  gender: "woman" | "man";
  city: string;
  /** Approximate city-centre coordinates for distance-filter testing only. */
  coordinates?: Coordinates;
  bio: string;
  interests: string[];
  prompt: string;
  promptAnswer: string;
  imageUrl: string;
  /** Optional dating intention shown on discovery and match details. */
  relationshipIntent?: RelationshipIntent;
  /** Additional fictional gallery images for the discovery-card prototype. */
  imageUrls?: string[];
};

export type ChatMessage = {
  id: string;
  text: string;
  sender: "me" | "them";
  createdAt: number;
  reactions?: string[];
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
  /** Local prototype controls; server enforcement requires the future backend. */
  blockedProfileIds?: string[];
  reportedProfileIds?: string[];
  discoveryPaused?: boolean;
};
