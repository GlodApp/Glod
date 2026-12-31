import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/tokens";

export function AppHeader() {
  return (
    <View style={styles.header}>
      <View style={styles.brand}>
        <View style={styles.brandMark}>
          <View style={styles.markCore} />
        </View>
        <Text style={styles.wordmark}>glød</Text>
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
    height: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandMark: {
    width: 27,
    height: 27,
    borderRadius: 10,
    backgroundColor: colors.terracotta,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-12deg" }],
  },
  markCore: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.ink },
  wordmark: { color: colors.cream, fontSize: 30, lineHeight: 36, fontWeight: "900", letterSpacing: -2 },
  testBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 20, paddingHorizontal: 11, paddingVertical: 7 },
  testDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.terracotta },
  testText: { color: colors.muted, fontSize: 8, fontWeight: "800", letterSpacing: 1.1 },
});
