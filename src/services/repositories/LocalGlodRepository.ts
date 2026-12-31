import {
  clearAppStore,
  loadAppStore,
  saveAppStore,
} from "../../storage/appStorage";
import type { AppStore } from "../../types";
import type { GlodRepository } from "./GlodRepository";

/** AsyncStorage adapter used by the current offline prototype. */
export const localGlodRepository: GlodRepository = {
  load: (): Promise<AppStore> => loadAppStore(),
  save: (value: AppStore): Promise<void> => saveAppStore(value),
  clear: (): Promise<void> => clearAppStore(),
};
