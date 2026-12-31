import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { colors, spacing } from "../theme/tokens";

export const tabs = ["Oppdag", "Matcher", "Chat", "Profil"] as const;
export type Tab = (typeof tabs)[number];

type IoniconName =
  | "compass"
  | "compass-outline"
  | "heart"
  | "heart-outline"
  | "chatbubble-ellipses"
  | "chatbubble-ellipses-outline"
  | "person"
  | "person-outline";

type Props = {
  activeTab: Tab;
  onChange: (tab: Tab) => void;
};

const icons: Record<Tab, { active: IoniconName; inactive: keyof typeof Ionicons.glyphMap }> = {
  Oppdag: { active: "compass", inactive: "compass-outline" },
  Matcher: { active: "heart", inactive: "heart-outline" },
  Chat: { active: "chatbubble-ellipses", inactive: "chatbubble-ellipses-outline" },
  Profil: { active: "person", inactive: "person-outline" },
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
            <Ionicons
              name={selected ? icons[tab].active : icons[tab].inactive}
              size={23}
              color={selected ? colors.terracotta : colors.subtle}
            />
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
  item: { flex: 1, alignItems: "center", justifyContent: "center", gap: 5 },
  label: { color: colors.muted, fontSize: 10, fontWeight: "500" },
  labelSelected: { color: colors.cream, fontWeight: "700" },
  indicator: { height: 3, width: 16, borderRadius: 2, backgroundColor: "transparent", marginTop: 1 },
  indicatorSelected: { backgroundColor: colors.terracotta },
});
