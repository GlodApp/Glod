import { useCallback, useEffect, useState } from "react";
import type { AppStore, ChatMessage, DemoProfile, UserProfile } from "../types";
import { emptyAppStore, loadAppStore, saveAppStore } from "../storage/appStorage";

export function useGlodStore() {
  const [data, setData] = useState<AppStore>(emptyAppStore);
  const [isReady, setIsReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadAppStore()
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
    saveAppStore(data).catch(() => {
      setStorageError("Endringene kunne ikke lagres på telefonen. Sjekk ledig lagringsplass.");
    });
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
      const greeting: ChatMessage = {
        id: `${profile.id}-welcome`,
        text: `Hei! Så hyggelig at vi matchet. ${profile.promptAnswer}`,
        sender: "them",
        createdAt: Date.now(),
      };
      return {
        ...current,
        seenProfileIds,
        matches: [
          {
            id: profile.id,
            profile,
            matchedAt: Date.now(),
            messages: [greeting],
          },
          ...current.matches,
        ],
      };
    });
  }, []);

  const sendMessage = useCallback((matchId: string, text: string) => {
    const cleanText = text.trim();
    if (!cleanText) return;
    const message: ChatMessage = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      text: cleanText,
      sender: "me",
      createdAt: Date.now(),
    };
    setData((current) => ({
      ...current,
      matches: current.matches.map((match) =>
        match.id === matchId
          ? { ...match, messages: [...match.messages, message] }
          : match,
      ),
    }));
  }, []);

  const restartDiscovery = useCallback(() => {
    setData((current) => ({ ...current, seenProfileIds: [] }));
  }, []);

  const resetDemo = useCallback(() => {
    setData((current) => ({ ...current, seenProfileIds: [], matches: [] }));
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
    restartDiscovery,
    resetDemo,
    resetEverything,
  };
}
