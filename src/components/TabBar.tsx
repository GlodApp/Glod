import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { colors, radius } from "../theme/tokens";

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

const icons: Record<Tab, { active: IoniconName; inactive: IoniconName }> = {
  Oppdag: { active: "compass", inactive: "compass-outline" },
  Matcher: { active: "heart", inactive: "heart-outline" },
  Chat: { active: "chatbubble-ellipses", inactive: "chatbubble-ellipses-outline" },
  Profil: { active: "person", inactive: "person-outline" },
};

export function TabBar({ activeTab, onChange }: Props) {
  return (
    <View style={styles.outer}>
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
              style={({ pressed }) => [
                styles.item,
                selected && styles.itemSelected,
                pressed && styles.pressed,
              ]}
              hitSlop={6}
            >
              <Ionicons
                name={selected ? icons[tab].active : icons[tab].inactive}
                size={21}
                color={selected ? colors.terracotta : colors.subtle}
              />
              <Text style={[styles.label, selected && styles.labelSelected]}>
                {tab}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    paddingTop: 9,
    paddingBottom: 5,
    backgroundColor: "transparent",
  },
  container: {
    minHeight: 66,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 5,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
  },
  item: {
    flex: 1,
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    borderRadius: 19,
  },
  itemSelected: { backgroundColor: colors.terracottaSoft },
  label: { color: colors.subtle, fontSize: 9, fontWeight: "600" },
  labelSelected: { color: colors.cream, fontWeight: "800" },
  pressed: { opacity: 0.76, transform: [{ scale: 0.97 }] },
});
