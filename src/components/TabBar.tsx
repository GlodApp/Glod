import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../theme/tokens";

export const tabs = ["Oppdag", "Matcher", "Chat", "Profil"] as const;
export type Tab = (typeof tabs)[number];

type Props = {
  activeTab: Tab;
  onChange: (tab: Tab) => void;
};

const symbols: Record<Tab, string> = {
  Oppdag: "✳",
  Matcher: "♡",
  Chat: "○",
  Profil: "◌",
};

export function TabBar({ activeTab, onChange }: Props) {
  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const selected = activeTab === tab;
        return (
          <Pressable
            key={tab}
            accessibilityRole="tab"
            accessibilityLabel={tab}
            accessibilityState={{ selected }}
            onPress={() => onChange(tab)}
            style={styles.item}
            hitSlop={8}
          >
            <Text style={[styles.symbol, selected && styles.symbolSelected]}>
              {symbols[tab]}
            </Text>
            <Text style={[styles.label, selected && styles.labelSelected]}>
              {tab}
            </Text>
            <View style={[styles.indicator, selected && styles.indicatorSelected]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 74,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  item: { flex: 1, alignItems: "center", justifyContent: "center", gap: 4 },
  symbol: { color: colors.subtle, fontSize: 21, lineHeight: 24 },
  symbolSelected: { color: colors.terracotta },
  label: { color: colors.muted, fontSize: 10, fontWeight: "500" },
  labelSelected: { color: colors.cream, fontWeight: "700" },
  indicator: { height: 3, width: 16, borderRadius: 2, backgroundColor: "transparent", marginTop: 1 },
  indicatorSelected: { backgroundColor: colors.terracotta },
});
