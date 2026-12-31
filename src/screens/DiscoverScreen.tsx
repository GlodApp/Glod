import React, { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "../theme/tokens";
import type { DemoProfile } from "../types";

type Props = {
  profile: DemoProfile | null;
  remaining: number;
  notice: string | null;
  onPass: (profile: DemoProfile) => void;
  onLike: (profile: DemoProfile) => void;
  onRestart: () => void;
};

export function DiscoverScreen({ profile, remaining, notice, onPass, onLike, onRestart }: Props) {
  const [imageFailed, setImageFailed] = useState(false);

  if (!profile) {
    return (
      <View style={styles.finished}>
        <View style={styles.finishedIcon}><Text style={styles.finishedHeart}>♡</Text></View>
        <Text style={styles.eyebrow}>DU HAR SETT ALLE DEMOPROFILENE</Text>
        <Text style={styles.finishedTitle}>Det var hele bunken.</Text>
        <Text style={styles.finishedBody}>Start på nytt for å teste likes og matcher en gang til.</Text>
        <Pressable onPress={onRestart} style={styles.restartButton} accessibilityRole="button">
          <Text style={styles.restartText}>Start oppdagelsen på nytt</Text>
        </Pressable>
        <Text style={styles.testFootnote}>Alle profilene i denne versjonen er fiktive testprofiler.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.headingRow}>
        <View>
          <Text style={styles.eyebrow}>MØT NOEN PÅ ORDENTLIG</Text>
          <Text style={styles.title}>Oppdag</Text>
        </View>
        <View style={styles.countBadge}><Text style={styles.countText}>{remaining} IGJEN</Text></View>
      </View>
      <Text style={styles.subtitle}>Bli kjent med personen bak profilen.</Text>
      {notice ? <View style={styles.notice}><Text style={styles.noticeMark}>✦</Text><Text style={styles.noticeText}>{notice}</Text></View> : null}

      <View key={profile.id} style={styles.card}>
        {!imageFailed ? (
          <Image source={{ uri: profile.imageUrl }} style={styles.cover} resizeMode="cover" onError={() => setImageFailed(true)} />
        ) : (
          <View style={styles.imageFallback}><Text style={styles.fallbackInitial}>{profile.name.slice(0, 1)}</Text></View>
        )}
        <View style={styles.imageShade} />
        <View style={styles.demoTag}><View style={styles.demoDot} /><Text style={styles.demoLabel}>DEMO PROFIL</Text></View>
        <View style={styles.profileInfo}>
          <Text style={styles.personName}>{profile.name}, {profile.age}</Text>
          <Text style={styles.personCity}>⌖  {profile.city}</Text>
          <Text style={styles.bio}>{profile.bio}</Text>
          <View style={styles.chips}>
            {profile.interests.map((interest) => <View key={interest} style={styles.chip}><Text style={styles.chipText}>{interest}</Text></View>)}
          </View>
        </View>
      </View>

      <View style={styles.promptCard}>
        <Text style={styles.promptLabel}>{profile.prompt.toUpperCase()}</Text>
        <Text style={styles.promptAnswer}>{profile.promptAnswer}</Text>
      </View>

      <View style={styles.actions}>
        <Pressable onPress={() => onPass(profile)} style={({ pressed }) => [styles.passButton, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Hopp over profil">
          <Text style={styles.passIcon}>×</Text><Text style={styles.passText}>Hopp over</Text>
        </Pressable>
        <Pressable onPress={() => onLike(profile)} style={({ pressed }) => [styles.likeButton, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Lik profilen">
          <Text style={styles.likeIcon}>♡</Text><Text style={styles.likeText}>Send like</Text>
        </Pressable>
      </View>
      <Text style={styles.testFootnote}>TESTMILJØ · Fiktive profiler og simulerte matcher. Ingen ekte brukere.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 28, paddingBottom: 28 },
  headingRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  eyebrow: { color: colors.terracotta, fontSize: 9, fontWeight: "700", letterSpacing: 1.7 },
  title: { color: colors.cream, fontSize: typography.display, lineHeight: 46, fontWeight: "600", letterSpacing: -1.5, marginTop: 9 },
  countBadge: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 20, paddingHorizontal: 11, paddingVertical: 7, marginBottom: 5 },
  countText: { color: colors.muted, fontSize: 8, fontWeight: "700", letterSpacing: 1 },
  subtitle: { color: colors.muted, fontSize: 14, marginTop: 5, marginBottom: 18 },
  notice: { flexDirection: "row", gap: 9, alignItems: "center", backgroundColor: colors.terracottaSoft, borderRadius: 12, padding: 12, marginBottom: 14 },
  noticeMark: { color: colors.terracotta, fontSize: 18 },
  noticeText: { color: colors.cream, fontSize: 12, flex: 1, lineHeight: 18 },
  card: { minHeight: 430, height: 450, borderRadius: radius.card, overflow: "hidden", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, justifyContent: "flex-end" },
  cover: { ...StyleSheet.absoluteFillObject, width: "100%", height: "100%" },
  imageFallback: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center", backgroundColor: colors.surfaceRaised },
  fallbackInitial: { color: colors.terracotta, fontSize: 100, fontWeight: "600" },
  imageShade: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(10,8,7,0.28)" },
  demoTag: { position: "absolute", top: 15, left: 15, flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 30, backgroundColor: "rgba(17,16,15,0.78)", borderWidth: 1, borderColor: "rgba(244,235,221,0.18)" },
  demoDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.terracotta },
  demoLabel: { color: colors.cream, fontSize: 8, fontWeight: "700", letterSpacing: 1.3 },
  profileInfo: { paddingHorizontal: 20, paddingBottom: 20, paddingTop: 65, backgroundColor: "rgba(17,16,15,0.78)" },
  personName: { color: colors.cream, fontSize: 30, lineHeight: 36, fontWeight: "700", letterSpacing: -0.8 },
  personCity: { color: colors.cream, opacity: 0.82, fontSize: 12, marginTop: 3 },
  bio: { color: colors.cream, fontSize: 13, lineHeight: 20, marginTop: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 13 },
  chip: { backgroundColor: "rgba(244,235,221,0.13)", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  chipText: { color: colors.cream, fontSize: 10, fontWeight: "600" },
  promptCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.control, padding: 17, marginTop: 12 },
  promptLabel: { color: colors.terracotta, fontSize: 9, letterSpacing: 1.3, fontWeight: "700" },
  promptAnswer: { color: colors.cream, fontSize: 15, lineHeight: 22, marginTop: 8, fontWeight: "500" },
  actions: { flexDirection: "row", gap: 12, marginTop: 17 },
  passButton: { flex: 1, height: 54, borderRadius: radius.control, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 7 },
  likeButton: { flex: 1.25, height: 54, borderRadius: radius.control, backgroundColor: colors.terracotta, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 },
  passIcon: { color: colors.muted, fontSize: 22, lineHeight: 23 },
  passText: { color: colors.cream, fontSize: 12, fontWeight: "600" },
  likeIcon: { color: "#1A100D", fontSize: 20 },
  likeText: { color: "#1A100D", fontSize: 13, fontWeight: "800" },
  pressed: { opacity: 0.78 },
  testFootnote: { color: colors.subtle, fontSize: 9, lineHeight: 14, textAlign: "center", marginTop: 14 },
  finished: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 28 },
  finishedIcon: { width: 78, height: 78, borderRadius: 39, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", marginBottom: 26 },
  finishedHeart: { color: colors.terracotta, fontSize: 38 },
  finishedTitle: { color: colors.cream, fontSize: 27, fontWeight: "600", marginTop: 12 },
  finishedBody: { color: colors.muted, fontSize: 14, lineHeight: 22, textAlign: "center", marginTop: 9 },
  restartButton: { backgroundColor: colors.terracotta, borderRadius: radius.control, paddingHorizontal: 22, paddingVertical: 15, marginTop: 26 },
  restartText: { color: "#1A100D", fontSize: 13, fontWeight: "800" },
  testFootnoteEnd: { color: colors.subtle, fontSize: 9, textAlign: "center", marginTop: 24 },
});
