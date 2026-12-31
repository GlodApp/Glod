import React from "react";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, radius, typography } from "../theme/tokens";
import { ProfileAvatar } from "../components/ProfileAvatar";
import type { LocalMatch } from "../types";

type Props = { matches: LocalMatch[]; onOpenChat: (matchId: string) => void };

export function MatchesScreen({ matches, onOpenChat }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.headingRow}>
        <Text style={styles.title}>Matcher</Text>
        <View style={styles.countBadge}>
          <Ionicons name="heart" size={13} color={colors.terracotta} />
          <Text style={styles.count}>{matches.length}</Text>
        </View>
      </View>

      {matches.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="heart" size={31} color={colors.terracotta} />
          </View>
          <Text style={styles.emptyTitle}>Ingen matcher ennå</Text>
          <Text style={styles.emptyBody}>Når du liker en profil, finner du matchen her.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {matches.map((match) => (
            <Pressable
              key={match.id}
              onPress={() => onOpenChat(match.id)}
              style={({ pressed }) => [styles.matchRow, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <View style={styles.avatarWrap}>
                <ProfileAvatar uri={match.profile.imageUrl} name={match.profile.name} size={64} />
                <View style={styles.matchDot}><Ionicons name="heart" size={8} color={colors.ink} /></View>
              </View>
              <View style={styles.matchText}>
                <View style={styles.nameRow}>
                  <Text style={styles.name}>{match.profile.name}, {match.profile.age}</Text>
                  <Text style={styles.time}>DEMO</Text>
                </View>
                <Text style={styles.preview} numberOfLines={1}>
                  {match.messages[match.messages.length - 1]?.text ?? "Dere har matchet"}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.subtle} />
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 22, paddingBottom: 30, flexGrow: 1 },
  headingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 19 },
  title: { color: colors.cream, fontSize: typography.display, lineHeight: 44, fontWeight: "800", letterSpacing: -1.6 },
  countBadge: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, borderRadius: 18, paddingHorizontal: 11, paddingVertical: 8 },
  count: { color: colors.cream, fontSize: 11, fontWeight: "800" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 34, paddingBottom: 60 },
  emptyIcon: { width: 82, height: 82, borderRadius: 28, backgroundColor: colors.terracottaSoft, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center", transform: [{ rotate: "-7deg" }] },
  emptyTitle: { color: colors.cream, fontSize: 21, fontWeight: "800", marginTop: 22, letterSpacing: -0.5 },
  emptyBody: { color: colors.muted, fontSize: 13, lineHeight: 20, textAlign: "center", marginTop: 7 },
  list: { gap: 10 },
  matchRow: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 21, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, gap: 13 },
  avatarWrap: { position: "relative" },
  matchDot: { position: "absolute", right: -1, bottom: -1, width: 15, height: 15, borderRadius: 8, backgroundColor: colors.terracotta, borderWidth: 2, borderColor: colors.surface, alignItems: "center", justifyContent: "center" },
  matchText: { flex: 1, minWidth: 0 },
  nameRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  name: { color: colors.cream, fontSize: 14, fontWeight: "800" },
  time: { color: colors.subtle, fontSize: 8, fontWeight: "800", letterSpacing: 1 },
  preview: { color: colors.muted, fontSize: 11, marginTop: 6 },
  pressed: { opacity: 0.76, transform: [{ scale: 0.99 }] },
});
