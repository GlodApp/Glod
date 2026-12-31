import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/tokens";

export function AppHeader() {
  return (
    <View style={styles.header}>
      <View style={styles.brand}>
        <View style={styles.spark} />
        <View>
          <Text style={styles.wordmark}>glød</Text>
          <Text style={styles.tagline}>EKTE KJEMI. EKTE MENNESKER.</Text>
        </View>
      </View>
      <View style={styles.testBadge}>
        <View style={styles.testDot} />
        <Text style={styles.testText}>TEST</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 70,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 11 },
  spark: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.terracotta },
  wordmark: { color: colors.cream, fontSize: 29, lineHeight: 31, fontWeight: "700", letterSpacing: -1.8 },
  tagline: { color: colors.subtle, fontSize: 7, fontWeight: "700", letterSpacing: 1.05, marginTop: 1 },
  testBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  testDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.terracotta },
  testText: { color: colors.muted, fontSize: 9, fontWeight: "700", letterSpacing: 1.1 },
});
