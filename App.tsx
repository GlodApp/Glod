import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { AppHeader } from "./src/components/AppHeader";
import { TabBar } from "./src/components/TabBar";
import type { Tab } from "./src/components/TabBar";
import { demoProfiles } from "./src/data/demoProfiles";
import { useGlodStore } from "./src/hooks/useGlodStore";
import { ChatScreen } from "./src/screens/ChatScreen";
import { DiscoverScreen } from "./src/screens/DiscoverScreen";
import { MatchesScreen } from "./src/screens/MatchesScreen";
import { ProfileFormScreen } from "./src/screens/ProfileFormScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { colors } from "./src/theme/tokens";
import type { DemoProfile } from "./src/types";

function AppContent() {
  const store = useGlodStore();
  const [activeTab, setActiveTab] = useState<Tab>("Oppdag");
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [matchNotice, setMatchNotice] = useState<string | null>(null);

  const eligibleProfiles = useMemo(() => {
    const preferences = store.data.profile?.lookingFor;
    // Older local profiles may not have preferences yet. Keep the demo usable
    // until the owner updates their profile, then apply the explicit filter.
    if (!preferences?.length) return [];
    return demoProfiles.filter((profile) =>
      preferences.includes(profile.gender === "man" ? "men" : "women"),
    );
  }, [store.data.profile?.lookingFor]);

  const unseenProfiles = useMemo(
    () => eligibleProfiles.filter(
      (profile) => !store.data.seenProfileIds.includes(profile.id),
    ),
    [eligibleProfiles, store.data.seenProfileIds],
  );
  const nextProfile = unseenProfiles[0] ?? null;

  if (!store.isReady) {
    return (
      <SafeAreaView style={styles.loading} edges={["top", "bottom"]}>
        <StatusBar style="light" />
        <Text style={styles.loadingWordmark}>glød</Text>
        <ActivityIndicator color={colors.terracotta} />
        <Text style={styles.loadingText}>Gjør klart testmiljøet…</Text>
      </SafeAreaView>
    );
  }

  const handleLike = (profile: DemoProfile) => {
    store.likeProfile(profile);
    setMatchNotice(`Du likte ${profile.name}. I testversjonen opprettes en simulert match.`);
  };

  const handlePass = (profile: DemoProfile) => {
    store.passProfile(profile.id);
    setMatchNotice(null);
  };

  const handleTabChange = (tab: Tab) => {
    if (tab !== "Chat") setSelectedMatchId(null);
    setActiveTab(tab);
  };

  const openChat = (matchId: string) => {
    setSelectedMatchId(matchId);
    setActiveTab("Chat");
  };

  const resetEverything = () => {
    store.resetEverything();
    setActiveTab("Oppdag");
    setSelectedMatchId(null);
    setMatchNotice(null);
  };

  if (!store.data.profile) {
    return (
      <SafeAreaView style={styles.root} edges={["top", "left", "right", "bottom"]}>
        <StatusBar style="light" />
        <ProfileFormScreen
          mode="create"
          onSave={(profile) => {
            store.saveProfile(profile);
            setActiveTab("Oppdag");
          }}
        />
      </SafeAreaView>
    );
  }

  const needsProfileUpdate =
    !store.data.profile.birthDate ||
    !store.data.profile.gender ||
    !store.data.profile.lookingFor?.length;

  if (needsProfileUpdate) {
    return (
      <SafeAreaView style={styles.root} edges={["top", "left", "right", "bottom"]}>
        <StatusBar style="light" />
        <ProfileFormScreen
          mode="edit"
          initialProfile={store.data.profile}
          onSave={store.saveProfile}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={["top", "left", "right", "bottom"]}>
      <StatusBar style="light" />
      <View style={styles.shell}>
        <AppHeader />
        {store.storageError ? (
          <View style={styles.storageWarning}>
            <Text style={styles.storageWarningText}>{store.storageError}</Text>
          </View>
        ) : null}
        <View style={styles.content}>
          {activeTab === "Oppdag" ? (
            <DiscoverScreen
              key={nextProfile?.id ?? "discover-finished"}
              profile={nextProfile}
              remaining={unseenProfiles.length}
              notice={matchNotice}
              onPass={handlePass}
              onLike={handleLike}
              onRestart={() => {
                store.restartDiscovery();
                setMatchNotice(null);
              }}
            />
          ) : null}
          {activeTab === "Matcher" ? (
            <MatchesScreen matches={store.data.matches} onOpenChat={openChat} />
          ) : null}
          {activeTab === "Chat" ? (
            <ChatScreen
              matches={store.data.matches}
              selectedMatchId={selectedMatchId}
              onSelectMatch={setSelectedMatchId}
              onSend={store.sendMessage}
            />
          ) : null}
          {activeTab === "Profil" ? (
            <ProfileScreen
              profile={store.data.profile}
              matchCount={store.data.matches.length}
              onSave={store.saveProfile}
              onResetDemo={store.resetDemo}
              onResetEverything={resetEverything}
            />
          ) : null}
        </View>
        <TabBar activeTab={activeTab} onChange={handleTabChange} />
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  shell: { flex: 1, paddingHorizontal: 22 },
  content: { flex: 1 },
  loading: { flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center", gap: 16 },
  loadingWordmark: { color: colors.cream, fontSize: 42, fontWeight: "700", letterSpacing: -2 },
  loadingText: { color: colors.muted, fontSize: 12 },
  storageWarning: { backgroundColor: "#442A23", borderRadius: 9, padding: 10, marginTop: 10 },
  storageWarningText: { color: colors.cream, fontSize: 11, lineHeight: 16 },
});
