import { useCallback, useEffect, useRef, useState } from "react";
import type { AppStore, ChatMessage, DemoProfile, UserProfile } from "../types";
import { emptyAppStore } from "../storage/appStorage";
import { localGlodRepository } from "../services/repositories/LocalGlodRepository";

const STORAGE_ERROR = "Endringene kunne ikke lagres på telefonen. Sjekk ledig lagringsplass.";

export function useGlodStore() {
  const [data, setData] = useState<AppStore>(emptyAppStore);
  const [isReady, setIsReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let active = true;
    localGlodRepository
      .load()
      .then((stored) => {
        if (active) setData(stored);
      })
      .catch(() => {
        if (active) setStorageError("Lokal lagring kunne ikke leses. Testappen starter med tomme data.");
      })
      .finally(() => {
        if (active) setIsReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isReady) return;
    let active = true;
    const snapshot = data;

    // Serialize writes so a slower, older save can never overwrite newer state.
    const queuedSave = saveQueue.current
      .catch(() => undefined)
      .then(async () => {
        await localGlodRepository.save(snapshot);
        if (active) setStorageError(null);
      })
      .catch(() => {
        if (active) setStorageError(STORAGE_ERROR);
      });

    saveQueue.current = queuedSave;
    return () => {
      active = false;
    };
  }, [data, isReady]);

  const saveProfile = useCallback((profile: UserProfile) => {
    setData((current) => ({ ...current, profile }));
  }, []);

  const passProfile = useCallback((profileId: string) => {
    setData((current) => ({
      ...current,
      seenProfileIds: current.seenProfileIds.includes(profileId)
        ? current.seenProfileIds
        : [...current.seenProfileIds, profileId],
    }));
  }, []);

  const likeProfile = useCallback((profile: DemoProfile) => {
    setData((current) => {
      const seenProfileIds = current.seenProfileIds.includes(profile.id)
        ? current.seenProfileIds
        : [...current.seenProfileIds, profile.id];
      if (current.matches.some((match) => match.id === profile.id)) {
        return { ...current, seenProfileIds };
      }
      const now = Date.now();
      const greeting: ChatMessage = {
        id: profile.id + "-welcome",
        text: "Hei! Så hyggelig at vi matchet. " + profile.promptAnswer,
        sender: "them",
        createdAt: now,
      };
      return {
        ...current,
        seenProfileIds,
        matches: [
          {
            id: profile.id,
            profile,
            matchedAt: now,
            messages: [greeting],
          },
          ...current.matches,
        ],
      };
    });
  }, []);

  const sendMessage = useCallback((matchId: string, text: string) => {
    const cleanText = text.trim().slice(0, 1000);
    if (!cleanText) return;
    const createdAt = Date.now();
    const message: ChatMessage = {
      id: createdAt + "-" + Math.random().toString(36).slice(2, 8),
      text: cleanText,
      sender: "me",
      createdAt,
    };
    setData((current) => {
      if (!current.matches.some((match) => match.id === matchId)) return current;
      return {
        ...current,
        matches: current.matches.map((match) =>
          match.id === matchId
            ? { ...match, messages: [...match.messages, message] }
            : match,
        ),
      };
    });
  }, []);

  const toggleReaction = useCallback((matchId: string, messageId: string, reaction: string) => {
    setData((current) => ({
      ...current,
      matches: current.matches.map((match) => {
        if (match.id !== matchId) return match;
        return {
          ...match,
          messages: match.messages.map((message) => {
            if (message.id !== messageId) return message;
            const reactions = message.reactions ?? [];
            return {
              ...message,
              reactions: reactions.includes(reaction)
                ? reactions.filter((item) => item !== reaction)
                : [...reactions, reaction],
            };
          }),
        };
      }),
    }));
  }, []);

  const blockProfile = useCallback((profileId: string) => {
    setData((current) => ({
      ...current,
      blockedProfileIds: [...new Set([...(current.blockedProfileIds ?? []), profileId])],
      matches: current.matches.filter((match) => match.id !== profileId),
    }));
  }, []);

  const reportProfile = useCallback((profileId: string) => {
    setData((current) => ({
      ...current,
      reportedProfileIds: [...new Set([...(current.reportedProfileIds ?? []), profileId])],
      matches: current.matches.filter((match) => match.id !== profileId),
    }));
  }, []);

  const setDiscoveryPaused = useCallback((paused: boolean) => {
    setData((current) => ({ ...current, discoveryPaused: paused }));
  }, []);

  const restartDiscovery = useCallback(() => {
    setData((current) => ({ ...current, seenProfileIds: [] }));
  }, []);

  const resetDemo = useCallback(() => {
    setData((current) => ({
      ...current,
      seenProfileIds: [],
      matches: [],
      blockedProfileIds: [],
      reportedProfileIds: [],
    }));
  }, []);

  const resetEverything = useCallback(() => {
    setData(emptyAppStore);
    setStorageError(null);
  }, []);

  return {
    data,
    isReady,
    storageError,
    saveProfile,
    passProfile,
    likeProfile,
    sendMessage,
    toggleReaction,
    blockProfile,
    reportProfile,
    setDiscoveryPaused,
    restartDiscovery,
    resetDemo,
    resetEverything,
  };
}
