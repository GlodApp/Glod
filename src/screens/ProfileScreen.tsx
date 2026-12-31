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
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { colors, radius, typography } from "../theme/tokens";
import type { Gender, LookingFor, UserProfile } from "../types";
import { ProfileFormScreen } from "./ProfileFormScreen";

type Props = {
  profile: UserProfile;
  matchCount: number;
  onSave: (profile: UserProfile) => void;
  onResetDemo: () => void;
  onResetEverything: () => void;
};

const genderLabels: Record<Gender, string> = {
  woman: "Kvinne",
  man: "Mann",
  nonBinary: "Ikke-binær",
  preferNotToSay: "Vil ikke oppgi",
};

const preferenceLabels: Record<LookingFor, string> = {
  women: "Kvinner",
  men: "Menn",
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

  const preferences = profile.lookingFor?.map((value) => preferenceLabels[value]).join(" og ");

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.eyebrow}>DETTE ER DEG</Text>
      <Text style={styles.title}>Profil</Text>
      <Text style={styles.subtitle}>Slik presenterer du deg i GLØD.</Text>

      <View style={styles.profileCard}>
        {profile.photoUri ? (
          <Image source={{ uri: profile.photoUri }} style={styles.photo} />
        ) : (
          <View style={styles.photoFallback}>
            <Text style={styles.initial}>{profile.name.slice(0, 1).toUpperCase()}</Text>
          </View>
        )}
        <Text style={styles.name}>{profile.name}, {profile.age}</Text>
        <View style={styles.cityRow}>
          <Ionicons name="location-outline" size={14} color={colors.muted} />
          <Text style={styles.city}>{profile.city}</Text>
        </View>

        <View style={styles.profileMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="person-outline" size={14} color={colors.terracotta} />
            <Text style={styles.metaText}>{profile.gender ? genderLabels[profile.gender] : "Kjønn ikke valgt"}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="heart-outline" size={14} color={colors.terracotta} />
            <Text style={styles.metaText}>{preferences || "Preferanser ikke valgt"}</Text>
          </View>
        </View>

        <Text style={styles.bio}>{profile.bio}</Text>
        {profile.interests.length > 0 ? (
          <View style={styles.chips}>
            {profile.interests.map((interest) => (
              <View key={interest} style={styles.chip}>
                <Text style={styles.chipText}>{interest}</Text>
              </View>
            ))}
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
        <View style={styles.stat}>
          <Ionicons name="heart" size={17} color={colors.terracotta} />
          <Text style={styles.statValue}>{matchCount}</Text>
          <Text style={styles.statLabel}>TESTMATCHER</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Ionicons name="phone-portrait-outline" size={17} color={colors.terracotta} />
          <Text style={styles.statValue}>Lokal</Text>
          <Text style={styles.statLabel}>LAGRING</Text>
        </View>
      </View>

      <Pressable onPress={() => setEditing(true)} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]} accessibilityRole="button">
        <Ionicons name="create-outline" size={18} color="#1A100D" />
        <Text style={styles.primaryText}>Rediger profilen</Text>
      </Pressable>
      <Pressable onPress={confirmResetDemo} style={styles.secondaryButton} accessibilityRole="button">
        <Ionicons name="refresh-outline" size={17} color={colors.muted} />
        <Text style={styles.secondaryText}>Nullstill demodata</Text>
      </Pressable>
      <Pressable onPress={confirmDelete} style={styles.deleteButton} accessibilityRole="button">
        <Ionicons name="trash-outline" size={15} color="#C57A69" />
        <Text style={styles.deleteText}>Slett lokal testprofil</Text>
      </Pressable>
      <Text style={styles.disclaimer}>Dette er en prototype. Profilen er ikke publisert og er ikke synlig for andre.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 27, paddingBottom: 30 },
  eyebrow: { color: colors.terracotta, fontSize: 9, fontWeight: "800", letterSpacing: 1.7 },
  title: { color: colors.cream, fontSize: typography.display, lineHeight: 46, fontWeight: "700", letterSpacing: -1.5, marginTop: 9 },
  subtitle: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 4 },
  profileCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.card, padding: 19, marginTop: 20 },
  photo: { width: 104, height: 104, borderRadius: 30, backgroundColor: colors.surfaceRaised, marginBottom: 17 },
  photoFallback: { width: 104, height: 104, borderRadius: 30, backgroundColor: colors.surfaceRaised, alignItems: "center", justifyContent: "center", marginBottom: 17 },
  initial: { color: colors.terracotta, fontSize: 41, fontWeight: "800" },
  name: { color: colors.cream, fontSize: 25, fontWeight: "800", letterSpacing: -0.6 },
  cityRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 5 },
  city: { color: colors.muted, fontSize: 12 },
  profileMeta: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 13 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 18, backgroundColor: colors.background, paddingHorizontal: 10, paddingVertical: 7 },
  metaText: { color: colors.muted, fontSize: 10, fontWeight: "600" },
  bio: { color: colors.cream, fontSize: 13, lineHeight: 21, marginTop: 15 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 14 },
  chip: { backgroundColor: colors.terracottaSoft, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  chipText: { color: colors.cream, fontSize: 10, fontWeight: "600" },
  answerCard: { backgroundColor: colors.background, borderRadius: 13, padding: 14, marginTop: 17 },
  answerLabel: { color: colors.terracotta, fontSize: 8, letterSpacing: 1.2, fontWeight: "800" },
  answer: { color: colors.cream, fontSize: 13, lineHeight: 20, marginTop: 7 },
  stats: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.control, marginTop: 12, minHeight: 83, flexDirection: "row", alignItems: "center", justifyContent: "space-evenly" },
  stat: { flex: 1, alignItems: "center", gap: 3 },
  statValue: { color: colors.cream, fontSize: 16, fontWeight: "800" },
  statLabel: { color: colors.subtle, fontSize: 8, fontWeight: "800", letterSpacing: 1 },
  statDivider: { width: 1, height: 38, backgroundColor: colors.line },
  primaryButton: { minHeight: 54, borderRadius: radius.control, backgroundColor: colors.terracotta, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9, marginTop: 18 },
  primaryText: { color: "#1A100D", fontSize: 13, fontWeight: "800" },
  secondaryButton: { minHeight: 49, borderRadius: radius.control, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", marginTop: 10 },
  secondaryText: { color: colors.muted, fontSize: 12, fontWeight: "600" },
  deleteButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, paddingVertical: 15, marginTop: 4 },
  deleteText: { color: "#C57A69", fontSize: 11, fontWeight: "600" },
  disclaimer: { color: colors.subtle, fontSize: 9, lineHeight: 14, textAlign: "center", marginTop: 7, paddingHorizontal: 16 },
  pressed: { opacity: 0.78 },
});
