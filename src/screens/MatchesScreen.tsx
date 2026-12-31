import React from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "../theme/tokens";
import { LocalMatch } from "../types";

type Props = { matches: LocalMatch[]; onOpenChat: (matchId: string) => void };

export function MatchesScreen({ matches, onOpenChat }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.eyebrow}>DET ER NOE MED KJEMIEN</Text>
      <Text style={styles.title}>Matcher</Text>
      <Text style={styles.subtitle}>Gjensidig interesse – kanskje starten på noe fint.</Text>
      <View style={styles.testNotice}>
        <Text style={styles.noticeText}>TESTMILJØ · Matchene opprettes lokalt når du liker en demoprofil.</Text>
      </View>
      {matches.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptySymbol}>♡</Text>
          <Text style={styles.emptyTitle}>Her begynner det.</Text>
          <Text style={styles.emptyBody}>Når du sender en like i Oppdag, dukker den simulerte matchen opp her.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {matches.map((match) => (
            <Pressable key={match.id} onPress={() => onOpenChat(match.id)} style={({ pressed }) => [styles.matchRow, pressed && styles.pressed]} accessibilityRole="button">
              {match.profile.imageUrl ? (
                <Image source={{ uri: match.profile.imageUrl }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarFallback}><Text style={styles.avatarInitial}>{match.profile.name.slice(0, 1)}</Text></View>
              )}
              <View style={styles.matchText}>
                <Text style={styles.name}>{match.profile.name}, {match.profile.age}</Text>
                <Text style={styles.preview} numberOfLines={1}>{match.messages[match.messages.length - 1]?.text ?? "Dere har matchet!"}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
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
  testNotice: { borderRadius: 11, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, padding: 12, marginTop: 22 },
  noticeText: { color: colors.subtle, fontSize: 9, lineHeight: 15, letterSpacing: 0.3 },
  empty: { alignItems: "center", paddingHorizontal: 24, paddingTop: 80 },
  emptySymbol: { color: colors.terracotta, fontSize: 54 },
  emptyTitle: { color: colors.cream, fontSize: 21, fontWeight: "600", marginTop: 18 },
  emptyBody: { color: colors.muted, fontSize: 13, lineHeight: 21, textAlign: "center", marginTop: 8 },
  list: { marginTop: 22, gap: 9 },
  matchRow: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: radius.control, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, gap: 13 },
  avatar: { width: 58, height: 58, borderRadius: 18, backgroundColor: colors.surfaceRaised },
  avatarFallback: { width: 58, height: 58, borderRadius: 18, backgroundColor: colors.surfaceRaised, alignItems: "center", justifyContent: "center" },
  avatarInitial: { color: colors.terracotta, fontSize: 23, fontWeight: "700" },
  matchText: { flex: 1 },
  name: { color: colors.cream, fontSize: 14, fontWeight: "700" },
  preview: { color: colors.muted, fontSize: 11, marginTop: 5 },
  chevron: { color: colors.terracotta, fontSize: 27, paddingHorizontal: 5 },
  pressed: { opacity: 0.75 },
});
