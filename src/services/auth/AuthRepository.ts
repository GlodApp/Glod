/** Provider-neutral authentication contracts. No live provider is wired yet. */

export type AuthUser = {
  id: string;
  email: string;
  emailVerified: boolean;
};

export type AuthSession = {
  user: AuthUser;
  /** ISO-8601 expiry timestamp supplied by the provider. */
  expiresAt: string;
};

export type AuthResult =
  | { ok: true; session: AuthSession }
  | { ok: false; code: "invalid_credentials" | "email_in_use" | "network" | "not_configured" | "unknown"; message: string };

export interface AuthRepository {
  restoreSession(): Promise<AuthSession | null>;
  signIn(email: string, password: string): Promise<AuthResult>;
  signUp(email: string, password: string): Promise<AuthResult>;
  signOut(): Promise<void>;
  requestPasswordReset(email: string): Promise<{ ok: true } | { ok: false; message: string }>;
  deleteAccount(): Promise<{ ok: true } | { ok: false; message: string }>;
}
