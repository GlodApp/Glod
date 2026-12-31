import React, { useState } from "react";
import { SafeAreaView, StatusBar, StyleSheet, Text, Pressable, View } from "react-native";

const colors = {
  background: "#11100F",
  surface: "#1B1917",
  cream: "#F4EBDD",
  muted: "#A79B8D",
  terracotta: "#C87558",
  line: "#302B27",
};

const tabs = ["Oppdag", "Matcher", "Chat", "Profil"] as const;
type Tab = (typeof tabs)[number];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("Oppdag");

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.wordmark}>glød</Text>
          <View style={styles.headerMark} />
        </View>

        <View style={styles.content}>
          <Text style={styles.eyebrow}>MØT NOEN PÅ ORDENTLIG</Text>
          <Text style={styles.heading}>{activeTab}</Text>
          <Text style={styles.body}>
            Ekte kjemi begynner med mer enn et bilde.
          </Text>
          <View style={styles.introCard}>
            <Text style={styles.cardLabel}>GLØD · 0.1.0</Text>
            <Text style={styles.cardTitle}>Det handler om hvem du er.</Text>
            <Text style={styles.cardBody}>
              Vi bygger en datingopplevelse der personlighet, nysgjerrighet og
              gode samtaler får mer plass.
            </Text>
          </View>
        </View>

        <View style={styles.tabBar}>
          {tabs.map((tab) => {
            const selected = activeTab === tab;
            return (
              <Pressable
                key={tab}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setActiveTab(tab)}
                style={styles.tab}
              >
                <View style={[styles.tabDot, selected && styles.tabDotActive]} />
                <Text style={[styles.tabText, selected && styles.tabTextActive]}>
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, paddingHorizontal: 24 },
  header: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  wordmark: {
    color: colors.cream,
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: -1.8,
  },
  headerMark: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.terracotta,
  },
  content: { flex: 1, paddingTop: 42 },
  eyebrow: {
    color: colors.terracotta,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
  },
  heading: {
    color: colors.cream,
    fontSize: 38,
    fontWeight: "600",
    letterSpacing: -1.2,
    marginTop: 12,
  },
  body: { color: colors.muted, fontSize: 15, lineHeight: 23, marginTop: 8 },
  introCard: {
    marginTop: 36,
    padding: 24,
    minHeight: 220,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    justifyContent: "flex-end",
  },
  cardLabel: {
    color: colors.terracotta,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.8,
    marginBottom: 12,
  },
  cardTitle: {
    color: colors.cream,
    fontSize: 25,
    lineHeight: 31,
    fontWeight: "600",
    letterSpacing: -0.5,
  },
  cardBody: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 10 },
  tabBar: {
    height: 76,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  tab: { alignItems: "center", justifyContent: "center", gap: 7, minWidth: 58 },
  tabDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "transparent" },
  tabDotActive: { backgroundColor: colors.terracotta },
  tabText: { color: colors.muted, fontSize: 11, fontWeight: "500" },
  tabTextActive: { color: colors.cream, fontWeight: "700" },
});
