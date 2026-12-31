import React, { useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors, radius, spacing, typography } from "../theme/tokens";
import { UserProfile } from "../types";
import { ProfileFormScreen } from "./ProfileFormScreen";

type Props = {
  profile: UserProfile;
  matchCount: number;
  onSave: (profile: UserProfile) => void;
  onResetDemo: () => void;
  onResetEverything: () => void;
};

export function ProfileScreen({ profile, matchCount, onSave, onResetDemo, onResetEverything }: Props) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <ProfileFormScreen
        mode="edit"
        initialProfile={profile}
        onSave={(updated) => {
          onSave(updated);
          setEditing(false);
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  const confirmResetDemo = () => {
    Alert.alert(
      "Nullstill demoen?",
      "Dette fjerner testmatcher, meldinger og oppdagelseshistorikk. Profilen din beholdes.",
      [
        { text: "Avbryt", style: "cancel" },
        { text: "Nullstill", style: "destructive", onPress: onResetDemo },
      ],
    );
  };

  const confirmDelete = () => {
    Alert.alert(
      "Slett lokal testprofil?",
      "Profilen, matcher og meldinger slettes fra denne telefonen. Dette kan ikke angres.",
      [
        { text: "Avbryt", style: "cancel" },
        { text: "Slett alt", style: "destructive", onPress: onResetEverything },
      ],
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.eyebrow}>DETTE ER DEG</Text>
      <Text style={styles.title}>Profil</Text>
      <View style={styles.profileCard}>
        {profile.photoUri ? (
          <Image source={{ uri: profile.photoUri }} style={styles.photo} />
        ) : (
          <View style={styles.photoFallback}><Text style={styles.initial}>{profile.name.slice(0, 1).toUpperCase()}</Text></View>
        )}
        <Text style={styles.name}>{profile.name}, {profile.age}</Text>
        <Text style={styles.city}>{profile.city}</Text>
        <Text style={styles.bio}>{profile.bio}</Text>
        {profile.interests.length > 0 ? (
          <View style={styles.chips}>
            {profile.interests.map((interest) => <View key={interest} style={styles.chip}><Text style={styles.chipText}>{interest}</Text></View>)}
          </View>
        ) : null}
        {profile.promptAnswer ? (
          <View style={styles.answerCard}>
            <Text style={styles.answerLabel}>EN LITEN TING SOM GJØR DAGEN BEDRE</Text>
            <Text style={styles.answer}>{profile.promptAnswer}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.stats}>
        <View style={styles.stat}><Text style={styles.statValue}>{matchCount}</Text><Text style={styles.statLabel}>TESTMATCHER</Text></View>
        <View style={styles.statDivider} />
        <View style={styles.stat}><Text style={styles.statValue}>Lokal</Text><Text style={styles.statLabel}>LAGRING</Text></View>
      </View>
      <Pressable onPress={() => setEditing(true)} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]} accessibilityRole="button">
        <Text style={styles.primaryText}>Rediger profilen</Text>
        <Text style={styles.arrow}>→</Text>
      </Pressable>
      <Pressable onPress={confirmResetDemo} style={styles.secondaryButton} accessibilityRole="button">
        <Text style={styles.secondaryText}>Nullstill demodata</Text>
      </Pressable>
      <Pressable onPress={confirmDelete} style={styles.deleteButton} accessibilityRole="button">
        <Text style={styles.deleteText}>Slett lokal testprofil</Text>
      </Pressable>
      <Text style={styles.disclaimer}>Dette er en prototype. Profilen er ikke publisert og er ikke synlig for andre.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 32, paddingBottom: 28 },
  eyebrow: { color: colors.terracotta, fontSize: 9, fontWeight: "700", letterSpacing: 1.7 },
  title: { color: colors.cream, fontSize: typography.display, lineHeight: 46, fontWeight: "600", letterSpacing: -1.5, marginTop: 9 },
  profileCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.card, padding: 19, marginTop: 22 },
  photo: { width: 100, height: 100, borderRadius: 30, backgroundColor: colors.surfaceRaised, marginBottom: 17 },
  photoFallback: { width: 100, height: 100, borderRadius: 30, backgroundColor: colors.surfaceRaised, alignItems: "center", justifyContent: "center", marginBottom: 17 },
  initial: { color: colors.terracotta, fontSize: 41, fontWeight: "700" },
  name: { color: colors.cream, fontSize: 25, fontWeight: "700", letterSpacing: -0.6 },
  city: { color: colors.muted, fontSize: 12, marginTop: 4 },
  bio: { color: colors.cream, fontSize: 13, lineHeight: 21, marginTop: 15 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 14 },
  chip: { backgroundColor: colors.terracottaSoft, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  chipText: { color: colors.cream, fontSize: 10, fontWeight: "600" },
  answerCard: { backgroundColor: colors.background, borderRadius: 13, padding: 14, marginTop: 17 },
  answerLabel: { color: colors.terracotta, fontSize: 8, letterSpacing: 1.2, fontWeight: "700" },
  answer: { color: colors.cream, fontSize: 13, lineHeight: 20, marginTop: 7 },
  stats: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.control, marginTop: 12, minHeight: 76, flexDirection: "row", alignItems: "center", justifyContent: "space-evenly" },
  stat: { alignItems: "center", gap: 3 },
  statValue: { color: colors.cream, fontSize: 17, fontWeight: "700" },
  statLabel: { color: colors.subtle, fontSize: 8, fontWeight: "700", letterSpacing: 1 },
  statDivider: { width: 1, height: 32, backgroundColor: colors.line },
  primaryButton: { minHeight: 54, borderRadius: radius.control, backgroundColor: colors.terracotta, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 18 },
  primaryText: { color: "#1A100D", fontSize: 13, fontWeight: "800" },
  arrow: { color: "#1A100D", fontSize: 17, fontWeight: "800" },
  secondaryButton: { minHeight: 49, borderRadius: radius.control, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center", marginTop: 10 },
  secondaryText: { color: colors.muted, fontSize: 12, fontWeight: "600" },
  deleteButton: { alignItems: "center", paddingVertical: 15, marginTop: 5 },
  deleteText: { color: "#C57A69", fontSize: 11, fontWeight: "600" },
  disclaimer: { color: colors.subtle, fontSize: 9, lineHeight: 14, textAlign: "center", marginTop: 9, paddingHorizontal: 16 },
  pressed: { opacity: 0.78 },
});
