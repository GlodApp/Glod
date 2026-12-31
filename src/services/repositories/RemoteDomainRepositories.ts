import type { DemoProfile, UserProfile } from "../../types";

/**
 * Domain-level remote operations required by GLØD.
 * Implementations must derive the acting user from the authenticated server
 * session, never from a user ID supplied by the client.
 */
export interface ProfileRepository {
  getMyProfile(): Promise<UserProfile | null>;
  saveMyProfile(profile: UserProfile): Promise<void>;
  discoverProfiles(): Promise<DemoProfile[]>;
  deleteMyProfile(): Promise<void>;
}

export type RemoteMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  createdAt: string;
};

export interface ConversationRepository {
  listConversations(): Promise<string[]>;
  listMessages(conversationId: string, before?: string): Promise<RemoteMessage[]>;
  sendMessage(conversationId: string, text: string): Promise<RemoteMessage>;
  subscribeToMessages(
    conversationId: string,
    onMessage: (message: RemoteMessage) => void,
  ): () => void;
}

export interface SafetyRepository {
  blockProfile(profileId: string): Promise<void>;
  reportProfile(profileId: string, reason: string, details?: string): Promise<void>;
  isBlocked(profileId: string): Promise<boolean>;
}
