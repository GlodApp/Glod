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
      <Text style={styles.eyebrow}>DET ER NOE MED KJEMIEN</Text>
      <Text style={styles.title}>Matcher</Text>
      <Text style={styles.subtitle}>Gjensidig interesse – kanskje starten på noe fint.</Text>
      <View style={styles.testNotice}>
        <Ionicons name="information-circle-outline" size={16} color={colors.terracotta} /><Text style={styles.noticeText}>Testmatcher opprettes lokalt når du liker en demoprofil. Ingen ekte brukere er koblet til.</Text>
      </View>
      {matches.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}><Ionicons name="heart-outline" size={35} color={colors.terracotta} /></View>
          <Text style={styles.emptyTitle}>Her begynner det.</Text>
          <Text style={styles.emptyBody}>Når du sender en like i Oppdag, dukker den simulerte matchen opp her.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {matches.map((match) => (
            <Pressable key={match.id} onPress={() => onOpenChat(match.id)} style={({ pressed }) => [styles.matchRow, pressed && styles.pressed]} accessibilityRole="button">
              <ProfileAvatar uri={match.profile.imageUrl} name={match.profile.name} size={58} />
              <View style={styles.matchText}>
                <Text style={styles.name}>{match.profile.name}, {match.profile.age}</Text>
                <Text style={styles.preview} numberOfLines={1}>{match.messages[match.messages.length - 1]?.text ?? "Dere har matchet!"}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.terracotta} />
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 32, paddingBottom: 28 },
  eyebrow: { color: colors.terracotta, fontSize: 9, fontWeight: "700", letterSpacing: 1.7 },
  title: { color: colors.cream, fontSize: typography.display, lineHeight: 46, fontWeight: "600", letterSpacing: -1.5, marginTop: 9 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 6 },
  testNotice: { flexDirection: "row", alignItems: "center", gap: 9, borderRadius: 11, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, padding: 12, marginTop: 22 },
  noticeText: { color: colors.subtle, fontSize: 9, lineHeight: 15, letterSpacing: 0.3 },
  empty: { alignItems: "center", paddingHorizontal: 24, paddingTop: 80 },
  emptyIcon: { width: 76, height: 76, borderRadius: 38, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", marginBottom: 2 },
  emptyTitle: { color: colors.cream, fontSize: 21, fontWeight: "600", marginTop: 18 },
  emptyBody: { color: colors.muted, fontSize: 13, lineHeight: 21, textAlign: "center", marginTop: 8 },
  list: { marginTop: 22, gap: 9 },
  matchRow: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: radius.control, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, gap: 13 },
  matchText: { flex: 1 },
  name: { color: colors.cream, fontSize: 14, fontWeight: "700" },
  preview: { color: colors.muted, fontSize: 11, marginTop: 5 },
  pressed: { opacity: 0.75 },
});
