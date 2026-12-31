import React, { useState } from "react";
import { StatusBar, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { TabBar, Tab } from "./src/components/TabBar";
import { DiscoverScreen } from "./src/screens/DiscoverScreen";
import { EmptyStateScreen } from "./src/screens/EmptyStateScreen";
import { colors } from "./src/theme/tokens";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("Oppdag");

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.brandDot} />
            <View>
              <View style={styles.wordmarkWrap}>
                <View style={styles.wordmarkText}>
                  <BrandWordmark />
                </View>
              </View>
              <View style={styles.taglineWrap}>
                <Tagline />
              </View>
            </View>
          </View>
          <View style={styles.headerStatus} />
        </View>

        <View style={styles.content}>
          {activeTab === "Oppdag" ? (
            <DiscoverScreen />
          ) : (
            <EmptyStateScreen tab={activeTab} />
          )}
        </View>

        <TabBar activeTab={activeTab} onChange={setActiveTab} />
      </View>
    </SafeAreaView>
  );
}

function BrandWordmark() {
  const { Text } = require("react-native") as typeof import("react-native");
  return <Text style={styles.wordmark}>glød</Text>;
}

function Tagline() {
  const { Text } = require("react-native") as typeof import("react-native");
  return <Text style={styles.tagline}>EKTE KJEMI. EKTE MENNESKER.</Text>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, paddingHorizontal: 24 },
  header: {
    height: 68,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 11 },
  brandDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.terracotta },
  wordmarkWrap: { height: 35, justifyContent: "center" },
  wordmarkText: { flexDirection: "row" },
  wordmark: { color: colors.cream, fontSize: 29, lineHeight: 34, fontWeight: "700", letterSpacing: -1.7 },
  taglineWrap: { marginTop: -1 },
  tagline: { color: colors.subtle, fontSize: 7, fontWeight: "700", letterSpacing: 1.15 },
  headerStatus: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.terracotta },
  content: { flex: 1 },
});
