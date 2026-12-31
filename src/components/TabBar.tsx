import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { colors } from "../theme/tokens";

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

const nativeGlassAvailable = isLiquidGlassAvailable();

export function TabBar({ activeTab, onChange }: Props) {
  const items = (
    <>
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
    </>
  );

  return (
    <View style={styles.outer}>
      {nativeGlassAvailable ? (
        <GlassView
          colorScheme="dark"
          glassEffectStyle="regular"
          tintColor="#392630"
          isInteractive
          style={styles.container}
        >
          {items}
        </GlassView>
      ) : (
        <View style={[styles.container, styles.fallbackContainer]}>
          {items}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    paddingTop: 10,
    paddingBottom: 7,
    backgroundColor: "transparent",
  },
  container: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 6,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "rgba(255, 232, 240, 0.22)",
    borderRadius: 25,
    overflow: "hidden",
  },
  fallbackContainer: {
    backgroundColor: "#211B24",
    borderColor: "#403541",
  },
  item: {
    flex: 1,
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    borderRadius: 20,
  },
  itemSelected: {
    backgroundColor: "rgba(240, 138, 115, 0.17)",
    borderWidth: 1,
    borderColor: "rgba(240, 138, 115, 0.35)",
  },
  label: {
    color: "#C0B3BE",
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 0.1,
  },
  labelSelected: {
    color: colors.cream,
    fontWeight: "800",
  },
  pressed: {
    opacity: 0.76,
    transform: [{ scale: 0.97 }],
  },
});
