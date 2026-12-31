import type { AppStore } from "../../types";

/**
 * Persistence boundary for the app's local state.
 *
 * The current implementation is device-local. A future authenticated backend
 * should implement a separate remote repository rather than making screens
 * depend on a specific vendor SDK.
 */
export interface GlodRepository {
  load(): Promise<AppStore>;
  save(value: AppStore): Promise<void>;
  clear(): Promise<void>;
}
